import { z } from "zod";
import { MISSION_SPECIALIST_ROLES, type Mission } from "./types.ts";

export const MAX_MISSION_STEPS = 4;
export const MAX_SAVED_MISSIONS = 8;
export const MAX_ACTIVE_MISSIONS = 3;
export const MAX_MISSION_REQUESTS_PER_HOUR = 20;

const missionPlanStepSchema = z
  .object({
    role: z.enum(MISSION_SPECIALIST_ROLES),
    title: z.string().trim().min(1).max(100),
    instruction: z.string().trim().min(1).max(1200),
  })
  .strict();

export const missionPlanSchema = z
  .object({
    title: z.string().trim().min(1).max(100),
    summary: z.string().trim().min(1).max(600),
    steps: z.array(missionPlanStepSchema).min(2).max(MAX_MISSION_STEPS),
  })
  .strict();

export const missionStepResultSchema = z
  .object({
    result: z.string().trim().min(1).max(5000),
  })
  .strict();

const savedMissionSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(100),
    objective: z.string().trim().min(1).max(1200),
    context: z.string().max(4000),
    summary: z.string().trim().min(1).max(600),
    status: z.enum(["ready", "running", "paused", "completed", "cancelled"]),
    steps: z
      .array(
        missionPlanStepSchema.extend({
          id: z.string().trim().min(1).max(80),
          status: z.enum(["pending", "running", "completed", "failed"]),
          result: z.string().max(5000).optional(),
        }),
      )
      .min(2)
      .max(MAX_MISSION_STEPS),
    createdAt: z.string().min(1).max(64),
    updatedAt: z.string().min(1).max(64),
  })
  .strict();

export function normalizeMissions(value: unknown): Mission[] {
  if (!Array.isArray(value)) return [];

  const missions: Mission[] = [];
  for (const candidate of value) {
    const parsed = savedMissionSchema.safeParse(candidate);
    if (!parsed.success) continue;

    const steps = parsed.data.steps.map((step) => {
      if (step.status === "completed" && step.result?.trim()) return step;
      if (step.status === "failed" || step.status === "running") return step;
      return { ...step, status: "pending" as const, result: undefined };
    });
    const allStepsComplete = steps.every((step) => step.status === "completed");
    const status =
      allStepsComplete
        ? "completed"
        : parsed.data.status === "completed"
          ? "ready"
          : parsed.data.status;
    missions.push({ ...parsed.data, steps, status });
  }

  return missions.slice(0, MAX_SAVED_MISSIONS);
}
