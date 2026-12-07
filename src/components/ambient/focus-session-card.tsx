import { useEffect, useRef, useState } from "react";
import { Coffee, Pause, Play, Square, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  focusSessionRemainingMs,
  formatFocusTime,
  parseFocusSession,
  pauseFocusSession,
  resumeFocusSession,
  settleFocusSession,
  startFocusSession,
  type FocusSession,
} from "@/lib/companion/focus-session";
import { toast } from "sonner";

const STORAGE_KEY = "chief-focus-session-v1";

export function FocusSessionCard() {
  const [session, setSession] = useState<FocusSession | null>(null);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [durationMinutes, setDurationMinutes] = useState(25);
  const storageErrorShown = useRef(false);

  useEffect(() => {
    try {
      const restored = parseFocusSession(localStorage.getItem(STORAGE_KEY));
      setSession(restored ? settleFocusSession(restored) : null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not restore the focus session.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      if (!storageErrorShown.current) {
        toast.error("Chief couldn't save the focus timer on this device.");
        storageErrorShown.current = true;
      }
    }
  }, [ready, session]);

  useEffect(() => {
    if (session?.status !== "running") return;
    const timer = window.setInterval(() => {
      const tick = Date.now();
      setNow(tick);
      setSession((current) => (current ? settleFocusSession(current, tick) : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session?.status]);

  const remaining = session ? focusSessionRemainingMs(session, now) : 0;
  const complete = session?.status === "complete";

  return (
    <section className="rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
      <div className="flex items-start gap-3">
        <div className="rounded-[var(--radius-md)] bg-surface-2 p-2 text-muted">
          {session?.phase === "break" ? <Coffee className="size-4" /> : <Timer className="size-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">Focus session</div>
          <h2 className="mt-1 font-display text-xl text-fg">
            {!session
              ? "Choose a focus block"
              : complete
                ? session.phase === "focus"
                  ? "Focus block complete"
                  : "Break complete"
                : session.phase === "focus"
                  ? "Stay with the current task"
                  : "Take a short reset"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {!session
              ? "A timer you start yourself. It keeps running if you move to another page."
              : complete
                ? session.phase === "focus"
                  ? "Take a five-minute break, or finish here."
                  : "Ready to start another focus block?"
                : session.status === "paused"
                  ? "Paused. Resume when you’re ready."
                  : session.phase === "focus"
                    ? "The timer stays on this device; no activity is monitored."
                    : "Break timer is running."}
          </p>
        </div>
        {session && !complete && (
          <div className="font-mono text-lg tabular-nums text-fg" aria-label="Time remaining">
            {formatFocusTime(remaining)}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!session ? (
          <>
            {[25, 50].map((minutes) => (
              <Button
                key={minutes}
                size="sm"
                variant={durationMinutes === minutes ? "default" : "outline"}
                onClick={() => setDurationMinutes(minutes)}
              >
                {minutes} min
              </Button>
            ))}
            <Button
              size="sm"
              onClick={() => setSession(startFocusSession("focus", durationMinutes))}
            >
              <Play />
              Start
            </Button>
          </>
        ) : complete ? (
          <>
            {session.phase === "focus" && (
              <Button size="sm" onClick={() => setSession(startFocusSession("break", 5))}>
                <Coffee />
                Start 5-minute break
              </Button>
            )}
            {session.phase === "break" && (
              <Button size="sm" onClick={() => setSession(startFocusSession("focus", 25))}>
                <Play />
                Start 25-minute focus
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => setSession(null)}>
              Done
            </Button>
          </>
        ) : (
          <>
            {session.status === "running" ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSession((current) => current && pauseFocusSession(current))}
              >
                <Pause />
                Pause
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => setSession((current) => current && resumeFocusSession(current))}
              >
                <Play />
                Resume
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setSession(null)}>
              <Square />
              End session
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
