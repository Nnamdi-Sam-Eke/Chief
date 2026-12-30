import { create } from "zustand";

export type ConnectorId = "google_calendar" | "github" | "slack" | "gmail";
export type ConnectorState = "connected" | "unconfigured" | "error";

export interface ConnectorStatus {
  id: ConnectorId;
  label: string;
  status: ConnectorState;
  summary: string;
  envVar?: string;
}

export interface ProactiveNudge {
  id: string;
  source: ConnectorId;
  severity: "info" | "attention" | "urgent";
  title: string;
  detail: string;
  prompt: string;
  timestamp: string;
}

interface ProactiveStore {
  connectors: ConnectorStatus[];
  nudges: ProactiveNudge[];
  dismissedIds: string[];
  lastCheckedAt: string | null;
  loading: boolean;
  error: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSignals: (connectors: ConnectorStatus[], nudges: ProactiveNudge[]) => void;
  dismissNudge: (id: string) => void;
  clearDismissed: () => void;
}

/**
 * Ephemeral live connector & proactive check-in state shared across
 * ProactiveCheckins, LiveHudStrip, OrbStateSync, and Settings ConnectorsPanel.
 * Intentionally kept outside persisted CompanionWorld so stale signals never
 * bloat synced workspace snapshots.
 */
export const useProactiveStore = create<ProactiveStore>((set) => ({
  connectors: [],
  nudges: [],
  dismissedIds: [],
  lastCheckedAt: null,
  loading: false,
  error: null,
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),
  setSignals: (connectors, nudges) =>
    set({
      connectors,
      nudges,
      lastCheckedAt: new Date().toISOString(),
      loading: false,
      error: null,
    }),
  dismissNudge: (id) =>
    set((s) =>
      s.dismissedIds.includes(id)
        ? s
        : { dismissedIds: [...s.dismissedIds, id].slice(-60) },
    ),
  clearDismissed: () => set({ dismissedIds: [] }),
}));
