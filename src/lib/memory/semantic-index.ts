import type { CompanionWorld } from "@/lib/companion/types";

export type IndexedSourceType =
  | "memory"
  | "decision"
  | "commitment"
  | "idea"
  | "project"
  | "person"
  | "draft"
  | "chat"
  | "file";

export interface IndexedDoc {
  id: string;
  source: IndexedSourceType;
  title: string;
  text: string;
  date?: string;
}

export interface SearchHit extends IndexedDoc {
  score: number;
  snippet: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "have", "what", "when",
  "where", "which", "about", "your", "into", "will", "would", "could", "should",
  "there", "their", "they", "them", "were", "been", "being", "also", "just",
  "more", "some", "than", "then", "very", "over", "only", "make", "like", "does",
  "did", "can", "are", "was", "has", "had", "not", "but", "our", "out", "all",
  "any", "how", "who", "why", "you",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_.\s/-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[_.-]+|[_.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function makeSnippet(text: string, terms: string[], maxLen = 170): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  const lower = cleaned.toLowerCase();
  let bestIdx = 0;
  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx >= 0) {
      bestIdx = Math.max(0, idx - 45);
      break;
    }
  }
  const slice = cleaned.slice(bestIdx, bestIdx + maxLen);
  return `${bestIdx > 0 ? "…" : ""}${slice}${bestIdx + maxLen < cleaned.length ? "…" : ""}`;
}

export function buildWorldIndex(
  world: CompanionWorld,
  extraFiles: IndexedDoc[] = [],
): IndexedDoc[] {
  const docs: IndexedDoc[] = [];

  for (const m of world.memories ?? []) {
    docs.push({
      id: `mem:${m.id}`,
      source: "memory",
      title: `${m.kind} memory`,
      text: `${m.content} ${(m.tags ?? []).join(" ")}`,
      date: m.created,
    });
  }
  for (const d of world.decisions ?? []) {
    docs.push({
      id: `dec:${d.id}`,
      source: "decision",
      title: d.statement,
      text: `${d.statement} — ${d.why} ${(d.alternatives ?? []).join(" ")} ${d.outcome ?? ""}`,
      date: d.date,
    });
  }
  for (const c of world.commitments ?? []) {
    docs.push({
      id: `com:${c.id}`,
      source: "commitment",
      title: c.title,
      text: `${c.title} (status: ${c.status}, owner: ${c.owner}${c.due ? `, due: ${c.due}` : ""})`,
      date: c.due,
    });
  }
  for (const i of world.ideas ?? []) {
    docs.push({
      id: `idea:${i.id}`,
      source: "idea",
      title: i.title,
      text: `${i.title} — ${i.description} ${i.context ?? ""} ${i.potentialValue ?? ""}`,
      date: i.created,
    });
  }
  for (const p of world.projects ?? []) {
    docs.push({
      id: `proj:${p.id}`,
      source: "project",
      title: p.name,
      text: `${p.name} (${p.status}) ${p.objective} next: ${p.nextAction ?? ""} blockers: ${(p.blockers ?? []).join("; ")} notes: ${p.notes ?? ""} tasks: ${(p.tasks ?? []).map((t) => t.title).join("; ")}`,
      date: p.lastTouched,
    });
  }
  for (const person of world.people ?? []) {
    docs.push({
      id: `person:${person.id}`,
      source: "person",
      title: person.name,
      text: `${person.name} ${person.role ?? ""} ${person.email ?? ""} ${person.notes ?? ""}`,
    });
  }
  for (const dr of world.drafts ?? []) {
    docs.push({
      id: `draft:${dr.id}`,
      source: "draft",
      title: dr.title,
      text: `${dr.title} ${dr.to ? `to: ${dr.to}` : ""} ${dr.body}`,
      date: dr.created,
    });
  }
  for (const msg of (world.messages ?? []).slice(-80)) {
    if (!msg.content || msg.content.length < 16) continue;
    docs.push({
      id: `chat:${msg.id}`,
      source: "chat",
      title: msg.role === "user" ? "You asked" : "Chief replied",
      text: msg.content,
      date: msg.created,
    });
  }
  for (const file of extraFiles) {
    docs.push(file);
  }

  return docs;
}

/**
 * Lightweight BM25-inspired ranking over Chief's world model, chat history,
 * and optional indexed Electron workspace files. Runs locally in <5ms with
 * zero API keys or external embedding costs.
 */
export function searchSemanticIndex(
  docs: IndexedDoc[],
  query: string,
  options?: { limit?: number; sources?: IndexedSourceType[] },
): SearchHit[] {
  const limit = options?.limit ?? 10;
  const queryTerms = tokenize(query);
  if (queryTerms.length === 0 || docs.length === 0) return [];

  const filtered = options?.sources?.length
    ? docs.filter((d) => options.sources!.includes(d.source))
    : docs;
  if (filtered.length === 0) return [];

  const tokenizedDocs = filtered.map((doc) => ({
    doc,
    tokens: tokenize(`${doc.title} ${doc.text}`),
    titleTokens: new Set(tokenize(doc.title)),
  }));

  const avgLen =
    tokenizedDocs.reduce((sum, item) => sum + item.tokens.length, 0) /
    Math.max(1, tokenizedDocs.length);

  const df = new Map<string, number>();
  for (const term of new Set(queryTerms)) {
    let count = 0;
    for (const item of tokenizedDocs) {
      if (item.tokens.some((tok) => tok === term || tok.startsWith(term) || term.startsWith(tok))) {
        count += 1;
      }
    }
    df.set(term, count);
  }

  const N = tokenizedDocs.length;
  const k1 = 1.4;
  const b = 0.72;
  const hits: SearchHit[] = [];

  for (const item of tokenizedDocs) {
    const dl = Math.max(1, item.tokens.length);
    let score = 0;

    for (const term of new Set(queryTerms)) {
      let tf = 0;
      for (const tok of item.tokens) {
        if (tok === term) tf += 1;
        else if (tok.startsWith(term) || (term.length >= 4 && tok.includes(term))) tf += 0.6;
      }
      if (tf === 0) continue;

      const docFreq = df.get(term) ?? 0;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / Math.max(1, avgLen)))));
      if (item.titleTokens.has(term)) score += idf * 0.8;
    }

    if (score > 0.1) {
      hits.push({
        ...item.doc,
        score: Number(score.toFixed(3)),
        snippet: makeSnippet(item.doc.text, queryTerms),
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

const INDEXED_FILES_KEY = "chief:indexed-workspace-files-v1";

export function loadIndexedWorkspaceFiles(): IndexedDoc[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(INDEXED_FILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as IndexedDoc[]) : [];
  } catch {
    return [];
  }
}

export function saveIndexedWorkspaceFiles(files: IndexedDoc[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INDEXED_FILES_KEY, JSON.stringify(files.slice(0, 60)));
  } catch {
    // ignore storage quota errors
  }
}

export function formatRecallContext(world: CompanionWorld, query: string): string {
  if (!query || query.trim().length < 4) return "";
  const extraFiles = loadIndexedWorkspaceFiles();
  const docs = buildWorldIndex(world, extraFiles);
  const hits = searchSemanticIndex(docs, query, { limit: 6 });
  if (hits.length === 0) return "";
  const lines = ["", "RELEVANT RECALL (semantic match)"];
  for (const hit of hits) {
    lines.push(`- [${hit.source}] ${hit.title}: ${hit.snippet}`);
  }
  return lines.join("\n");
}
