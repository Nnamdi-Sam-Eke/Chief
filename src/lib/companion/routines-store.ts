import { create } from "zustand";

const STORAGE_KEY = "chief:routines-v1";

export type RoutineSchedule = "daily" | "weekdays" | "interval30m";
export type RoutineKind = "morning-brief" | "connector-pulse" | "evening-wrap" | "custom-prompt";

export interface ScheduledRoutine {
  id: string;
  name: string;
  kind: RoutineKind;
  schedule: RoutineSchedule;
  /** HH:MM in local 24-hour time (ignored when schedule === "interval30m"). */
  time: string;
  prompt?: string;
  enabled: boolean;
  lastRunKey?: string;
  lastRunAt?: string;
}

const DEFAULT_ROUTINES: ScheduledRoutine[] = [
  {
    id: "morning-brief",
    name: "Morning briefing",
    kind: "morning-brief",
    schedule: "weekdays",
    time: "08:30",
    enabled: true,
  },
  {
    id: "ci-pulse",
    name: "Connector & CI pulse",
    kind: "connector-pulse",
    schedule: "interval30m",
    time: "09:00",
    enabled: false,
  },
  {
    id: "evening-wrap",
    name: "Evening wrap-up",
    kind: "evening-wrap",
    schedule: "weekdays",
    time: "18:00",
    enabled: false,
  },
];

function loadRoutines(): ScheduledRoutine[] {
  if (typeof window === "undefined") return DEFAULT_ROUTINES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ROUTINES;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as ScheduledRoutine[])
      : DEFAULT_ROUTINES;
  } catch {
    return DEFAULT_ROUTINES;
  }
}

function saveRoutines(routines: ScheduledRoutine[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(routines));
  } catch {
    // ignore storage errors
  }
}

interface RoutinesState {
  routines: ScheduledRoutine[];
  hydrated: boolean;
  hydrate: () => void;
  toggle: (id: string, enabled: boolean) => void;
  updateTime: (id: string, time: string) => void;
  add: (routine: Omit<ScheduledRoutine, "id">) => void;
  remove: (id: string) => void;
  markRan: (id: string, runKey: string) => void;
}

export const useRoutines = create<RoutinesState>((set) => ({
  routines: DEFAULT_ROUTINES,
  hydrated: false,
  hydrate: () => set({ routines: loadRoutines(), hydrated: true }),
  toggle: (id, enabled) =>
    set((s) => {
      const routines = s.routines.map((r) => (r.id === id ? { ...r, enabled } : r));
      saveRoutines(routines);
      return { routines };
    }),
  updateTime: (id, time) =>
    set((s) => {
      const routines = s.routines.map((r) => (r.id === id ? { ...r, time } : r));
      saveRoutines(routines);
      return { routines };
    }),
  add: (routine) =>
    set((s) => {
      const next: ScheduledRoutine = {
        ...routine,
        id: `routine-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const routines = [...s.routines, next];
      saveRoutines(routines);
      return { routines };
    }),
  remove: (id) =>
    set((s) => {
      const routines = s.routines.filter((r) => r.id !== id);
      saveRoutines(routines);
      return { routines };
    }),
  markRan: (id, runKey) =>
    set((s) => {
      const routines = s.routines.map((r) =>
        r.id === id ? { ...r, lastRunKey: runKey, lastRunAt: new Date().toISOString() } : r,
      );
      saveRoutines(routines);
      return { routines };
    }),
}));
