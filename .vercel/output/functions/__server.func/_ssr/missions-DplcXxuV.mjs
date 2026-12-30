import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as LoaderCircle, C as Play, G as Check, f as ShieldCheck, n as X, t as Zap, w as Pause } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Badge } from "./badge-DAaCwdBL.mjs";
import { $ as useCompanion, m as Textarea, n as Button } from "./router-BTXWSBjY.mjs";
import { n as launchParallelMission, r as runMissionStep, t as createMissionPlan } from "./mission-runner-S3EYOYO4.mjs";
import { s as uid } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/missions-DplcXxuV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function isActive(status) {
	return status === "ready" || status === "running" || status === "paused";
}
function statusTone(status) {
	if (status === "completed") return "ok";
	if (status === "cancelled") return "danger";
	if (status === "paused") return "warn";
	return "default";
}
function statusLabel(status) {
	return status === "ready" ? "Ready" : status === "running" ? "Running" : status === "paused" ? "Paused" : status === "completed" ? "Completed" : "Cancelled";
}
function MissionDesk() {
	const world = useCompanion();
	const [objective, setObjective] = import_react.useState("");
	const [context, setContext] = import_react.useState("");
	const [planning, setPlanning] = import_react.useState(false);
	const [runningMissionId, setRunningMissionId] = import_react.useState(null);
	const activeCount = world.missions.filter((mission) => isActive(mission.status)).length;
	const busy = planning || runningMissionId !== null;
	async function createPlan(event) {
		event.preventDefault();
		const trimmedObjective = objective.trim();
		if (!trimmedObjective || busy || activeCount >= 3) return;
		setPlanning(true);
		try {
			const response = await createMissionPlan({ data: {
				objective: trimmedObjective,
				context: context.trim(),
				preferredProvider: world.modelRouting.provider,
				allowLocalFallback: world.modelRouting.allowLocalFallback
			} });
			if (!response.ok) {
				toast.error(response.error);
				return;
			}
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const mission = {
				id: uid("mission"),
				title: response.plan.title,
				objective: trimmedObjective,
				context: context.trim(),
				summary: response.plan.summary,
				status: "ready",
				steps: response.plan.steps.map((step) => ({
					...step,
					id: uid("step"),
					status: "pending"
				})),
				createdAt: now,
				updatedAt: now
			};
			world.upsertMission(mission);
			setObjective("");
			setContext("");
			toast.success("Mission plan is ready. Review each step before running it.");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not create the mission plan.");
		} finally {
			setPlanning(false);
		}
	}
	async function runNextStep(mission, stepIndex) {
		const nextIndex = mission.steps.findIndex((step) => step.status === "pending" || step.status === "failed");
		if (busy || mission.status !== "ready" || stepIndex !== nextIndex || nextIndex < 0) return;
		const step = mission.steps[stepIndex];
		setRunningMissionId(mission.id);
		try {
			const response = await runMissionStep({ data: {
				objective: mission.objective,
				context: mission.context,
				stepNumber: stepIndex + 1,
				step: {
					role: step.role,
					title: step.title,
					instruction: step.instruction
				},
				previousResults: mission.steps.slice(0, stepIndex).filter((prior) => prior.status === "completed" && typeof prior.result === "string").map((prior) => ({
					role: prior.role,
					title: prior.title,
					result: prior.result
				})),
				preferredProvider: world.modelRouting.provider,
				allowLocalFallback: world.modelRouting.allowLocalFallback
			} });
			if (!response.ok) {
				toast.error(response.error);
				return;
			}
			const steps = mission.steps.map((item, index) => index === stepIndex ? {
				...item,
				status: "completed",
				result: response.result
			} : item);
			const completed = steps.every((item) => item.status === "completed");
			world.upsertMission({
				...mission,
				steps,
				status: completed ? "completed" : "ready",
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			toast.success(completed ? "Mission completed." : "Step complete. Review it before continuing.");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "The specialist step failed.");
		} finally {
			setRunningMissionId(null);
		}
	}
	function runParallel(mission) {
		if (mission.status !== "ready" && mission.status !== "paused") return;
		toast("Launching independent specialists in parallel…");
		launchParallelMission(mission.id).then((res) => {
			if (!res.ok && res.error) toast.error(res.error);
		});
	}
	function setMissionStatus(mission, status) {
		if (busy || !isActive(mission.status)) return;
		world.upsertMission({
			...mission,
			status,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-7",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
			className: "max-w-3xl",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "Phase 5 · supervised agents"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-2 font-display text-4xl",
					children: "Mission Desk"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm leading-relaxed text-muted",
					children: "Turn an objective into a short specialist workflow. You review the plan and start each step yourself; agents cannot browse, call tools, or change your workspace."
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "grid items-start gap-5 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				onSubmit: (event) => void createPlan(event),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "size-4 text-primary" }), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
							tone: "ok",
							children: "User-started · read-only"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "Plan a mission"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-sm text-muted",
						children: "One planning call, then at most four separately launched specialist steps."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block space-y-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-sm font-medium",
								children: "What outcome do you want?"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
								value: objective,
								onChange: (event) => setObjective(event.target.value),
								placeholder: "Example: Compare these two product directions and recommend the smallest useful test.",
								maxLength: 1200,
								rows: 4,
								required: true,
								disabled: busy,
								"aria-label": "Mission objective"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "block text-xs text-subtle",
								children: [objective.length, "/1200 characters"]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "block space-y-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-sm font-medium",
								children: "Context to share (optional)"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
								value: context,
								onChange: (event) => setContext(event.target.value),
								placeholder: "Paste notes or source excerpts for the specialists",
								maxLength: 4e3,
								rows: 5,
								disabled: busy,
								"aria-label": "Mission context"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "block text-xs text-subtle",
								children: "Your objective, this context, and earlier step results are sent to the configured AI provider as you run the mission. Do not include secrets."
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-[var(--radius-md)] bg-surface-2 p-3 text-xs leading-relaxed text-muted",
						children: [
							"Mission plans and results are saved in your private Chief workspace. No live web research or external actions are performed. Requests are capped at",
							" ",
							20,
							" per account per hour."
						]
					}),
					activeCount >= 3 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-warn",
						children: [
							"Pause or finish an active mission before starting another. Limit: ",
							3,
							"."
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						type: "submit",
						className: "w-full",
						disabled: busy || activeCount >= 3 || !objective.trim(),
						children: [planning ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "animate-spin" }) : null, planning ? "Planning…" : "Build mission plan"]
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				"aria-labelledby": "mission-list-heading",
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs tracking-[0.24em] text-muted uppercase",
						children: "Your workspace"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						id: "mission-list-heading",
						className: "mt-1 font-display text-2xl",
						children: "Missions"
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "text-xs text-subtle",
						children: [
							world.missions.length,
							"/",
							8,
							" saved"
						]
					})]
				}), world.missions.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-[var(--radius-xl)] border border-dashed border-border bg-surface/60 p-6",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-medium",
						children: "No missions yet"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-sm leading-relaxed text-muted",
						children: "Start with a clear outcome. Chief will propose a plan for you to review before any specialist step runs."
					})]
				}) : world.missions.map((mission) => {
					const nextStepIndex = mission.steps.findIndex((step) => step.status === "pending" || step.status === "failed");
					const missionRunning = mission.status === "running" || runningMissionId === mission.id;
					const hasIncomplete = mission.steps.some((step) => step.status !== "completed");
					return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
						className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
												tone: statusTone(mission.status),
												children: [mission.status === "running" ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "mr-1 size-3 animate-spin" }) : null, statusLabel(mission.status)]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-xs text-subtle",
												children: [mission.steps.length, " specialist steps"]
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
											className: "mt-3 font-display text-xl",
											children: mission.title
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "mt-1 text-sm leading-relaxed text-muted",
											children: mission.summary
										})
									]
								}), isActive(mission.status) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap shrink-0 gap-2",
									children: [
										mission.status !== "running" && hasIncomplete && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											disabled: busy,
											onClick: () => runParallel(mission),
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Zap, { className: "size-3.5" }), "Run in parallel"]
										}),
										mission.status === "ready" ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											variant: "outline",
											size: "sm",
											disabled: busy,
											onClick: () => setMissionStatus(mission, "paused"),
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pause, {}), "Pause"]
										}) : mission.status === "paused" ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											variant: "outline",
											size: "sm",
											disabled: busy,
											onClick: () => setMissionStatus(mission, "ready"),
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, {}), "Resume"]
										}) : null,
										/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
											variant: "ghost",
											size: "icon-sm",
											"aria-label": `Cancel ${mission.title}`,
											disabled: busy || mission.status === "running",
											onClick: () => setMissionStatus(mission, "cancelled"),
											children: /* @__PURE__ */ import_jsx_runtime.jsx(X, {})
										})
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-[var(--radius-md)] bg-surface-2 p-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
									children: "Objective"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1 whitespace-pre-wrap text-sm text-fg",
									children: mission.objective
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
								className: "space-y-3",
								children: mission.steps.map((step, index) => {
									const stepRunning = step.status === "running" || missionRunning && index === nextStepIndex;
									return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
										className: "rounded-[var(--radius-lg)] border border-border bg-bg/40 p-4",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex flex-wrap items-start justify-between gap-3",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex min-w-0 gap-3",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs tabular-nums text-muted",
													children: step.status === "completed" ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "size-4" }) : stepRunning ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-3.5 animate-spin text-sky-300" }) : index + 1
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
															className: "flex flex-wrap items-center gap-2",
															children: [
																/* @__PURE__ */ import_jsx_runtime.jsx(Badge, { children: step.role }),
																step.status === "completed" && /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																	tone: "ok",
																	children: "Done"
																}),
																step.status === "running" && /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																	tone: "default",
																	children: "Running"
																}),
																step.status === "failed" && /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
																	tone: "danger",
																	children: "Failed"
																})
															]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx("h4", {
															className: "mt-2 text-sm font-medium",
															children: step.title
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx("p", {
															className: "mt-1 text-xs leading-relaxed text-muted",
															children: step.instruction
														})
													]
												})]
											}), mission.status === "ready" && (step.status === "pending" || step.status === "failed") && index === nextStepIndex && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
												size: "sm",
												variant: "outline",
												disabled: busy,
												onClick: () => void runNextStep(mission, index),
												children: [stepRunning ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, {}), stepRunning ? "Running…" : step.status === "failed" ? "Retry step" : "Run this step"]
											})]
										}), step.result && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: `mt-4 whitespace-pre-wrap rounded-[var(--radius-md)] p-3 text-sm leading-relaxed ${step.status === "failed" ? "bg-danger/10 text-danger" : "bg-surface text-muted"}`,
											children: step.result
										})]
									}, step.id);
								})
							}),
							mission.status === "running" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-sky-300",
								children: "Specialists are working in parallel — you can browse other tabs while this finishes."
							}),
							mission.status === "paused" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-warn",
								children: "Paused between steps. No specialist is running in the background."
							}),
							mission.status === "cancelled" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-subtle",
								children: "Cancelled. Completed step results are retained."
							}),
							mission.status === "completed" && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-ok",
								children: "All planned specialist steps are complete."
							})
						]
					}, mission.id);
				})]
			})]
		})]
	});
}
var SplitComponent = MissionDesk;
export { SplitComponent as component };
