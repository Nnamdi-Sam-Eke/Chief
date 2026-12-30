import { createMissionPlan } from "@/lib/ai/missions";
import { launchParallelMission } from "@/lib/companion/mission-runner";
import { useCompanion } from "@/lib/companion/store";
import type { Mission, PilotAction } from "@/lib/companion/types";
import { executePilotAction } from "@/lib/pilot/engine";
import { uid } from "@/lib/utils";

export interface RunPilotActionResult {
  ok: boolean;
  message: string;
  launchedMissionId?: string;
}

/**
 * Shared executor used by both the /pilot control console and inline
 * confirmation cards inside Talk. Launches specialist missions for real when
 * kind === "mission.launch", and delegates all other actions to engine.ts.
 */
export async function runPilotAction(action: PilotAction): Promise<RunPilotActionResult> {
  const store = useCompanion.getState();

  if (action.kind === "mission.launch") {
    const objective = (action.params.objective || action.title || action.summary).trim();
    if (!objective) {
      store.resolvePilotAction(action.id, "failed", "Missing mission objective.");
      return { ok: false, message: "Mission launch needs an objective." };
    }

    const planRes = await createMissionPlan({
      data: {
        objective,
        context: action.params.context || "",
        preferredProvider: store.modelRouting.provider,
        allowLocalFallback: store.modelRouting.allowLocalFallback,
      },
    });
    if (!planRes.ok) {
      store.resolvePilotAction(action.id, "failed", planRes.error);
      return { ok: false, message: planRes.error };
    }

    const now = new Date().toISOString();
    const mission: Mission = {
      id: uid("mission"),
      title: planRes.plan.title,
      objective,
      context: action.params.context || "",
      summary: planRes.plan.summary,
      status: "ready",
      steps: planRes.plan.steps.map((step) => ({
        ...step,
        id: uid("step"),
        status: "pending",
      })),
      createdAt: now,
      updatedAt: now,
    };
    store.upsertMission(mission);
    const msg = `Launched parallel mission "${mission.title}".`;
    store.resolvePilotAction(action.id, "executed", msg);
    void launchParallelMission(mission.id);
    return { ok: true, message: msg, launchedMissionId: mission.id };
  }

  const result = await executePilotAction(action, store);
  store.resolvePilotAction(action.id, result.ok ? "executed" : "failed", result.message);
  return { ok: result.ok, message: result.message };
}
