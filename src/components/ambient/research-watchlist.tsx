import { useState, type FormEvent } from "react";
import { ExternalLink, Pause, Play, Plus, Rss, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanion } from "@/lib/companion/store";
import { MAX_RESEARCH_WATCHES, validateResearchFeedUrl } from "@/lib/ambient/research";
import { uid } from "@/lib/utils";

function formatDate(value?: string): string {
  if (!value) return "Not checked yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ResearchWatchlist() {
  const watches = useCompanion((state) => state.researchWatches);
  const setResearchWatches = useCompanion((state) => state.setResearchWatches);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [feedUrl, setFeedUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  function addWatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const cleanTopic = topic.trim().slice(0, 180);
    let cleanFeedUrl: string | undefined;
    if (feedUrl.trim()) {
      try {
        cleanFeedUrl = validateResearchFeedUrl(feedUrl);
      } catch (validationError) {
        setError(
          validationError instanceof Error
            ? validationError.message
            : "Enter a public HTTPS RSS or Atom feed.",
        );
        return;
      }
    }
    if (!cleanTopic && !cleanFeedUrl) {
      setError("Add a topic, an RSS feed URL, or both.");
      return;
    }
    if (watches.length >= MAX_RESEARCH_WATCHES) {
      setError(`Chief can monitor up to ${MAX_RESEARCH_WATCHES} watches.`);
      return;
    }

    const watchName =
      name.trim().slice(0, 80) ||
      cleanTopic ||
      (cleanFeedUrl ? new URL(cleanFeedUrl).hostname : "Research watch");
    setResearchWatches([
      {
        id: uid("watch"),
        name: watchName,
        ...(cleanTopic ? { topic: cleanTopic } : {}),
        ...(cleanFeedUrl ? { feedUrl: cleanFeedUrl } : {}),
        enabled: true,
        createdAt: new Date().toISOString(),
        items: [],
      },
      ...watches,
    ]);
    setName("");
    setTopic("");
    setFeedUrl("");
  }

  function updateWatch(id: string, update: (watch: (typeof watches)[number]) => (typeof watches)[number]) {
    setResearchWatches(watches.map((watch) => (watch.id === id ? update(watch) : watch)));
  }

  return (
    <section className="space-y-5 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5">
      <header>
        <p className="text-xs tracking-[0.2em] text-subtle uppercase">Ambient intelligence</p>
        <h2 className="mt-1 font-display text-2xl">Scheduled research</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          On weekdays (UTC), Chief checks saved topics through Google News RSS and polls any
          public HTTPS RSS/Atom feeds you add. Results stay in your private workspace; push alerts
          go only to browsers you have opted in.
        </p>
      </header>

      <form className="space-y-3 rounded-[var(--radius-lg)] bg-surface-2 p-4" onSubmit={addWatch}>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          placeholder="Watch name (optional)"
          aria-label="Research watch name"
        />
        <Input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          maxLength={180}
          placeholder="Topic to research"
          aria-label="Research topic"
        />
        <Input
          value={feedUrl}
          onChange={(event) => setFeedUrl(event.target.value)}
          type="url"
          placeholder="https://example.com/feed.xml (optional)"
          aria-label="RSS or Atom feed URL"
        />
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-subtle">{watches.length}/{MAX_RESEARCH_WATCHES} watches · weekdays</p>
          <Button type="submit" size="sm" disabled={watches.length >= MAX_RESEARCH_WATCHES}>
            <Plus />
            Add watch
          </Button>
        </div>
      </form>

      {watches.length === 0 ? (
        <p className="text-sm text-muted">No research watches yet. Add a topic or feed to get started.</p>
      ) : (
        <div className="space-y-3">
          {watches.map((watch) => (
            <article key={watch.id} className="rounded-[var(--radius-lg)] bg-surface-2 p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-fg">{watch.name}</h3>
                  <p className="mt-1 text-xs text-subtle">
                    {watch.topic && (
                      <span className="inline-flex items-center gap-1">
                        <Search className="size-3" />
                        {watch.topic}
                      </span>
                    )}
                    {watch.topic && watch.feedUrl && " · "}
                    {watch.feedUrl && (
                      <span className="inline-flex items-center gap-1">
                        <Rss className="size-3" />
                        {new URL(watch.feedUrl).hostname}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-subtle">
                    {watch.enabled ? "Active" : "Paused"} · Last checked {formatDate(watch.lastCheckedAt)}
                  </p>
                </div>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={watch.enabled ? `Pause ${watch.name}` : `Resume ${watch.name}`}
                  onClick={() => updateWatch(watch.id, (item) => ({ ...item, enabled: !item.enabled }))}
                >
                  {watch.enabled ? <Pause /> : <Play />}
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Remove ${watch.name}`}
                  onClick={() => setResearchWatches(watches.filter((item) => item.id !== watch.id))}
                >
                  <Trash2 />
                </Button>
              </div>

              {watch.lastError && (
                <p className="mt-3 text-xs text-danger" role="status">
                  Last check had an issue: {watch.lastError}
                </p>
              )}
              {watch.items.length > 0 ? (
                <ul className="mt-4 divide-y divide-border">
                  {watch.items.slice(0, 5).map((item) => (
                    <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-start gap-2 text-sm font-medium text-fg hover:underline"
                      >
                        <span>{item.title}</span>
                        <ExternalLink className="mt-0.5 size-3 shrink-0" />
                      </a>
                      {item.summary && <p className="mt-1 text-xs leading-relaxed text-muted">{item.summary}</p>}
                      <p className="mt-1 text-[0.68rem] text-subtle">
                        {item.source} · {formatDate(item.publishedAt ?? item.discoveredAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-muted">
                  {watch.lastCheckedAt ? "No items were found on the last check." : "First check runs on the next weekday schedule."}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
