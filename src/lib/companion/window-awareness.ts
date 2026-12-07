import { useEffect, useRef, useState } from "react";
import { isElectronRuntime } from "@/lib/electron-bridge";

const POLL_MS = 20_000;

export interface ActiveWindowSignal {
  appName: string | null;
  /** Minutes spent continuously in the current foreground app, per this session. */
  minutesInApp: number;
  idleSeconds: number;
}

/**
 * Desktop-only ambient signal, gated by the activeWindowAwarenessEnabled
 * setting (default off). Polls window.chief.getActiveWindowContext() and
 * tracks how long the foreground app has been the SAME app, purely in
 * React state for this session — nothing here is written to the
 * CompanionWorld, persisted to localStorage, or synced to the server. That
 * is deliberate: this is a live "what's Chief noticing right now" signal
 * for ambient-context.ts to react to, not a log of app usage. Returns null
 * whenever the signal isn't available (disabled, not in Electron, or no
 * reading yet).
 */
export function useActiveWindowSignal(enabled: boolean): ActiveWindowSignal | null {
  const [signal, setSignal] = useState<ActiveWindowSignal | null>(null);
  const sinceRef = useRef<{ appName: string | null; since: number } | null>(null);

  useEffect(() => {
    if (!enabled || !isElectronRuntime()) {
      setSignal(null);
      sinceRef.current = null;
      return;
    }

    let cancelled = false;

    async function poll() {
      try {
        const context = await window.chief?.getActiveWindowContext();
        if (cancelled) return;
        if (!context) {
          setSignal(null);
          sinceRef.current = null;
          return;
        }
        const now = Date.now();
        if (!sinceRef.current || sinceRef.current.appName !== context.appName) {
          sinceRef.current = { appName: context.appName, since: now };
        }
        const minutesInApp = Math.max(0, Math.round((now - sinceRef.current.since) / 60_000));
        setSignal({ appName: context.appName, minutesInApp, idleSeconds: context.idleSeconds });
      } catch {
        // Best-effort signal — a failed read just means no update this tick.
      }
    }

    void poll();
    const interval = setInterval(() => void poll(), POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [enabled]);

  return signal;
}
