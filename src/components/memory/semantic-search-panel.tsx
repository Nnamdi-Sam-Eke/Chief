import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FolderSearch, MessageSquare, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { askChief } from "@/lib/ai/ask";
import { useCompanion } from "@/lib/companion/store";
import { isElectronRuntime } from "@/lib/electron-bridge";
import {
  buildWorldIndex,
  loadIndexedWorkspaceFiles,
  saveIndexedWorkspaceFiles,
  searchSemanticIndex,
  type IndexedDoc,
  type IndexedSourceType,
} from "@/lib/memory/semantic-index";

const FILTER_OPTIONS: Array<{ id: IndexedSourceType | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "memory", label: "Memory" },
  { id: "decision", label: "Decisions" },
  { id: "project", label: "Projects" },
  { id: "commitment", label: "Commitments" },
  { id: "chat", label: "Chats" },
  { id: "file", label: "Files" },
];

export function SemanticSearchPanel() {
  const navigate = useNavigate();
  const world = useCompanion();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<IndexedSourceType | "all">("all");
  const [extraFiles, setExtraFiles] = useState<IndexedDoc[]>([]);
  const [indexing, setIndexing] = useState(false);

  useEffect(() => {
    setExtraFiles(loadIndexedWorkspaceFiles());
  }, []);

  const docs = useMemo(() => buildWorldIndex(world, extraFiles), [world, extraFiles]);
  const hits = useMemo(
    () =>
      query.trim().length >= 2
        ? searchSemanticIndex(docs, query, {
            limit: 12,
            sources: filter === "all" ? undefined : [filter],
          })
        : [],
    [docs, query, filter],
  );

  async function indexWorkspaceFolder() {
    if (!isElectronRuntime() || !window.chief?.listWorkspaceFiles) {
      toast("Folder indexing runs in the Electron desktop app.");
      return;
    }
    setIndexing(true);
    try {
      const list = await window.chief.listWorkspaceFiles();
      if (!list.ok || !list.files) {
        toast(list.error || "Grant a workspace folder in Settings → Desktop hands first.");
        return;
      }
      const indexed: IndexedDoc[] = [];
      for (const relPath of list.files.slice(0, 40)) {
        const read = await window.chief.readWorkspaceFile(relPath);
        if (read.ok && read.content) {
          indexed.push({
            id: `file:${relPath}`,
            source: "file",
            title: relPath,
            text: read.content.slice(0, 6000),
          });
        }
      }
      setExtraFiles(indexed);
      saveIndexedWorkspaceFiles(indexed);
      toast(`Indexed ${indexed.length} workspace file${indexed.length === 1 ? "" : "s"}.`);
    } finally {
      setIndexing(false);
    }
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl">Recall &amp; semantic search</h2>
          <p className="mt-1 text-sm text-muted">
            Instant local search across {docs.length} indexed item{docs.length === 1 ? "" : "s"}
            {extraFiles.length ? ` (including ${extraFiles.length} workspace files)` : ""}. Chief
            also pulls top matches automatically during Talk.
          </p>
        </div>
        {isElectronRuntime() && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={indexing}
            onClick={() => void indexWorkspaceFolder()}
          >
            <FolderSearch className="mr-1.5 size-3.5" />
            {indexing ? "Indexing…" : "Index workspace folder"}
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search decisions, people, past chats, notes, or workspace files…"
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`rounded-[var(--radius-md)] border px-2.5 py-1 text-xs transition-colors ${
              filter === opt.id
                ? "border-fg bg-surface-2 text-fg"
                : "border-border text-muted hover:text-fg"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {query.trim().length >= 2 && (
        hits.length === 0 ? (
          <p className="text-xs text-subtle">No matching items found for “{query}”.</p>
        ) : (
          <ul className="space-y-2">
            {hits.map((hit) => (
              <li
                key={hit.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-[var(--radius-md)] border border-border p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[0.65rem] text-sky-300 uppercase">
                      {hit.source}
                    </span>
                    <span className="truncate text-sm font-medium">{hit.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{hit.snippet}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    void navigate({ to: "/companion" });
                    void askChief(`Follow up on this recalled ${hit.source}: "${hit.title}" — ${hit.snippet}`, {
                      speak: false,
                    });
                  }}
                >
                  <MessageSquare className="mr-1 size-3.5" />
                  Ask
                </Button>
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  );
}
