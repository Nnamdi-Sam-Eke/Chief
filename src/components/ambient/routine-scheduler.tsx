import { useEffect } from "react";
import { toast } from "sonner";
import { askChief } from "@/lib/ai/ask";
import { getConnectorSignals } from "@/lib/connectors/signals";
import { useCompanion } from "@/lib/companion/store";
import { useProactiveStore } from "@/lib/companion/proactive-store";
import { useRoutines, type ScheduledRoutine } from "@/lib/companion/routines-store";

function notifyUser(title: string, body: string) {
  toast(title, { description: body });
  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(`Chief · ${title}`, { body });
    } catch {
      // ignore notification failures
    }
  }
}

export async function executeRoutine(routine: ScheduledRoutine) {
  if (routine.kind === "connector-pulse") {
    try {
      const res = await getConnectorSignals();
      useProactiveStore.getState().setSignals(res.connectors, res.nudges);
      const urgent = res.nudges.filter((n) => n.severity === "urgent" || n.severity === "attention");
      if (urgent.length > 0) {
        notifyUser(routine.name, urgent.map((u) => u.title).join(" · "));
      }
    } catch {
      // silent failure on background pulse
    }
    return;
  }

  const world = useCompanion.getState();
  const pending = world.commitments.filter((c) => c.status === "pending").slice(0, 6);
  const blockers = world.projects.flatMap((p) => p.blockers.map((b) => `${p.name}: ${b}`)).slice(0, 4);

  if (routine.kind === "morning-brief") {
    notifyUser("Morning briefing", "Chief is preparing your brief.");
    await askChief(
      `Deliver my scheduled morning briefing. Open commitments: ${pending.map((c) => c.title).join("; ") || "none"}. Blockers: ${blockers.join("; ") || "none"}. Highlight the top 2 priorities and any urgent check-ins.`,
      { speak: false },
    );
    return;
  }

  if (routine.kind === "evening-wrap") {
    notifyUser("Evening wrap-up", "Chief is summarizing today.");
    await askChief(
      `Deliver my scheduled evening wrap-up. Remaining commitments: ${pending.map((c) => c.title).join("; ") || "none"}. Summarize what matters most for tomorrow morning.`,
      { speak: false },
    );
    return;
  }

  if (routine.prompt?.trim()) {
    notifyUser(routine.name, "Running scheduled routine.");
    await askChief(routine.prompt.trim(), { speak: false });
  }
}

function getDueRunKey(routine: ScheduledRoutine, now: Date): string | null {
  const day = now.getDay();
  const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  if (routine.schedule === "interval30m") {
    const slot = Math.floor(now.getTime() / (30 * 60_000));
    return `int:${slot}`;
  }
  if (routine.schedule === "weekdays" && (day === 0 || day === 6)) return null;
  const [hStr, mStr] = (routine.time || "08:30").split(":");
  const targetH = Number(hStr);
  const targetM = Number(mStr);
  if (Number.isNaN(targetH) || Number.isNaN(targetM)) return null;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const targetMins = targetH * 60 + targetM;
  // Fire within a 15-minute grace window after the scheduled time.
  if (nowMins >= targetMins && nowMins < targetMins + 15) {
    return `${dateKey}:${routine.time}`;
  }
  return null;
}

/**
 * Checks enabled scheduled routines every 30 seconds and triggers briefings,
 * connector pulses, or custom prompts when due.
 */
export function RoutineScheduler() {
  const hydrate = useRoutines((s) => s.hydrate);

  useEffect(() => {
    hydrate();
    const check = () => {
      const state = useRoutines.getState();
      const now = new Date();
      for (const routine of state.routines) {
        if (!routine.enabled) continue;
        const runKey = getDueRunKey(routine, now);
        if (!runKey || routine.lastRunKey === runKey) continue;
        state.markRan(routine.id, runKey);
        void executeRoutine(routine);
      }
    };
    const timer = window.setInterval(check, 30_000);
    return () => window.clearInterval(timer);
  }, [hydrate]);

  return null;
}
