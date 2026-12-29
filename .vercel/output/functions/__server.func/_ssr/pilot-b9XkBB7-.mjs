import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, C as useNavigate, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as Play, F as ExternalLink, W as Check, f as ShieldCheck, k as LoaderCircle, l as Terminal, n as X, p as ShieldAlert, s as Trash2 } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Badge } from "./badge-DAaCwdBL.mjs";
import { T as createPilotAction, W as riskRequiresConfirmation, X as useCompanion, a as Input, k as executePilotAction, n as Button, nt as validateSafeHttpUrl, p as Textarea, s as PILOT_KIND_META } from "./router-Bm2ghBHO.mjs";
import { t as Switch } from "./switch-B2HzV72g.mjs";
import { n as launchParallelMission, t as createMissionPlan } from "./mission-runner-BOuoqWOP.mjs";
import { a as PILOT_ACTION_KINDS } from "./types-DOZnX5bG.mjs";
import { s as uid } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pilot-b9XkBB7-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RISK_LEVELS = [
	"low",
	"medium",
	"high"
];
function riskTone(risk) {
	if (risk === "high") return "danger";
	if (risk === "medium") return "warn";
	return "ok";
}
function statusTone(status) {
	if (status === "executed") return "ok";
	if (status === "failed") return "danger";
	if (status === "pending") return "warn";
	return "default";
}
function PilotPage() {
	const world = useCompanion();
	const navigate = useNavigate();
	const [kind, setKind] = import_react.useState("world.create_task");
	const [title, setTitle] = import_react.useState("");
	const [summary, setSummary] = import_react.useState("");
	const [paramPrimary, setParamPrimary] = import_react.useState("");
	const [paramSecondary, setParamSecondary] = import_react.useState("");
	const [paramBody, setParamBody] = import_react.useState("");
	const [busyId, setBusyId] = import_react.useState(null);
	const actions = world.pilotActions ?? [];
	const pending = actions.filter((a) => a.status === "pending");
	const history = actions.filter((a) => a.status !== "pending");
	const activeMeta = PILOT_KIND_META[kind];
	function buildParams() {
		switch (kind) {
			case "world.create_task": return {
				title: title.trim(),
				...paramPrimary ? { projectId: paramPrimary } : {}
			};
			case "world.update_project_status": return {
				...paramPrimary ? { projectId: paramPrimary } : {},
				...paramSecondary ? { nextAction: paramSecondary.trim() } : {}
			};
			case "world.capture_note": return { content: (paramBody || summary || title).trim() };
			case "world.schedule_decision_review": return {
				...paramPrimary ? { decisionId: paramPrimary } : {},
				...paramSecondary ? { reviewAt: paramSecondary.trim() } : {}
			};
			case "draft.prepare_email": return {
				to: paramPrimary.trim(),
				subject: (paramSecondary || title).trim(),
				body: (paramBody || summary).trim()
			};
			case "mission.launch": return { objective: (paramBody || title || summary).trim() };
			case "browser.open_url": return { url: paramPrimary.trim() };
			case "system.copy_snippet": return { snippet: (paramBody || summary || title).trim() };
			case "desktop.launch_app": return {
				target: paramPrimary.trim() || title.trim(),
				...paramSecondary.trim() ? { url: paramSecondary.trim() } : {}
			};
			default: return {};
		}
	}
	async function runAction(action) {
		setBusyId(action.id);
		try {
			const store = useCompanion.getState();
			if (action.kind === "mission.launch") {
				const objective = (action.params.objective || action.title || action.summary).trim();
				if (!objective) {
					store.resolvePilotAction(action.id, "failed", "Missing mission objective.");
					toast.error("Mission launch needs an objective.");
					return;
				}
				const planRes = await createMissionPlan({ data: {
					objective,
					context: action.summary || "",
					preferredProvider: store.modelRouting.provider,
					allowLocalFallback: store.modelRouting.allowLocalFallback
				} });
				if (!planRes.ok) {
					store.resolvePilotAction(action.id, "failed", planRes.error);
					toast.error(planRes.error);
					return;
				}
				const now = (/* @__PURE__ */ new Date()).toISOString();
				const mission = {
					id: uid("mission"),
					title: planRes.plan.title,
					objective,
					context: action.summary || "",
					summary: planRes.plan.summary,
					status: "ready",
					steps: planRes.plan.steps.map((step) => ({
						...step,
						id: uid("step"),
						status: "pending"
					})),
					createdAt: now,
					updatedAt: now
				};
				store.upsertMission(mission);
				store.resolvePilotAction(action.id, "executed", `Launched parallel mission "${mission.title}".`);
				toast.success(`Mission "${mission.title}" launched in parallel.`);
				launchParallelMission(mission.id);
				navigate({ to: "/missions" });
				return;
			}
			const result = await executePilotAction(action, store);
			store.resolvePilotAction(action.id, result.ok ? "executed" : "failed", result.message);
			if (result.ok) toast.success(result.message);
			else toast.error(result.message);
		} catch (error) {
			const message = error instanceof Error ? error.message : "Pilot action failed.";
			useCompanion.getState().resolvePilotAction(action.id, "failed", message);
			toast.error(message);
		} finally {
			setBusyId(null);
		}
	}
	function handleQueue(event) {
		event.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle) return;
		if (kind === "browser.open_url" && !validateSafeHttpUrl(paramPrimary)) {
			toast.error("Only http:// or https:// links are allowed in Pilot Mode.");
			return;
		}
		const action = createPilotAction({
			kind,
			title: trimmedTitle,
			summary: summary.trim() || activeMeta.description,
			params: buildParams(),
			source: "pilot"
		});
		const store = useCompanion.getState();
		store.proposePilotAction(action);
		const needsConfirm = !store.pilotSettings.enabled || riskRequiresConfirmation(action.risk, store.pilotSettings.confirmThreshold);
		setTitle("");
		setSummary("");
		setParamPrimary("");
		setParamSecondary("");
		setParamBody("");
		if (!needsConfirm) runAction(action);
		else toast.success("Action queued for approval.");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-7",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs tracking-[0.28em] text-muted uppercase",
							children: "Permissioned action engine"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "mt-2 font-display text-4xl",
							children: "Pilot Mode"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-sm leading-relaxed text-muted",
							children: "Typed, audited actions across your workspace, drafts, missions, and safe external links. Every action carries a risk tier and respects your confirmation boundary."
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3 rounded-[var(--radius-xl)] bg-surface px-4 py-3 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Terminal, { className: "size-4 text-sky-300" }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-xs font-medium text-fg",
							children: world.pilotSettings.enabled ? "Pilot enabled" : "Manual queue only"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "text-[0.68rem] text-subtle",
							children: [
								"Confirm ",
								world.pilotSettings.confirmThreshold,
								"+ risk"
							]
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: world.pilotSettings.enabled,
							onCheckedChange: (enabled) => world.setPilotSettings({ enabled }),
							"aria-label": "Enable Pilot Mode"
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "mt-0.5 size-4 shrink-0 text-ok" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-sm font-medium",
						children: "Confirmation threshold"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-0.5 text-xs text-subtle",
						children: "Actions at or above this risk level pause in the Approval Queue until you confirm. Direct OS shell commands and unsafe URL schemes are always blocked."
					})] })]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex gap-1.5",
					role: "group",
					"aria-label": "Confirmation threshold",
					children: RISK_LEVELS.map((level) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						size: "sm",
						variant: world.pilotSettings.confirmThreshold === level ? "default" : "outline",
						onClick: () => world.setPilotSettings({ confirmThreshold: level }),
						children: level
					}, level))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid items-start gap-5 lg:grid-cols-[minmax(18rem,0.85fr)_minmax(0,1.15fr)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleQueue,
					className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-2xl",
							children: "Queue an action"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-muted",
							children: activeMeta.description
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								htmlFor: "pilot-kind",
								className: "text-xs tracking-[0.14em] text-subtle uppercase",
								children: "Action type"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								id: "pilot-kind",
								value: kind,
								onChange: (e) => {
									setKind(e.target.value);
									setParamPrimary("");
									setParamSecondary("");
									setParamBody("");
								},
								className: "h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-primary/50",
								children: PILOT_ACTION_KINDS.map((actionKind) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
									value: actionKind,
									children: [
										PILOT_KIND_META[actionKind].label,
										" (",
										PILOT_KIND_META[actionKind].defaultRisk,
										" risk)"
									]
								}, actionKind))
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								htmlFor: "pilot-title",
								className: "text-xs tracking-[0.14em] text-subtle uppercase",
								children: "Title"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								id: "pilot-title",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: kind === "browser.open_url" ? "Open project repository" : kind === "mission.launch" ? "Evaluate Q2 launch trade-offs" : "Short action label",
								maxLength: 140,
								required: true
							})]
						}),
						(kind === "world.create_task" || kind === "world.update_project_status") && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									htmlFor: "pilot-project",
									className: "text-xs tracking-[0.14em] text-subtle uppercase",
									children: "Project"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
									id: "pilot-project",
									value: paramPrimary,
									onChange: (e) => setParamPrimary(e.target.value),
									className: "h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "",
										children: "First active project"
									}), world.projects.map((p) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: p.id,
										children: p.name
									}, p.id))]
								}),
								kind === "world.update_project_status" && /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									value: paramSecondary,
									onChange: (e) => setParamSecondary(e.target.value),
									placeholder: "Updated next action"
								})
							]
						}),
						kind === "world.schedule_decision_review" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: paramPrimary,
								onChange: (e) => setParamPrimary(e.target.value),
								className: "h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg",
								"aria-label": "Decision",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "",
									children: "Most recent decision"
								}), world.decisions.map((d) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: d.id,
									children: d.statement
								}, d.id))]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								type: "date",
								value: paramSecondary,
								onChange: (e) => setParamSecondary(e.target.value),
								"aria-label": "Review date"
							})]
						}),
						kind === "browser.open_url" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								htmlFor: "pilot-url",
								className: "text-xs tracking-[0.14em] text-subtle uppercase",
								children: "Verified URL (http / https)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								id: "pilot-url",
								type: "url",
								value: paramPrimary,
								onChange: (e) => setParamPrimary(e.target.value),
								placeholder: "https://example.com",
								required: true
							})]
						}),
						kind === "draft.prepare_email" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									type: "email",
									value: paramPrimary,
									onChange: (e) => setParamPrimary(e.target.value),
									placeholder: "Recipient email"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									value: paramSecondary,
									onChange: (e) => setParamSecondary(e.target.value),
									placeholder: "Subject line"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
									value: paramBody,
									onChange: (e) => setParamBody(e.target.value),
									placeholder: "Email body draft",
									rows: 4
								})
							]
						}),
						kind === "desktop.launch_app" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: paramPrimary,
								onChange: (e) => setParamPrimary(e.target.value),
								placeholder: "App name or launcher note",
								required: true
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								type: "url",
								value: paramSecondary,
								onChange: (e) => setParamSecondary(e.target.value),
								placeholder: "Optional https:// deep link for desktop shell"
							})]
						}),
						(kind === "world.capture_note" || kind === "system.copy_snippet" || kind === "mission.launch") && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "space-y-2",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
								value: paramBody,
								onChange: (e) => setParamBody(e.target.value),
								placeholder: kind === "mission.launch" ? "Detailed objective for the specialist team" : kind === "system.copy_snippet" ? "Snippet or command to copy" : "Note content to store in Memory",
								rows: 4
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								htmlFor: "pilot-summary",
								className: "text-xs tracking-[0.14em] text-subtle uppercase",
								children: "Reason / context (optional)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								id: "pilot-summary",
								value: summary,
								onChange: (e) => setSummary(e.target.value),
								placeholder: "Why Chief should take this step",
								maxLength: 400
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-3 pt-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
								tone: riskTone(activeMeta.defaultRisk),
								children: [activeMeta.defaultRisk, " risk"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								type: "submit",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "size-4" }), !world.pilotSettings.enabled || riskRequiresConfirmation(activeMeta.defaultRisk, world.pilotSettings.confirmThreshold) ? "Queue for approval" : "Execute now"]
							})]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-2xl",
								children: "Approval Queue"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
								tone: pending.length > 0 ? "warn" : "default",
								children: [pending.length, " pending"]
							})]
						}), pending.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "rounded-[var(--radius-xl)] border border-dashed border-border bg-surface/60 p-6 text-sm text-muted",
							children: "No actions waiting. Actions proposed by Chief in Talk or queued here will pause for your sign-off."
						}) : pending.map((action) => {
							const running = busyId === action.id;
							const paramEntries = Object.entries(action.params ?? {}).filter(([, v]) => Boolean(v));
							return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
								className: "space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-wrap items-start justify-between gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "min-w-0 flex-1",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex flex-wrap items-center gap-2",
													children: [
														/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
															tone: riskTone(action.risk),
															children: [
																/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "mr-1 size-3" }),
																action.risk,
																" risk"
															]
														}),
														/* @__PURE__ */ import_jsx_runtime.jsx(Badge, { children: PILOT_KIND_META[action.kind].label }),
														action.source && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
															className: "text-[0.65rem] tracking-[0.14em] text-subtle uppercase",
															children: action.source
														})
													]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "mt-2 text-sm font-medium text-fg",
													children: action.title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "mt-1 text-xs leading-relaxed text-muted",
													children: action.summary
												})
											]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[0.65rem] text-subtle",
											children: new Date(action.createdAt).toLocaleTimeString([], {
												hour: "2-digit",
												minute: "2-digit"
											})
										})]
									}),
									paramEntries.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "space-y-1 rounded-[var(--radius-md)] bg-surface-2 p-3 font-mono text-[0.7rem] text-muted",
										children: paramEntries.map(([key, value]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex gap-2 break-all",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "shrink-0 text-subtle",
												children: [key, ":"]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-fg",
												children: value
											})]
										}, key))
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											disabled: running,
											onClick: () => void runAction(action),
											children: [running ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-4 animate-spin" }) : action.kind === "browser.open_url" ? /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "size-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "size-4" }), running ? "Executing…" : "Approve & Execute"]
										}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "outline",
											disabled: running,
											onClick: () => {
												world.resolvePilotAction(action.id, "rejected", "Rejected by user.");
												toast("Pilot action rejected.");
											},
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-4" }), "Reject"]
										})]
									})
								]
							}, action.id);
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-2xl",
								children: "Action Log"
							}), history.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									world.clearPilotHistory();
									toast("Cleared Pilot history.");
								},
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "size-3.5" }), "Clear log"]
							})]
						}), history.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-muted",
							children: "No completed Pilot actions yet."
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "space-y-2",
							children: history.map((action) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
								className: "rounded-[var(--radius-lg)] bg-surface p-3.5 shadow-[var(--shadow-border)]",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
											tone: statusTone(action.status),
											children: action.status
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-sm font-medium text-fg",
											children: action.title
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-[0.65rem] text-subtle",
										children: new Date(action.resolvedAt ?? action.createdAt).toLocaleString()
									})]
								}), action.result && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1.5 text-xs leading-relaxed text-muted",
									children: action.result
								})]
							}, action.id))
						})]
					})]
				})]
			})
		]
	});
}
var SplitComponent = PilotPage;
export { SplitComponent as component };
