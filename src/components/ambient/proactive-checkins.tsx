import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { getConnectorSignals } from "@/lib/connectors/signals";
import { useCompanion } from "@/lib/companion/store";
import { useProactiveStore } from "@/lib/companion/proactive-store";

const POLL_INTERVAL_MS = 5 * 60_000;

/**
 * Periodically polls real server-side connector signals (Google Calendar,
 * GitHub, Slack, Gmail) while the tab is visible and surfaces new urgent or
 * attention nudges to LiveHudStrip and OrbStateSync.
 */
export function ProactiveCheckins() {
  const ambientNudgesEnabled = useCompanion((s) => s.ambientNudgesEnabled);
  const announcedRef = useRef<Set<string>>(new Set());
  const inFlightRef = useRef<boolean>(false);

  useEffect(() => {
    let active = true;

    const runCheck = async () => {
      if (document.visibilityState === "hidden") return;
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      useProactiveStore.getState().setLoading(true);
      try {
        const result = await getConnectorSignals();
        // Always update the shared store even across React StrictMode remounts
        useProactiveStore.getState().setSignals(result.connectors, result.nudges);
        if (active && ambientNudgesEnabled) {
          const dismissed = useProactiveStore.getState().dismissedIds;
          for (const nudge of result.nudges) {
            if (
              (nudge.severity === "urgent" || nudge.severity === "attention") &&
              !dismissed.includes(nudge.id) &&
              !announcedRef.current.has(nudge.id)
            ) {
              announcedRef.current.add(nudge.id);
              toast(nudge.title, { description: nudge.detail });
            }
          }
        }
      } catch (error) {
        useProactiveStore
          .getState()
          .setError(error instanceof Error ? error.message : "Could not refresh connectors.");
      } finally {
        inFlightRef.current = false;
      }
    };

    void runCheck();
    const interval = window.setInterval(() => {
      void runCheck();
    }, POLL_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void runCheck();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ambientNudgesEnabled]);

  return null;
}
