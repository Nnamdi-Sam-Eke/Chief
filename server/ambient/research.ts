import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import {
  googleNewsFeedUrl,
  isWeekdayUtc,
  MAX_RESEARCH_ITEMS,
  parseResearchFeed,
  validateResearchFeedUrl,
} from "../../src/lib/ambient/research.ts";
import type { ResearchItem, ResearchWatch } from "../../src/lib/companion/types.ts";

const MAX_FEED_BYTES = 1_000_000;
const MAX_REDIRECTS = 3;
const REQUEST_TIMEOUT_MS = 8_000;

function isPrivateAddress(address: string): boolean {
  const normalized = address.toLowerCase();
  if (isIP(normalized) === 4) {
    const [a, b] = normalized.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  if (isIP(normalized) === 6) {
    return (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe80:") ||
      normalized.startsWith("ff")
    );
  }
  return true;
}

async function assertPublicFeedHost(url: URL): Promise<void> {
  if (url.hostname === "news.google.com") return;
  const addresses = await lookup(url.hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some((entry) => isPrivateAddress(entry.address))) {
    throw new Error("The feed host must resolve to a public address.");
  }
}

async function readLimitedBody(response: Response): Promise<string> {
  const declaredLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_FEED_BYTES) {
    throw new Error("The feed is larger than Chief's 1 MB limit.");
  }
  if (!response.body) return "";

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_FEED_BYTES) {
      await reader.cancel();
      throw new Error("The feed is larger than Chief's 1 MB limit.");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function fetchFeed(rawUrl: string): Promise<{ xml: string; source: string }> {
  let url = new URL(rawUrl);
  if (url.hostname !== "news.google.com") {
    validateResearchFeedUrl(rawUrl);
  }

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    if (url.hostname !== "news.google.com") await assertPublicFeedHost(url);
    const response = await fetch(url, {
      headers: { Accept: "application/atom+xml, application/rss+xml, application/xml, text/xml" },
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location || redirects === MAX_REDIRECTS) {
        throw new Error("The feed redirected too many times.");
      }
      url = new URL(location, url);
      if (url.hostname !== "news.google.com") validateResearchFeedUrl(url.toString());
      continue;
    }
    if (!response.ok) throw new Error(`The feed returned HTTP ${response.status}.`);
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (
      contentType &&
      !/(xml|rss|atom|text\/plain)/i.test(contentType)
    ) {
      throw new Error("The source did not return an RSS or Atom feed.");
    }
    return {
      xml: await readLimitedBody(response),
      source: url.hostname.replace(/^www\./, ""),
    };
  }
  throw new Error("The feed redirected too many times.");
}

async function itemsFromSource(
  url: string,
  discoveredAt: string,
): Promise<ResearchItem[]> {
  const feed = await fetchFeed(url);
  return parseResearchFeed(feed.xml, feed.source, discoveredAt);
}

function googleNewsUrl(topic: string): string {
  return googleNewsFeedUrl(topic);
}

type ResearchSourceLoader = (
  url: string,
  discoveredAt: string,
) => Promise<ResearchItem[]>;

export async function runScheduledResearch(
  watches: ResearchWatch[],
  now = new Date(),
  loadSource: ResearchSourceLoader = itemsFromSource,
): Promise<{
  watches: ResearchWatch[];
  newItems: Array<{ watchName: string; items: ResearchItem[] }>;
  changed: boolean;
}> {
  if (!isWeekdayUtc(now)) {
    return { watches, newItems: [], changed: false };
  }

  const today = now.toISOString().slice(0, 10);
  const stamp = now.toISOString();
  let changed = false;
  const newItems: Array<{ watchName: string; items: ResearchItem[] }> = [];
  const nextWatches = [...watches];

  for (let index = 0; index < nextWatches.length; index += 1) {
    const watch = nextWatches[index];
    if (!watch.enabled || watch.lastRunDate === today) continue;

    const sources = [
      ...(watch.topic ? [googleNewsUrl(watch.topic)] : []),
      ...(watch.feedUrl ? [watch.feedUrl] : []),
    ];
    const sourceResults: ResearchItem[][] = [];
    const errors: string[] = [];
    for (const source of sources) {
      try {
        sourceResults.push(await loadSource(source, stamp));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "The source could not be checked.");
      }
    }

    const previous = watch.items ?? [];
    if (sourceResults.length === 0) {
      nextWatches[index] = {
        ...watch,
        lastCheckedAt: stamp,
        lastError: errors.join(" ").slice(0, 240) || "No research source is configured.",
      };
      changed = true;
      continue;
    }

    const previousUrls = new Set(watch.seenUrls ?? previous.map((item) => item.url));
    const allFetched = [...new Map(sourceResults.flat().map((item) => [item.url, item])).values()]
      .sort((left, right) => {
        const leftTime = Date.parse(left.publishedAt ?? left.discoveredAt);
        const rightTime = Date.parse(right.publishedAt ?? right.discoveredAt);
        return rightTime - leftTime;
      });
    const fetched = allFetched.filter((item) => !previousUrls.has(item.url));
    const wasPreviouslyChecked = Boolean(watch.lastRunDate);
    const distinct = new Map<string, ResearchItem>();
    for (const item of [...allFetched, ...previous]) {
      if (!distinct.has(item.url)) distinct.set(item.url, item);
    }

    const items = [...distinct.values()].slice(0, MAX_RESEARCH_ITEMS);
    const seenUrls = [
      ...new Set([...fetched.map((item) => item.url), ...(watch.seenUrls ?? previous.map((item) => item.url))]),
    ].slice(0, 100);
    nextWatches[index] = {
      ...watch,
      items,
      seenUrls,
      lastRunDate: today,
      lastCheckedAt: stamp,
      lastError: errors.length ? errors.join(" ").slice(0, 240) : undefined,
    };
    changed = true;
    if (wasPreviouslyChecked && fetched.length > 0) {
      newItems.push({
        watchName: watch.name,
        items: fetched.slice(0, MAX_RESEARCH_ITEMS),
      });
    }
  }

  return { watches: nextWatches, newItems, changed };
}
