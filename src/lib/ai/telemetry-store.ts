import { create } from "zustand";

const STORAGE_KEY = "chief:telemetry-v1";
const MAX_ENTRIES = 60;

export interface TurnMetric {
  id: string;
  at: string;
  provider: string;
  latencyMs: number;
  ok: boolean;
  inputChars: number;
  outputChars: number;
  estTokens: number;
  fastLane: boolean;
  error?: string;
}

function loadMetrics(): TurnMetric[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as TurnMetric[]).slice(-MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}

function saveMetrics(entries: TurnMetric[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)));
  } catch {
    // ignore storage errors
  }
}

interface TelemetryState {
  entries: TurnMetric[];
  hydrated: boolean;
  hydrate: () => void;
  record: (entry: Omit<TurnMetric, "id" | "at" | "estTokens">) => void;
  clear: () => void;
}

/**
 * Device-local observability log recording which route answered each turn,
 * latency, success/error status, and rough token estimate (zero external tracking).
 */
export const useTelemetry = create<TelemetryState>((set) => ({
  entries: [],
  hydrated: false,
  hydrate: () => set({ entries: loadMetrics(), hydrated: true }),
  record: (entry) =>
    set((s) => {
      const estTokens = Math.max(1, Math.round((entry.inputChars + entry.outputChars) / 4));
      const next: TurnMetric = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        at: new Date().toISOString(),
        estTokens,
      };
      const entries = [...s.entries, next].slice(-MAX_ENTRIES);
      saveMetrics(entries);
      return { entries };
    }),
  clear: () => {
    saveMetrics([]);
    set({ entries: [] });
  },
}));
