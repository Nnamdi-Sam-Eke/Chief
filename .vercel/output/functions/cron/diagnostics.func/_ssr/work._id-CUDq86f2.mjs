import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, Gt as require_react, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as ArrowLeft, E as FileText, N as ClipboardCopy, k as Download } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-Dw6GTBb-.mjs";
import { D as useCompanion, L as Input, N as lifecycleTone, R as Button, n as Route$2 } from "./router-mFfHp-RW.mjs";
import { t as Progress } from "./progress-SRIYmPJs.mjs";
import { s as uid } from "./demo-config-D4E51Wb7.mjs";
import { t as LIFECYCLE_ORDER } from "./types-BtN4Sy_G.mjs";
import { n as toast } from "../_libs/sonner.mjs";
// node_modules/.nitro/vite/services/ssr/assets/work._id-CUDq86f2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function reportDate(value) {
	if (!value) return "not set";
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(date);
}
function bulletLines(items, empty) {
	return items.length ? items.map((item) => `- ${item}`) : [`- ${empty}`];
}
function slug(value) {
	return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "project";
}
function buildProjectReport(world, projectId, generatedAt = /* @__PURE__ */ new Date()) {
	const project = world.projects.find((item) => item.id === projectId);
	if (!project) return null;
	const tasks = Array.isArray(project.tasks) ? project.tasks : [];
	const blockers = Array.isArray(project.blockers) ? project.blockers : [];
	const relatedGoals = world.goals.filter((goal) => goal.relatedProjectIds.includes(project.id));
	const decisions = world.decisions.filter((decision) => decision.projectId === project.id);
	const commitments = world.commitments.filter((commitment) => commitment.relatedProjectId === project.id);
	const openTasks = tasks.filter((task) => task.status !== "done");
	const doneTasks = tasks.filter((task) => task.status === "done");
	const sections = [
		`# Project status: ${project.name}`,
		`Generated: ${generatedAt.toISOString()}`,
		"",
		"> Based on Chief workspace data; connected external sources are not included.",
		"",
		"## Executive summary",
		`- Status: ${project.status}`,
		`- Progress: ${project.progress}%`,
		`- Objective: ${project.objective || "not set"}`,
		`- Last touched: ${reportDate(project.lastTouched)}`,
		`- Deadline: ${reportDate(project.deadline)}`,
		`- Next action: ${project.nextAction || "not set"}`,
		"",
		"## Blockers",
		...bulletLines(blockers, "None recorded."),
		"",
		"## Tasks",
		`- ${openTasks.length} open, ${doneTasks.length} complete`,
		...bulletLines(tasks.map((task) => `[${task.status}] ${task.title}${task.due ? ` (due ${reportDate(task.due)})` : ""}`), "No tasks recorded."),
		"",
		"## Related goals",
		...bulletLines(relatedGoals.map((goal) => `${goal.title} (${goal.status}, ${goal.progress}%)`), "None linked."),
		"",
		"## Decisions",
		...bulletLines(decisions.map((decision) => `${decision.statement} (${decision.status}) — ${decision.why || "No rationale recorded."}` + (decision.outcome ? ` Outcome: ${decision.outcome}` : "") + (decision.reviewAt ? ` Review date: ${decision.reviewAt}` : "")), "None recorded."),
		"",
		"## Commitments",
		...bulletLines(commitments.map((commitment) => `${commitment.title} (${commitment.status}${commitment.due ? `, due ${reportDate(commitment.due)}` : ""})`), "None linked.")
	];
	return {
		filename: `${slug(project.name)}-status-report.md`,
		markdown: sections.join("\n")
	};
}
function ProjectDetail({ id }) {
	const world = useCompanion();
	const project = world.projects.find((p) => p.id === id);
	const [taskTitle, setTaskTitle] = (0, import_react.useState)("");
	const [report, setReport] = (0, import_react.useState)(null);
	const [reportCopied, setReportCopied] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (project) world.touchProject(project.id);
	}, [id]);
	if (!project) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted",
		children: "That project isn’t in the world model."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/work",
		className: "mt-3 inline-block text-sm text-fg",
		children: "Back to work"
	})] });
	const decisions = world.decisions.filter((d) => d.projectId === project.id);
	const commitments = world.commitments.filter((c) => c.relatedProjectId === project.id);
	const relatedGoals = world.goals.filter((g) => g.relatedProjectIds.includes(project.id));
	async function copyReport() {
		if (!report) return;
		try {
			await navigator.clipboard.writeText(report.markdown);
			setReportCopied(true);
			window.setTimeout(() => setReportCopied(false), 1500);
		} catch {
			toast("Couldn't copy the report. You can still select and copy its text.");
		}
	}
	function downloadReport() {
		if (!report) return;
		const url = URL.createObjectURL(new Blob([report.markdown], { type: "text/markdown;charset=utf-8" }));
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = report.filename;
		anchor.click();
		URL.revokeObjectURL(url);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/work",
				className: "inline-flex items-center gap-2 text-sm text-muted hover:text-fg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Work"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: lifecycleTone(project.status),
								children: project.status
							}), project.blockers[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: "warn",
								children: "blocked"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 font-display text-4xl leading-tight",
							children: project.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm leading-relaxed text-muted",
							children: project.objective
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-xs rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-xs text-subtle",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Progress" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums",
							children: [project.progress, "%"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
						value: project.progress,
						className: "mt-2"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl",
						children: "Project report"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Generate a shareable snapshot from Chief’s current workspace data."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => setReport(buildProjectReport(world, project.id)),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {}), "Generate report"]
					})]
				}), report && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					"aria-live": "polite",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "max-h-[28rem] overflow-auto rounded-[var(--radius-lg)] bg-surface-2 p-4 text-xs leading-relaxed whitespace-pre-wrap text-muted",
						children: report.markdown
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => void copyReport(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCopy, {}), reportCopied ? "Copied" : "Copy report"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: downloadReport,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Download Markdown"]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)] lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Next action"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed text-fg",
							children: project.nextAction || "No next action set."
						}),
						project.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: project.notes
						}),
						project.blockers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-1 text-sm text-warn",
							children: project.blockers.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Blocker: ", b] }, b))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Lifecycle"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap gap-1.5",
						children: LIFECYCLE_ORDER.filter((s) => s !== "idea").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => world.upsertProject({
								...project,
								status: s
							}),
							className: "rounded-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: project.status === s ? lifecycleTone(s) : "default",
								children: s
							})
						}, s))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Tasks"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-2",
						children: project.tasks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: t.status === "done" ? "text-subtle line-through" : "text-fg",
								children: t.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-9 rounded-[var(--radius-sm)] bg-surface-2 px-2 text-xs text-muted shadow-[var(--shadow-border)]",
								value: t.status,
								onChange: (e) => {
									const status = e.target.value;
									world.upsertProject({
										...project,
										tasks: project.tasks.map((x) => x.id === t.id ? {
											...x,
											status
										} : x)
									});
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "todo",
										children: "todo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "doing",
										children: "doing"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "done",
										children: "done"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "blocked",
										children: "blocked"
									})
								]
							})]
						}, t.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 flex gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							if (!taskTitle.trim()) return;
							world.upsertProject({
								...project,
								tasks: [...project.tasks, {
									id: uid("t"),
									title: taskTitle.trim(),
									status: "todo"
								}]
							});
							setTaskTitle("");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: taskTitle,
							onChange: (e) => setTaskTitle(e.target.value),
							placeholder: "Add a task"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "outline",
							children: "Add"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-4 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Block, {
						title: "Related goals",
						children: [relatedGoals.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "None linked."
						}), relatedGoals.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: g.title
						}, g.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Block, {
						title: "Decisions",
						children: [decisions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "None recorded."
						}), decisions.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-fg",
								children: d.statement
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 text-xs text-muted",
								children: d.why
							})]
						}, d.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Block, {
						title: "Commitments",
						children: [commitments.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "None open."
						}), commitments.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								c.title,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-subtle",
									children: [
										"(",
										c.status,
										")"
									]
								})
							]
						}, c.id))]
					})
				]
			})
		]
	});
}
function Block({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-medium",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 space-y-3",
			children
		})]
	});
}
function WorkDetailRoute() {
	const { id } = Route$2.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectDetail, { id });
}
export { WorkDetailRoute as component };
