import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Clock3, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildAmbientNudges,
  dismissAmbientNudge,
  emptyAmbientNudgeHistory,
  markAmbientNudgeShown,
  nextAmbientNudge,
  parseAmbientNudgeHistory,
  snoozeAmbientNudge,
  type AmbientNudge,
  type AmbientNudgeHistory,
} from "@/lib/companion/ambient-nudges";
import { useCompanion } from "@/lib/companion/store";
import { toast } from "sonner";

const HISTORY_KEY = "chief-ambient-nudges-v1";
const IDLE_AFTER_MS = 20 * 60 * 1000;
const IDLE_CHECK_MS = 30_000;

export function AmbientController() {
  const nudgesEnabled = useCompanion((state) => state.ambientNudgesEnabled);
  const idlePromptsEnabled = useCompanion((state) => state.tabIdlePromptsEnabled);
  const presence = useCompanion((state) => state.presence);
  const commitments = useCompanion((state) => state.commitments);
  const projects = useCompanion((state) => state.projects);
  const candidates = useMemo(
    () => buildAmbientNudges(commitments, projects),
    [commitments, projects],
  );
  const [history, setHistory] = useState<AmbientNudgeHistory>(emptyAmbientNudgeHistory);
  const [historyReady, setHistoryReady] = useState(false);
  const [activeNudge, setActiveNudge] = useState<AmbientNudge | null>(null);
  const [idlePromptVisible, setIdlePromptVisible] = useState(false);
  const lastActivityAt = useRef(0);
  const idlePromptSnoozedUntil = useRef(0);
  const storageErrorShown = useRef(false);

  useEffect(() => {
    try {
      setHistory(parseAmbientNudgeHistory(localStorage.getItem(HISTORY_KEY)));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read ambient reminder data.");
      setHistory(emptyAmbientNudgeHistory());
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      if (!storageErrorShown.current) {
        toast.error("Chief couldn't save reminder snoozes on this device.");
        storageErrorShown.current = true;
      }
    }
  }, [history, historyReady]);

  useEffect(() => {
    if (!nudgesEnabled || presence === "thinking" || presence === "speaking") {
      setActiveNudge(null);
      return;
    }
    if (!historyReady) return;

    const evaluate = () => {
      if (document.visibilityState !== "visible" || activeNudge) return;
      const next = nextAmbientNudge(candidates, history);
      if (!next) return;
      setActiveNudge(next);
      setHistory((current) => markAmbientNudgeShown(current, next.id));
    };

    evaluate();
    const interval = window.setInterval(evaluate, 60_000);
    document.addEventListener("visibilitychange", evaluate);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", evaluate);
    };
  }, [activeNudge, candidates, history, historyReady, nudgesEnabled, presence]);

  useEffect(() => {
    if (activeNudge && !candidates.some((candidate) => candidate.id === activeNudge.id)) {
      setActiveNudge(null);
    }
  }, [activeNudge, candidates]);

  useEffect(() => {
    if (!idlePromptsEnabled) {
      setIdlePromptVisible(false);
      return;
    }

    const resetActivity = () => {
      lastActivityAt.current = Date.now();
    };
    const onActivity = (event: Event) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-ambient-idle-prompt]")
      ) {
        return;
      }
      resetActivity();
      setIdlePromptVisible(false);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        resetActivity();
        setIdlePromptVisible(false);
      }
    };
    const checkIdle = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastActivityAt.current >= IDLE_AFTER_MS &&
        Date.now() >= idlePromptSnoozedUntil.current
      ) {
        setIdlePromptVisible(true);
      }
    };

    resetActivity();
    const activityEvents = ["pointerdown", "keydown", "touchstart", "wheel"];
    for (const eventName of activityEvents) {
      window.addEventListener(eventName, onActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    const interval = window.setInterval(checkIdle, IDLE_CHECK_MS);

    return () => {
      window.clearInterval(interval);
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, onActivity);
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [idlePromptsEnabled]);

  function updateNudgeHistory(update: (current: AmbientNudgeHistory) => AmbientNudgeHistory) {
    setHistory((current) => update(current));
    setActiveNudge(null);
  }

  return (
    <div className="fixed inset-x-4 bottom-20 z-50 flex justify-end md:bottom-4">
      {nudgesEnabled && activeNudge ? (
        <aside
          className="w-full max-w-sm rounded-[var(--radius-xl)] border border-border bg-bg p-4 shadow-xl"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 size-4 shrink-0 text-muted" />
            <div className="min-w-0 flex-1">
              <div className="text-[0.65rem] tracking-[0.18em] text-subtle uppercase">
                In-app reminder
              </div>
              <h2 className="mt-1 text-sm font-medium text-fg">{activeNudge.title}</h2>
              <p className="mt-1 text-sm text-muted">{activeNudge.body}</p>
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                updateNudgeHistory((current) =>
                  snoozeAmbientNudge(current, activeNudge.id),
                )
              }
            >
              <Clock3 />
              Snooze 1h
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                updateNudgeHistory((current) =>
                  dismissAmbientNudge(current, activeNudge.id),
                )
              }
              aria-label="Dismiss reminder for today"
            >
              <X />
              Dismiss
            </Button>
          </div>
        </aside>
      ) : idlePromptsEnabled && idlePromptVisible ? (
        <aside
          data-ambient-idle-prompt
          className="w-full max-w-sm rounded-[var(--radius-xl)] border border-border bg-bg p-4 shadow-xl"
          role="status"
          aria-live="polite"
        >
          <div className="text-[0.65rem] tracking-[0.18em] text-subtle uppercase">
            Quiet check-in
          </div>
          <p className="mt-1 text-sm text-fg">
            Chief has been open without tab activity for 20 minutes. Still here, or ready for a
            short break?
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                idlePromptSnoozedUntil.current = Date.now() + 60 * 60 * 1000;
                setIdlePromptVisible(false);
              }}
            >
              Snooze 1h
            </Button>
            <Button
              size="sm"
              onClick={() => {
                lastActivityAt.current = Date.now();
                setIdlePromptVisible(false);
              }}
            >
              I’m here
            </Button>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
