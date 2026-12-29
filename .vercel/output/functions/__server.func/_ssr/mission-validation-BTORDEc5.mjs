import { Gt as array, Ut as _enum, Zt as object, en as string } from "../_libs/@better-auth/core+[...].mjs";
import { n as MISSION_SPECIALIST_ROLES } from "./types-DOZnX5bG.mjs";
// node_modules/.nitro/vite/services/ssr/assets/mission-validation-BTORDEc5.js
var missionPlanStepSchema = object({
	role: _enum(MISSION_SPECIALIST_ROLES),
	title: string().trim().min(1).max(100),
	instruction: string().trim().min(1).max(1200)
}).strict();
var missionPlanSchema = object({
	title: string().trim().min(1).max(100),
	summary: string().trim().min(1).max(600),
	steps: array(missionPlanStepSchema).min(2).max(4)
}).strict();
var missionStepResultSchema = object({ result: string().trim().min(1).max(5e3) }).strict();
var savedMissionSchema = object({
	id: string().trim().min(1).max(80),
	title: string().trim().min(1).max(100),
	objective: string().trim().min(1).max(1200),
	context: string().max(4e3),
	summary: string().trim().min(1).max(600),
	status: _enum([
		"ready",
		"running",
		"paused",
		"completed",
		"cancelled"
	]),
	steps: array(missionPlanStepSchema.extend({
		id: string().trim().min(1).max(80),
		status: _enum([
			"pending",
			"running",
			"completed",
			"failed"
		]),
		result: string().max(5e3).optional()
	})).min(2).max(4),
	createdAt: string().min(1).max(64),
	updatedAt: string().min(1).max(64)
}).strict();
function normalizeMissions(value) {
	if (!Array.isArray(value)) return [];
	const missions = [];
	for (const candidate of value) {
		const parsed = savedMissionSchema.safeParse(candidate);
		if (!parsed.success) continue;
		const steps = parsed.data.steps.map((step) => {
			if (step.status === "completed" && step.result?.trim()) return step;
			if (step.status === "failed" || step.status === "running") return step;
			return {
				...step,
				status: "pending",
				result: void 0
			};
		});
		const status = steps.every((step) => step.status === "completed") ? "completed" : parsed.data.status === "completed" ? "ready" : parsed.data.status;
		missions.push({
			...parsed.data,
			steps,
			status
		});
	}
	return missions.slice(0, 8);
}
export { missionStepResultSchema as n, normalizeMissions as r, missionPlanSchema as t };
