import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as formatDistanceToNow, r as format, t as parseISO } from "../_libs/date-fns.mjs";
import { t as X, x as ArrowRight, y as Check } from "../_libs/lucide-react.mjs";
import { E as cn, T as useCompanion, f as lifecycleTone, m as PresenceOrb, p as severityTone, u as LOOP, w as suggestedPrompts } from "./router-Bfx0FRCV.mjs";
import { t as Badge } from "./badge-CBJ_sA9z.mjs";
import { t as Progress } from "./progress-fQS0Vn-v.mjs";
import { n as getCalendarBriefing } from "./google-oauth-DlRN3bYx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BQE9diEf.js
var routes_BQE9diEf_exports = /* @__PURE__ */ __exportAll({ component: () => SplitComponent });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function detectAmbientContext({ currentFocus, presence, blockerCount, insightCount, activeProjectCount }) {
	const focusText = currentFocus?.trim() || "the current brief";
	if ((blockerCount ?? 0) > 0) return {
		mode: "blocked",
		guidance: `The board is still in repair mode. Chief sees a blocker in the path of ${focusText}.`,
		recommendedAction: "Confirm the blocker before expanding scope or dispatching a new task."
	};
	if (presence === "thinking" || (insightCount ?? 0) > 0) return {
		mode: "focused",
		guidance: `Chief is working through the current brief: ${focusText}.`,
		recommendedAction: "Keep the focus narrow and avoid adding new work while the plan is resolving."
	};
	if ((activeProjectCount ?? 0) > 0) return {
		mode: "focused",
		guidance: `The system is ready for the next move without drift. Current emphasis is ${focusText}.`,
		recommendedAction: "Keep this focus; the next action should be the highest-leverage step, not the easiest one."
	};
	return {
		mode: "ready",
		guidance: `Chief is ready for a new brief. No active blocker is present and the system is clear to receive a new objective.`,
		recommendedAction: "Choose the next meaningful goal and keep the plan explicit before execution."
	};
}
function summarizeAmbientState({ currentFocus, presence, projects, insights }) {
	const activeProjects = (projects ?? []).filter((project) => ![
		"idea",
		"paused",
		"abandoned"
	].includes(project.status ?? ""));
	const topProject = [...activeProjects].sort((left, right) => (right.progress ?? 0) - (left.progress ?? 0))[0];
	const blockerCount = activeProjects.reduce((count, project) => count + (project.blockers?.length ?? 0), 0);
	const attentionCount = (insights ?? []).filter((insight) => insight.severity === "attention" || insight.severity === "urgent").length;
	const focusText = currentFocus?.trim() || topProject?.name || "Set a primary focus";
	let statusLabel = "Calm";
	let statusText = "Chief is waiting for your next cue.";
	if (presence === "listening") {
		statusLabel = "Focused";
		statusText = "Chief is tracking the current work and listening for the next signal.";
	} else if (presence === "thinking") {
		statusLabel = "Processing";
		statusText = "Chief is reconciling the board and choosing the highest-leverage move.";
	} else if (presence === "speaking") {
		statusLabel = "In motion";
		statusText = "Chief is moving on the current brief and keeping the plan narrow.";
	}
	const recommendedAction = blockerCount > 0 ? `There are ${blockerCount} blocker${blockerCount === 1 ? "" : "s"} to confirm and resolve before the next move. Keep the plan narrow and confirm the blocker before continuing.` : presence === "thinking" ? "The current brief is stable. Move the next highest-leverage task and keep scope tight." : "The flow looks steady. Keep the current focus and avoid scope drift.";
	const signals = [
		{
			label: "High leverage",
			value: topProject ? `${topProject.name} • ${topProject.progress ?? 0}%` : "No active project"
		},
		{
			label: "Attention",
			value: `${attentionCount} signal${attentionCount === 1 ? "" : "s"}`
		},
		{
			label: "Focus",
			value: focusText
		}
	];
	return {
		statusLabel,
		statusText,
		focusText,
		recommendedAction,
		signals
	};
}
function hourGreeting() {
	const h = (/* @__PURE__ */ new Date()).getHours();
	if (h < 12) return "Good morning";
	if (h < 18) return "Good afternoon";
	return "Good evening";
}
function safeDate(iso) {
	if (!iso) return null;
	try {
		return parseISO(iso);
	} catch {
		return null;
	}
}
function formatEventTime(value) {
	const date = safeDate(value);
	if (!date) return value || "Time not set";
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return format(date, "EEE, d MMM");
	return format(date, "EEE, d MMM · h:mm a");
}
function CommandPage() {
	const world = useCompanion();
	const [calendarEvents, setCalendarEvents] = (0, import_react.useState)([]);
	const [calendarConnected, setCalendarConnected] = (0, import_react.useState)(false);
	const [calendarError, setCalendarError] = (0, import_react.useState)(null);
	const [calendarLoading, setCalendarLoading] = (0, import_react.useState)(true);
	const name = world.profile.name.split(" ")[0] || "there";
	const insights = Array.isArray(world.insights) ? world.insights.filter((i) => !i.dismissed) : [];
	const pending = Array.isArray(world.commitments) ? world.commitments.filter((c) => c.status === "pending") : [];
	const activeProjects = Array.isArray(world.projects) ? world.projects.filter((p) => ![
		"abandoned",
		"paused",
		"idea"
	].includes(p.status)) : [];
	const prompts = suggestedPrompts(world);
	const topGoal = [...Array.isArray(world.goals) ? world.goals : []].filter((g) => g.status === "active").sort((a, b) => a.priority - b.priority)[0];
	const ambientSummary = summarizeAmbientState({
		currentFocus: world.profile.currentFocus,
		presence: world.presence,
		projects: activeProjects,
		insights
	});
	const liveContext = detectAmbientContext({
		currentFocus: world.profile.currentFocus,
		presence: world.presence,
		blockerCount: activeProjects.reduce((total, project) => total + (project.blockers?.length ?? 0), 0),
		insightCount: insights.length,
		activeProjectCount: activeProjects.length
	});
	const take = insights[0]?.body ?? (Array.isArray(world.projects) && world.projects.length ? "The world model is live. Start with the highest-leverage next action, not the most pleasant one." : "The board is empty. Tell me what you’re building.");
	const refreshCalendar = (0, import_react.useCallback)(async () => {
		setCalendarLoading(true);
		setCalendarError(null);
		try {
			const briefing = await getCalendarBriefing();
			setCalendarConnected(briefing.connected);
			setCalendarEvents(briefing.events);
			setCalendarError(briefing.error ?? null);
		} catch {
			setCalendarError("Chief couldn't load your calendar. Try again in a moment.");
		} finally {
			setCalendarLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refreshCalendar();
	}, [refreshCalendar]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs tracking-[0.28em] text-muted uppercase",
							children: hourGreeting()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-2 font-display text-4xl leading-[1.05] text-fg sm:text-5xl",
							children: [name, "."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base",
							children: world.profile.currentFocus ? `Current focus: ${world.profile.currentFocus}` : "Here’s where things actually stand."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
							children: "Chief"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm leading-snug text-fg",
							children: take
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoopRail, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 lg:grid-cols-[1.45fr_0.9fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
								children: "Ambient state"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 font-display text-2xl text-fg",
								children: "What Chief sees"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: insights.some((i) => i.severity === "urgent") ? "danger" : "ok",
								children: ambientSummary.statusLabel
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm leading-relaxed text-muted",
							children: ambientSummary.statusText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 grid gap-3 sm:grid-cols-3",
							children: ambientSummary.signals.map((signal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-[var(--radius-md)] bg-surface-2 p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
									children: signal.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 text-sm text-fg",
									children: signal.value
								})]
							}, signal.label))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
							children: "Detected mode"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-2 font-display text-xl text-fg",
							children: liveContext.mode
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm leading-relaxed text-muted",
							children: liveContext.guidance
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm text-fg",
							children: liveContext.recommendedAction
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-5 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 py-2 text-sm font-medium text-primary-fg",
							onClick: () => {
								const focus = ambientSummary.focusText === "Set a primary focus" && activeProjects[0] ? activeProjects[0].name : ambientSummary.focusText;
								world.setFocus(focus);
							},
							children: "Keep this focus"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 lg:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
						title: "Today",
						hint: "Commitments and next actions",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-5 border-b border-border pb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
										children: "Calendar · next up"
									}), calendarConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-xs text-muted hover:text-fg",
										onClick: () => void refreshCalendar(),
										disabled: calendarLoading,
										children: "Refresh"
									})]
								}), calendarLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: "Checking your calendar…"
								}) : calendarError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										role: "alert",
										className: "text-sm text-muted",
										children: calendarError
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "mt-2 text-xs text-fg underline underline-offset-4",
										onClick: () => void refreshCalendar(),
										children: "Try again"
									})]
								}) : !calendarConnected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/settings",
											className: "text-fg underline underline-offset-4",
											children: "Connect Google Calendar"
										}),
										" ",
										"for a read-only view of what’s coming up."
									]
								}) : calendarEvents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: "Nothing upcoming. Your schedule is clear."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 space-y-2",
									children: calendarEvents.slice(0, 3).map((event, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-24 shrink-0 text-xs text-subtle",
											children: formatEventTime(event.start)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "min-w-0 text-sm text-fg",
											children: event.summary
										})]
									}, `${event.start}-${event.summary}-${index}`))
								})]
							}),
							pending.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { children: "No open commitments." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-3",
								children: pending.slice(0, 5).map((c) => {
									const due = safeDate(c.due);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm text-fg",
											children: c.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-0.5 text-xs text-subtle",
											children: due ? formatDistanceToNow(due, { addSuffix: true }) : "No due date"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											tone: "warn",
											children: "open"
										})]
									}, c.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/memory",
								className: "mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg",
								children: ["Memory vault ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-3.5" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: "Attention",
						hint: "Conflicts, drift, deadlines",
						children: insights.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { children: "Quiet. No contradictions detected." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-3",
							children: insights.slice(0, 4).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												tone: severityTone(i.severity),
												children: i.severity
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate text-sm text-fg",
												children: i.title
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs leading-relaxed text-muted",
											children: i.body
										})]
									}),
									i.pendingKind ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:text-fg",
										"aria-label": "Approve",
										title: "Go ahead",
										onClick: () => world.approveInsight(i.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" })
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:text-fg",
										"aria-label": "Dismiss",
										onClick: () => world.dismissInsight(i.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
									})
								]
							}, i.id))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: "Priority",
						hint: topGoal ? topGoal.title : "No active goal",
						children: topGoal ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed text-muted",
								children: topGoal.why
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex items-center justify-between text-xs text-subtle",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["P", topGoal.priority] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums",
									children: [topGoal.progress, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
								value: topGoal.progress,
								className: "mt-2"
							}),
							topGoal.deadline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-xs text-subtle",
								children: ["Horizon ", format(parseISO(topGoal.deadline), "d MMM")]
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { children: "Set a goal and I’ll rank the board against it." })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl text-fg",
					children: "Active work"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Ranked by whether it actually serves the current goal."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/work",
					className: "text-sm text-muted hover:text-fg",
					children: "All work"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
				children: [activeProjects.slice(0, 6).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/work/$id",
					params: { id: p.id },
					className: "rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)] transition-[box-shadow] duration-[var(--motion-quick)] hover:shadow-[var(--shadow-border-hover)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-medium text-fg",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: lifecycleTone(p.status),
								children: p.status
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 line-clamp-2 text-xs leading-relaxed text-muted",
							children: p.nextAction
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex items-center justify-between text-xs text-subtle",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: [p.progress, "%"]
							}), p.blockers[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate text-warn",
								children: "Blocked"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
							value: p.progress,
							className: "mt-2"
						})
					]
				}, p.id)), activeProjects.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, { children: "No active projects yet." })]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Talk to Chief"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Ask for a briefing, a challenge, or a draft."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/companion",
						className: "inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-primary px-4 text-sm font-medium text-primary-fg",
						children: ["Open companion", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 flex flex-wrap gap-2",
					children: prompts.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/companion",
						search: { q },
						className: "rounded-full bg-surface-2 px-3 py-2 text-xs text-muted shadow-[var(--shadow-border)] hover:text-fg",
						children: q
					}, q))
				})]
			})
		]
	});
}
function LoopRail() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "loop-rail rounded-[var(--radius-xl)] bg-surface px-2 py-3 shadow-[var(--shadow-border)]",
		children: LOOP.map((stage, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("px-3 py-1 text-[0.65rem] tracking-[0.16em] uppercase", i === 0 ? "text-fg" : "text-subtle"),
				children: stage
			}), i < LOOP.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-subtle",
				children: "→"
			})]
		}, stage))
	});
}
function Panel({ title, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-medium text-fg",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-subtle",
				children: hint
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children
			})
		]
	});
}
function Empty({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children
	});
}
var SplitComponent = CommandPage;
//#endregion
export { SplitComponent as component, routes_BQE9diEf_exports as t };
