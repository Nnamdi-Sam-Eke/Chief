import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  googleNewsFeedUrl,
  isWeekdayUtc,
  normalizeResearchWatches,
  parseResearchFeed,
  validateResearchFeedUrl,
} from "./research.ts";
import { runScheduledResearch } from "../../../server/ambient/research.ts";
import type { ResearchItem, ResearchWatch } from "../companion/types.ts";

function makeWatch(overrides: Partial<ResearchWatch> = {}): ResearchWatch {
  return {
    id: "watch-1",
    name: "AI policy",
    topic: "AI policy",
    enabled: true,
    createdAt: "2025-11-30T00:00:00.000Z",
    items: [],
    ...overrides,
  };
}

function article(url: string, discoveredAt: string): ResearchItem {
  return {
    id: url,
    title: url,
    url,
    summary: "",
    source: "news.example",
    discoveredAt,
  };
}

describe("scheduled research helpers", () => {
  it("builds an encoded Google News RSS query", () => {
    const url = new URL(googleNewsFeedUrl("AI safety & policy"));
    assert.equal(url.hostname, "news.google.com");
    assert.equal(url.searchParams.get("q"), "AI safety & policy");
  });

  it("parses RSS entries, strips markup, decodes entities, and deduplicates links", () => {
    const feed = `
      <rss><channel>
        <item>
          <title><![CDATA[Chief &amp; ambient systems]]></title>
          <link>https://news.example/story-1</link>
          <description>&lt;p&gt;A useful &amp; new update.&lt;/p&gt;</description>
          <pubDate>Mon, 01 Dec 2025 09:00:00 GMT</pubDate>
        </item>
        <item>
          <title>Duplicate article</title>
          <link>https://news.example/story-1</link>
        </item>
      </channel></rss>`;

    assert.deepEqual(parseResearchFeed(feed, "news.example", "2025-12-01T10:00:00.000Z"), [
      {
        id: "https://news.example/story-1",
        title: "Chief & ambient systems",
        url: "https://news.example/story-1",
        summary: "A useful & new update.",
        source: "news.example",
        discoveredAt: "2025-12-01T10:00:00.000Z",
        publishedAt: "2025-12-01T09:00:00.000Z",
      },
    ]);
  });

  it("parses Atom links and ignores unsafe article URLs", () => {
    const feed = `
      <feed>
        <entry>
          <title>Safe item</title>
          <link href="https://feed.example/story" rel="alternate" />
          <summary>Summary</summary>
        </entry>
        <entry>
          <title>Unsafe item</title>
          <link href="javascript:alert(1)" rel="alternate" />
        </entry>
      </feed>`;

    const items = parseResearchFeed(feed, "feed.example", "2025-12-01T10:00:00.000Z");
    assert.equal(items.length, 1);
    assert.equal(items[0].title, "Safe item");
    assert.equal(items[0].url, "https://feed.example/story");
  });

  it("accepts public HTTPS feeds and rejects local, private, and insecure URLs", () => {
    assert.equal(
      validateResearchFeedUrl("https://feeds.example.com/news.xml"),
      "https://feeds.example.com/news.xml",
    );
    for (const url of [
      "http://feeds.example.com/rss",
      "https://localhost/rss",
      "https://127.0.0.1/rss",
      "https://192.168.1.10/rss",
      "https://user:pass@feeds.example.com/rss",
      "https://feeds.example.com:8443/rss",
    ]) {
      assert.throws(() => validateResearchFeedUrl(url));
    }
  });

  it("normalizes imported watches, retaining only safe feeds and article links", () => {
    const watches = normalizeResearchWatches([
      {
        id: "watch-1",
        name: "AI policy",
        topic: "AI policy",
        feedUrl: "https://127.0.0.1/private.xml",
        enabled: true,
        createdAt: "2025-12-01T00:00:00.000Z",
        items: [
          {
            id: "safe",
            title: "Safe",
            url: "https://news.example/safe",
            summary: "",
            source: "news.example",
            discoveredAt: "2025-12-01T00:00:00.000Z",
          },
          {
            id: "unsafe",
            title: "Unsafe",
            url: "javascript:alert(1)",
            summary: "",
            source: "unknown",
            discoveredAt: "2025-12-01T00:00:00.000Z",
          },
        ],
      },
    ]);

    assert.equal(watches.length, 1);
    assert.equal(watches[0].feedUrl, undefined);
    assert.deepEqual(watches[0].items.map((item) => item.id), ["safe"]);
  });

  it("limits research scheduling to weekdays in UTC", () => {
    assert.equal(isWeekdayUtc(new Date("2025-12-01T00:00:00.000Z")), true);
    assert.equal(isWeekdayUtc(new Date("2025-12-06T00:00:00.000Z")), false);
  });

  it("runs enabled watches on weekdays, seeds first results quietly, and reports later discoveries once", async () => {
    const monday = new Date("2025-12-01T09:00:00.000Z");
    const firstItem = article("https://news.example/first", monday.toISOString());
    const first = await runScheduledResearch(
      [makeWatch()],
      monday,
      async (_url, discoveredAt) => [article(firstItem.url, discoveredAt)],
    );

    assert.equal(first.watches[0].lastRunDate, "2025-12-01");
    assert.deepEqual(first.newItems, []);

    const tuesday = new Date("2025-12-02T09:00:00.000Z");
    const secondItem = article("https://news.example/second", tuesday.toISOString());
    let calls = 0;
    const loader = async (_url: string, discoveredAt: string) => {
      calls += 1;
      return [firstItem, article(secondItem.url, discoveredAt)];
    };
    const second = await runScheduledResearch(first.watches, tuesday, loader);
    const repeated = await runScheduledResearch(second.watches, tuesday, loader);

    assert.equal(calls, 1);
    assert.equal(second.newItems[0].items[0].url, secondItem.url);
    assert.equal(repeated.changed, false);
  });

  it("does not fetch on weekends or for paused watches", async () => {
    let calls = 0;
    const loader = async () => {
      calls += 1;
      return [];
    };
    const saturday = new Date("2025-12-06T09:00:00.000Z");
    await runScheduledResearch([makeWatch()], saturday, loader);
    await runScheduledResearch([makeWatch({ enabled: false })], new Date("2025-12-01T09:00:00.000Z"), loader);
    assert.equal(calls, 0);
  });

  it("records source errors so the watch can surface them without dropping prior results", async () => {
    const previous = article("https://news.example/kept", "2025-12-01T09:00:00.000Z");
    const watch = makeWatch({
      lastRunDate: "2025-12-01",
      items: [previous],
      seenUrls: [previous.url],
    });
    const result = await runScheduledResearch(
      [watch],
      new Date("2025-12-02T09:00:00.000Z"),
      async () => {
        throw new Error("Feed unavailable");
      },
    );

    assert.equal(result.watches[0].lastRunDate, watch.lastRunDate);
    assert.equal(result.watches[0].lastError, "Feed unavailable");
    assert.equal(result.watches[0].items[0].url, previous.url);
    assert.deepEqual(result.newItems, []);
  });
});
