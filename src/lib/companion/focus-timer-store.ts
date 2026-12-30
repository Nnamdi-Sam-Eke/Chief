import { create } from "zustand";
import { toast } from "sonner";

interface FocusTimerState {
  label: string;
  endsAt: number | null;
  totalSeconds: number;
  remainingSeconds: number;
  start: (minutes: number, label?: string) => void;
  stop: () => void;
  tick: () => void;
}

let intervalId: number | null = null;

function clearTimerInterval() {
  if (intervalId !== null && typeof window !== "undefined") {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

export const useFocusTimer = create<FocusTimerState>((set, get) => ({
  label: "Focus session",
  endsAt: null,
  totalSeconds: 0,
  remainingSeconds: 0,
  start: (minutes, label = "Focus session") => {
    const safeMinutes = Math.max(1, Math.min(240, Math.round(minutes)));
    const totalSeconds = safeMinutes * 60;
    const endsAt = Date.now() + totalSeconds * 1000;
    clearTimerInterval();
    set({ label, endsAt, totalSeconds, remainingSeconds: totalSeconds });
    if (typeof window !== "undefined") {
      intervalId = window.setInterval(() => get().tick(), 1000);
    }
  },
  stop: () => {
    clearTimerInterval();
    set({ endsAt: null, totalSeconds: 0, remainingSeconds: 0 });
  },
  tick: () => {
    const { endsAt, label } = get();
    if (!endsAt) {
      clearTimerInterval();
      return;
    }
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (left <= 0) {
      clearTimerInterval();
      set({ endsAt: null, totalSeconds: 0, remainingSeconds: 0 });
      toast(`${label} complete`, { description: "Time is up. Take a quick breather." });
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification(`Chief · ${label} complete`, { body: "Time is up." });
        } catch {
          // ignore notification failures
        }
      }
      return;
    }
    set({ remainingSeconds: left });
  },
}));

export function formatRemaining(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}
