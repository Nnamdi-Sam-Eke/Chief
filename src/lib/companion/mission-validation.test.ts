import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_SAVED_MISSIONS,
  missionPlanSchema,
  normalizeMissions,
} from "./mission-validation.ts";
import type { Mission, MissionPlanStep } from "./types.ts";

const plan = {
  title: "Clarify the launch strategy",
  summary: "Build a grounded strategy from the supplied context.",
  steps: [
    { role: "Analyst", title: "Extract facts", instruction: "Separate facts from assumptions." },
    { role: "Skeptic", title: "Challenge the plan", instruction: "Identify the main risks." },
  ],
} satisfies { title: string; summary: string; steps: MissionPlanStep[] };

function mission(id: string): Mission {
  return {
    id,
    title: plan.title,
    objective: "Clarify the launch strategy",
    context: "",
    summary: plan.summary,
    status: "ready",
    steps: plan.steps.map((step, index) => ({
      ...step,
      id: `${id}-${index}`,
      status: "pending" as const,
    })),
    createdAt: "2026-12-04T00:00:00.000Z",
    updatedAt: "2026-12-04T00:00:00.000Z",
  };
}

describe("bounded mission validation", () => {
  it("accepts specialist plans with supported roles and ordered steps", () => {
    assert.equal(missionPlanSchema.safeParse(plan).success, true);
  });

  it("rejects unsupported roles and plans beyond the step cap", () => {
    assert.equal(
      missionPlanSchema.safeParse({
        ...plan,
        steps: [{ ...plan.steps[0], role: "Browser Operator" }, plan.steps[1]],
      }).success,
      false,
    );
    assert.equal(
      missionPlanSchema.safeParse({
        ...plan,
        steps: [...plan.steps, ...plan.steps, ...plan.steps],
      }).success,
      false,
    );
  });

  it("drops malformed saved missions, repairs incomplete completion states, and caps history", () => {
    const inconsistent = {
      ...mission("incomplete"),
      status: "completed",
    };
    const result = normalizeMissions([
      inconsistent,
      { ...mission("bad"), steps: [] },
      ...Array.from({ length: MAX_SAVED_MISSIONS + 2 }, (_, index) =>
        mission(`mission-${index}`),
      ),
    ]);

    assert.equal(result.length, MAX_SAVED_MISSIONS);
    assert.equal(result[0].status, "ready");
    assert.equal(result.some((item) => item.id === "bad"), false);
  });
});
