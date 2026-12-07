import type { ResearchItem, ResearchWatch } from "@/lib/companion/types";

export const MAX_RESEARCH_WATCHES = 8;
export const MAX_RESEARCH_ITEMS = 10;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeArticleUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateResearchFeedUrl(value: string): string {
  if (value.length > 2048) throw new Error("The feed URL is too long.");
  const url = new URL(value.trim());
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const isLocalHost =
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".test");
  const isPrivateIpv4 =
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname) &&
    (() => {
      const octets = hostname.split(".").map(Number);
      return (
        octets[0] === 0 ||
        octets[0] === 10 ||
        octets[0] === 127 ||
        (octets[0] === 169 && octets[1] === 254) ||
        (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
        (octets[0] === 192 && octets[1] === 168) ||
        (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127) ||
        octets[0] >= 224
      );
    })();

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    isLocalHost ||
    isPrivateIpv4 ||
    hostname === "::1" ||
    hostname.startsWith("fc") ||
    hostname.startsWith("fd") ||
    hostname.startsWith("fe80:")
  ) {
    throw new Error("Use a public HTTPS RSS or Atom feed URL.");
  }
  return url.toString();
}

export function normalizeResearchWatches(value: unknown): ResearchWatch[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(isRecord)
    .slice(0, MAX_RESEARCH_WATCHES)
    .flatMap((watch) => {
      if (
        typeof watch.id !== "string" ||
        typeof watch.name !== "string" ||
        typeof watch.enabled !== "boolean" ||
        typeof watch.createdAt !== "string"
      ) {
        return [];
      }

      const topic = typeof watch.topic === "string" ? watch.topic.trim().slice(0, 180) : "";
      let feedUrl: string | undefined;
      if (typeof watch.feedUrl === "string" && watch.feedUrl.trim()) {
        try {
          feedUrl = validateResearchFeedUrl(watch.feedUrl);
        } catch {
          feedUrl = undefined;
        }
      }
      if (!topic && !feedUrl) return [];

      const items: ResearchItem[] = Array.isArray(watch.items)
        ? watch.items
            .filter(isRecord)
            .filter(
              (item) =>
                typeof item.id === "string" &&
                typeof item.title === "string" &&
                safeArticleUrl(item.url) &&
                typeof item.summary === "string" &&
                typeof item.source === "string" &&
                typeof item.discoveredAt === "string",
            )
            .slice(0, MAX_RESEARCH_ITEMS)
            .map((item) => ({
              id: item.id as string,
              title: (item.title as string).slice(0, 240),
              url: item.url as string,
              summary: (item.summary as string).slice(0, 500),
              source: (item.source as string).slice(0, 100),
              discoveredAt: (item.discoveredAt as string).slice(0, 40),
              ...(typeof item.publishedAt === "string"
                ? { publishedAt: item.publishedAt }
                : {}),
            }))
        : [];

      return [
        {
          id: watch.id.slice(0, 100),
          name: watch.name.trim().slice(0, 80) || topic || "Research watch",
          ...(topic ? { topic } : {}),
          ...(feedUrl ? { feedUrl } : {}),
          enabled: watch.enabled,
          createdAt: watch.createdAt,
          ...(typeof watch.lastRunDate === "string"
            ? { lastRunDate: watch.lastRunDate }
            : {}),
          ...(typeof watch.lastCheckedAt === "string"
            ? { lastCheckedAt: watch.lastCheckedAt }
            : {}),
          ...(typeof watch.lastError === "string"
            ? { lastError: watch.lastError.slice(0, 240) }
            : {}),
          seenUrls: Array.isArray(watch.seenUrls)
            ? watch.seenUrls
                .filter((url): url is string => safeArticleUrl(url))
                .slice(0, 100)
            : [],
          items,
        },
      ];
    });
}

export function googleNewsFeedUrl(topic: string): string {
  const params = new URLSearchParams({
    q: topic,
    hl: "en-US",
    gl: "US",
    ceid: "US:en",
  });
  return `https://news.google.com/rss/search?${params.toString()}`;
}

function decodeXmlText(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, value: string) => {
      if (value.startsWith("#x")) {
        const code = Number.parseInt(value.slice(2), 16);
        return Number.isFinite(code) && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : entity;
      }
      if (value.startsWith("#")) {
        const code = Number.parseInt(value.slice(1), 10);
        return Number.isFinite(code) && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : entity;
      }
      const named: Record<string, string> = {
        amp: "&",
        apos: "'",
        gt: ">",
        lt: "<",
        quot: '"',
      };
      return named[value.toLowerCase()] ?? entity;
    })
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function textTag(block: string, tag: string): string {
  const match = block.match(
    new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}\\s*>`, "i"),
  );
  return match?.[1] ? decodeXmlText(match[1]) : "";
}

function linkFromBlock(block: string): string {
  const atomLink = block.match(/<link\b[^>]*\bhref=(["'])(.*?)\1[^>]*\/?>/i)?.[2];
  const rssLink = textTag(block, "link");
  const link = atomLink || rssLink;
  return safeArticleUrl(link) ? link : "";
}

export function parseResearchFeed(
  xml: string,
  fallbackSource: string,
  discoveredAt: string,
): ResearchItem[] {
  const entries = xml.match(/<(item|entry)\b[^>]*>[\s\S]*?<\/\1\s*>/gi) ?? [];
  const seen = new Set<string>();
  const items: ResearchItem[] = [];

  for (const entry of entries) {
    const title = textTag(entry, "title").slice(0, 240);
    const url = linkFromBlock(entry);
    if (!title || !url || seen.has(url)) continue;
    seen.add(url);

    const source = textTag(entry, "source") || fallbackSource;
    const summary =
      textTag(entry, "description") ||
      textTag(entry, "summary") ||
      textTag(entry, "content:encoded");
    const published =
      textTag(entry, "pubDate") ||
      textTag(entry, "published") ||
      textTag(entry, "updated");
    const publishedAt =
      published && !Number.isNaN(Date.parse(published))
        ? new Date(published).toISOString()
        : undefined;

    items.push({
      id: url,
      title,
      url,
      summary: summary.slice(0, 500),
      source: source.slice(0, 100),
      discoveredAt,
      ...(publishedAt ? { publishedAt } : {}),
    });
    if (items.length >= MAX_RESEARCH_ITEMS) break;
  }

  return items;
}

export function isWeekdayUtc(date: Date): boolean {
  const day = date.getUTCDay();
  return day >= 1 && day <= 5;
}
