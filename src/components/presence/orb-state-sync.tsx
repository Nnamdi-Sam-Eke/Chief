import { useEffect, useRef } from "react";
import { useCompanion } from "@/lib/companion/store";
import { useProactiveStore } from "@/lib/companion/proactive-store";
import type { OrbDisplayMode } from "@/lib/companion/types";
import { isElectronRuntime } from "@/lib/electron-bridge";

/**
 * Computes Chief's live activity state and broadcasts it to the floating
 * Electron orb window + tray tooltip whenever it changes.
 */
export function OrbStateSync() {
  const presence = useCompanion((s) => s.presence);
  const runningMissions = useCompanion(
    (s) => s.missions.filter((m) => m.status === "running").length,
  );
  const activeAlertCount = useProactiveStore(
    (s) =>
      s.nudges.filter(
        (n) =>
          (n.severity === "urgent" || n.severity === "attention") &&
          !s.dismissedIds.includes(n.id),
      ).length,
  );
  const lastKeyRef = useRef<string>("");

  useEffect(() => {
    if (!isElectronRuntime() || !window.chief?.setOrbState) return;

    let mode: OrbDisplayMode = "idle";
    let label = "Idle";

    if (presence === "listening") {
      mode = "listening";
      label = "Listening";
    } else if (presence === "thinking") {
      mode = "thinking";
      label = "Thinking";
    } else if (presence === "speaking") {
      mode = "speaking";
      label = "Speaking";
    } else if (runningMissions > 0) {
      mode = "mission";
      label = `${runningMissions} mission${runningMissions === 1 ? "" : "s"} running`;
    } else if (activeAlertCount > 0) {
      mode = "alert";
      label = `${activeAlertCount} check-in${activeAlertCount === 1 ? "" : "s"}`;
    }

    const key = `${mode}:${label}`;
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;
    window.chief.setOrbState({ mode, label });
  }, [presence, runningMissions, activeAlertCount]);

  return null;
}
