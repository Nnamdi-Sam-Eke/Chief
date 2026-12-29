/**
 * Background Parallel Mission Runner.
 * Runs independent specialist steps (Analyst, Strategist, Skeptic) concurrently
 * via Promise.allSettled, then automatically runs Synthesizer with their combined
 * findings. Updates the Zustand store live so progress shows up in both Mission
 * Desk and the global Live HUD telemetry strip while you browse other pages.
 */
import { runMissionStep } from "@/lib/ai/missions";
import { useCompanion } from "@/lib/companion/store";
import type { Mission, MissionStep } from "@/lib/companion/types";

const activeRuns = new Set<string>();

export function isMissionRunning(missionId: string): boolean {
  return activeRuns.has(missionId);
}

export async function launchParallelMission(missionId: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (activeRuns.has(missionId)) {
    return { ok: false, error: "Mission is already running." };
  }

  const initial = useCompanion.getState().missions.find((m) => m.id === missionId);
  if (!initial) return { ok: false, error: "Mission not found." };
  if (initial.status === "completed" || initial.status === "cancelled") {
    return { ok: false, error: "Mission is already finished." };
  }

  activeRuns.add(missionId);
  const store = useCompanion.getState;

  const updateMission = (mutator: (m: Mission) => Mission) => {
    const current = store().missions.find((m) => m.id === missionId);
    if (!current || current.status === "cancelled") return;
    store().upsertMission({
      ...mutator(current),
      updatedAt: new Date().toISOString(),
    });
  };

  try {
    // Partition steps into parallel specialists and final synthesizer step(s).
    const parallelIndices: number[] = [];
    const synthIndices: number[] = [];
    initial.steps.forEach((step, idx) => {
      if (step.status === "completed") return;
      if (step.role === "Synthesizer") synthIndices.push(idx);
      else parallelIndices.push(idx);
    });

    const routing = store().modelRouting;

    updateMission((m) => ({
      ...m,
      status: "running",
      steps: m.steps.map((s, idx) =>
        parallelIndices.includes(idx) ? { ...s, status: "running" } : s,
      ),
    }));

    // Wave 1: Launch independent specialists concurrently.
    await Promise.allSettled(
      parallelIndices.map(async (stepIdx) => {
        const snapshot = store().missions.find((m) => m.id === missionId);
        if (!snapshot || snapshot.status === "cancelled") return;
        const step = snapshot.steps[stepIdx];
        const res = await runMissionStep({
          data: {
            objective: snapshot.objective,
            context: snapshot.context,
            stepNumber: stepIdx + 1,
            step: {
              role: step.role,
              title: step.title,
              instruction: step.instruction,
            },
            previousResults: [],
            parallelMode: true,
            preferredProvider: routing.provider,
            allowLocalFallback: routing.allowLocalFallback,
          },
        });
        updateMission((m) => ({
          ...m,
          steps: m.steps.map((s, idx) =>
            idx === stepIdx
              ? res.ok
                ? { ...s, status: "completed", result: res.result }
                : { ...s, status: "failed", result: res.error }
              : s,
          ),
        }));
      }),
    );

    // Wave 2: Synthesize gathered findings sequentially.
    for (const synthIdx of synthIndices) {
      const snapshot = store().missions.find((m) => m.id === missionId);
      if (!snapshot || snapshot.status === "cancelled") break;
      updateMission((m) => ({
        ...m,
        steps: m.steps.map((s, idx) =>
          idx === synthIdx ? { ...s, status: "running" } : s,
        ),
      }));

      const priorResults = snapshot.steps
        .filter(
          (prior, idx): prior is MissionStep & { result: string } =>
            idx !== synthIdx && prior.status === "completed" && typeof prior.result === "string",
        )
        .map((prior) => ({
          role: prior.role,
          title: prior.title,
          result: prior.result,
        }));

      const step = snapshot.steps[synthIdx];
      const res = await runMissionStep({
        data: {
          objective: snapshot.objective,
          context: snapshot.context,
          stepNumber: priorResults.length + 1,
          step: {
            role: step.role,
            title: step.title,
            instruction: step.instruction,
          },
          previousResults: priorResults.slice(0, 3),
          parallelMode: true,
          preferredProvider: routing.provider,
          allowLocalFallback: routing.allowLocalFallback,
        },
      });
      updateMission((m) => ({
        ...m,
        steps: m.steps.map((s, idx) =>
          idx === synthIdx
            ? res.ok
              ? { ...s, status: "completed", result: res.result }
              : { ...s, status: "failed", result: res.error }
            : s,
        ),
      }));
    }

    const finalState = store().missions.find((m) => m.id === missionId);
    if (finalState && finalState.status !== "cancelled") {
      const allDone = finalState.steps.every((s) => s.status === "completed");
      updateMission((m) => ({
        ...m,
        status: allDone ? "completed" : "ready",
      }));
    }

    return { ok: true };
  } catch (error) {
    updateMission((m) => ({ ...m, status: "ready" }));
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Parallel mission failed.",
    };
  } finally {
    activeRuns.delete(missionId);
  }
}
