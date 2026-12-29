import { Gt as array, Kt as boolean, Ut as _enum, Xt as number, Zt as object, en as string } from "../_libs/@better-auth/core+[...].mjs";
import { D as createSsrRpc, X as useCompanion } from "./router-BUW89Zir.mjs";
import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BAv7UXFF.mjs";
import { n as MISSION_SPECIALIST_ROLES, r as MODEL_PROVIDERS } from "./types-DOZnX5bG.mjs";
// node_modules/.nitro/vite/services/ssr/assets/mission-runner-BiAJRkbz.js
var planInputSchema = object({
	objective: string().trim().min(3).max(1200),
	context: string().max(4e3).default(""),
	preferredProvider: _enum(MODEL_PROVIDERS).optional(),
	allowLocalFallback: boolean().optional()
}).strict();
var stepInputSchema = object({
	objective: string().trim().min(3).max(1200),
	context: string().max(4e3).default(""),
	stepNumber: number().int().min(1).max(4),
	step: object({
		role: _enum(MISSION_SPECIALIST_ROLES),
		title: string().trim().min(1).max(100),
		instruction: string().trim().min(1).max(1200)
	}).strict(),
	previousResults: array(object({
		role: _enum(MISSION_SPECIALIST_ROLES),
		title: string().trim().min(1).max(100),
		result: string().trim().min(1).max(5e3)
	}).strict()).max(3).default([]),
	parallelMode: boolean().optional(),
	preferredProvider: _enum(MODEL_PROVIDERS).optional(),
	allowLocalFallback: boolean().optional()
}).strict();
var createMissionPlan = createServerFn({ method: "POST" }).validator((input) => planInputSchema.parse(input)).middleware([authMiddleware]).handler(createSsrRpc("9f9c4ce9750afc002129b5cb26d6fa72d7aa8d66bb11db6b7f58446cfd98a6d1"));
var runMissionStep = createServerFn({ method: "POST" }).validator((input) => stepInputSchema.parse(input)).middleware([authMiddleware]).handler(createSsrRpc("bccc8b95ca69566102a4fb34215fba74e0cbdafbeff4df7cbb9bfd0e36918e89"));
/**
* Background Parallel Mission Runner.
* Runs independent specialist steps (Analyst, Strategist, Skeptic) concurrently
* via Promise.allSettled, then automatically runs Synthesizer with their combined
* findings. Updates the Zustand store live so progress shows up in both Mission
* Desk and the global Live HUD telemetry strip while you browse other pages.
*/
var activeRuns = /* @__PURE__ */ new Set();
async function launchParallelMission(missionId) {
	if (activeRuns.has(missionId)) return {
		ok: false,
		error: "Mission is already running."
	};
	const initial = useCompanion.getState().missions.find((m) => m.id === missionId);
	if (!initial) return {
		ok: false,
		error: "Mission not found."
	};
	if (initial.status === "completed" || initial.status === "cancelled") return {
		ok: false,
		error: "Mission is already finished."
	};
	activeRuns.add(missionId);
	const store = useCompanion.getState;
	const updateMission = (mutator) => {
		const current = store().missions.find((m) => m.id === missionId);
		if (!current || current.status === "cancelled") return;
		store().upsertMission({
			...mutator(current),
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
	};
	try {
		const parallelIndices = [];
		const synthIndices = [];
		initial.steps.forEach((step, idx) => {
			if (step.status === "completed") return;
			if (step.role === "Synthesizer") synthIndices.push(idx);
			else parallelIndices.push(idx);
		});
		const routing = store().modelRouting;
		updateMission((m) => ({
			...m,
			status: "running",
			steps: m.steps.map((s, idx) => parallelIndices.includes(idx) ? {
				...s,
				status: "running"
			} : s)
		}));
		await Promise.allSettled(parallelIndices.map(async (stepIdx) => {
			const snapshot = store().missions.find((m) => m.id === missionId);
			if (!snapshot || snapshot.status === "cancelled") return;
			const step = snapshot.steps[stepIdx];
			const res = await runMissionStep({ data: {
				objective: snapshot.objective,
				context: snapshot.context,
				stepNumber: stepIdx + 1,
				step: {
					role: step.role,
					title: step.title,
					instruction: step.instruction
				},
				previousResults: [],
				parallelMode: true,
				preferredProvider: routing.provider,
				allowLocalFallback: routing.allowLocalFallback
			} });
			updateMission((m) => ({
				...m,
				steps: m.steps.map((s, idx) => idx === stepIdx ? res.ok ? {
					...s,
					status: "completed",
					result: res.result
				} : {
					...s,
					status: "failed",
					result: res.error
				} : s)
			}));
		}));
		for (const synthIdx of synthIndices) {
			const snapshot = store().missions.find((m) => m.id === missionId);
			if (!snapshot || snapshot.status === "cancelled") break;
			updateMission((m) => ({
				...m,
				steps: m.steps.map((s, idx) => idx === synthIdx ? {
					...s,
					status: "running"
				} : s)
			}));
			const priorResults = snapshot.steps.filter((prior, idx) => idx !== synthIdx && prior.status === "completed" && typeof prior.result === "string").map((prior) => ({
				role: prior.role,
				title: prior.title,
				result: prior.result
			}));
			const step = snapshot.steps[synthIdx];
			const res = await runMissionStep({ data: {
				objective: snapshot.objective,
				context: snapshot.context,
				stepNumber: priorResults.length + 1,
				step: {
					role: step.role,
					title: step.title,
					instruction: step.instruction
				},
				previousResults: priorResults.slice(0, 3),
				parallelMode: true,
				preferredProvider: routing.provider,
				allowLocalFallback: routing.allowLocalFallback
			} });
			updateMission((m) => ({
				...m,
				steps: m.steps.map((s, idx) => idx === synthIdx ? res.ok ? {
					...s,
					status: "completed",
					result: res.result
				} : {
					...s,
					status: "failed",
					result: res.error
				} : s)
			}));
		}
		const finalState = store().missions.find((m) => m.id === missionId);
		if (finalState && finalState.status !== "cancelled") {
			const allDone = finalState.steps.every((s) => s.status === "completed");
			updateMission((m) => ({
				...m,
				status: allDone ? "completed" : "ready"
			}));
		}
		return { ok: true };
	} catch (error) {
		updateMission((m) => ({
			...m,
			status: "ready"
		}));
		return {
			ok: false,
			error: error instanceof Error ? error.message : "Parallel mission failed."
		};
	} finally {
		activeRuns.delete(missionId);
	}
}
export { launchParallelMission as n, runMissionStep as r, createMissionPlan as t };
