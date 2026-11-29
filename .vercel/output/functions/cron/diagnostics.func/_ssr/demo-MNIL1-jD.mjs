import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { S as ArrowLeft, b as Brain, d as Plus, h as LayoutGrid, m as MessageSquare, n as Waypoints, s as ShieldCheck, v as Compass, x as ArrowRight } from "../_libs/lucide-react.mjs";
import { g as Button, h as Input, m as PresenceOrb } from "./router-Bfx0FRCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/demo-MNIL1-jD.js
var demo_MNIL1_jD_exports = /* @__PURE__ */ __exportAll({ component: () => DemoPage });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SECTIONS = [
	{
		id: "command",
		label: "Command",
		icon: LayoutGrid
	},
	{
		id: "talk",
		label: "Talk",
		icon: MessageSquare
	},
	{
		id: "world",
		label: "World",
		icon: Waypoints
	},
	{
		id: "work",
		label: "Work",
		icon: Compass
	},
	{
		id: "memory",
		label: "Memory",
		icon: Brain
	}
];
function DemoPage() {
	const [section, setSection] = (0, import_react.useState)("command");
	const [projectName, setProjectName] = (0, import_react.useState)("");
	const [memoryText, setMemoryText] = (0, import_react.useState)("");
	const [projects, setProjects] = (0, import_react.useState)([]);
	const [memories, setMemories] = (0, import_react.useState)([]);
	function addProject(event) {
		event.preventDefault();
		const name = projectName.trim();
		if (!name) return;
		setProjects((current) => [...current, name]);
		setProjectName("");
	}
	function addMemory(event) {
		event.preventDefault();
		const content = memoryText.trim();
		if (!content) return;
		setMemories((current) => [content, ...current]);
		setMemoryText("");
	}
	const currentLabel = SECTIONS.find((item) => item.id === section)?.label ?? "Command";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-dvh bg-bg text-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-dvh max-w-[1400px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden w-56 shrink-0 flex-col border-r border-border px-3 py-5 md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 px-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-display text-lg leading-none",
							children: "Chief"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
							children: "Guest demo"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Demo sections",
						className: "mt-8 flex flex-1 flex-col gap-1",
						children: SECTIONS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSection(item.id),
							"aria-current": section === item.id ? "page" : void 0,
							className: `flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-sm transition-colors ${section === item.id ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4" }), item.label]
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/login",
						className: "flex h-11 items-center gap-2 rounded-[var(--radius-md)] px-3 text-sm text-muted hover:bg-surface hover:text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), "Exit demo"]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg",
								children: "Chief"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "text-sm text-muted",
							children: "Exit demo"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-b border-sky-400/20 bg-sky-400/5 px-4 py-3 sm:px-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto flex max-w-4xl items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mt-0.5 size-4 shrink-0 text-sky-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs leading-relaxed text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-fg",
										children: "Isolated guest demo."
									}),
									" ",
									"Nothing here reads or changes your account, saved world, or live AI services. Anything you add exists only until you leave or refresh."
								]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						className: "flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-4xl space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs tracking-[0.28em] text-muted uppercase",
									children: "Temporary preview"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-2 font-display text-4xl",
									children: currentLabel
								})] }),
								section === "command" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "space-y-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "lg" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
													children: "Chief · demo state"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
													className: "mt-1 font-display text-2xl",
													children: "Ready when you are."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-sm text-muted",
													children: "This is a blank workspace, not your personal world model."
												})
											] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-3 sm:grid-cols-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoStat, {
													label: "Projects",
													value: projects.length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoStat, {
													label: "Memories",
													value: memories.length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoStat, {
													label: "Connected services",
													value: 0
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
													className: "font-display text-2xl",
													children: "A quiet beginning"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-2 max-w-2xl text-sm leading-relaxed text-muted",
													children: "Explore the sections, add a throwaway project or memory, and see how Chief is organized. This demo doesn’t sign you in or contact the AI."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													className: "mt-5",
													onClick: () => setSection("work"),
													children: ["Explore the workspace ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
												})
											]
										})
									]
								}),
								section === "talk" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoPanel, {
									title: "Talk to Chief",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "max-w-xl rounded-[var(--radius-lg)] bg-surface-2 p-4 text-sm leading-relaxed text-muted",
											children: "This guest preview keeps conversation and voice turned off, so it can’t access personal context or use AI services. Sign in to use your private, connected companion."
										})]
									})
								}),
								section === "world" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DemoPanel, {
									title: "Your world model",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: "Goals, people, and decisions will appear here in your own workspace. The guest demo starts empty and can’t see your saved world."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-4 rounded-[var(--radius-md)] bg-surface-2 p-4 text-sm text-subtle",
										children: "No goals, people, or decisions in this demo."
									})]
								}),
								section === "work" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DemoPanel, {
									title: "Projects",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: addProject,
										className: "flex flex-col gap-2 sm:flex-row",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: projectName,
											onChange: (event) => setProjectName(event.target.value),
											placeholder: "Try adding a temporary project",
											"aria-label": "Temporary project name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "submit",
											disabled: !projectName.trim(),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Add project"]
										})]
									}), projects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 text-sm text-muted",
										children: "No projects yet. Start fresh here."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-5 space-y-2",
										children: projects.map((project, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm",
											children: [project, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-2 text-xs text-subtle",
												children: "Temporary demo item"
											})]
										}, `${project}-${index}`))
									})]
								}),
								section === "memory" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DemoPanel, {
									title: "Memory",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: addMemory,
										className: "flex flex-col gap-2 sm:flex-row",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: memoryText,
											onChange: (event) => setMemoryText(event.target.value),
											placeholder: "Add a temporary note to the demo",
											"aria-label": "Temporary memory"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "submit",
											disabled: !memoryText.trim(),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Save note"]
										})]
									}), memories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-5 text-sm text-muted",
										children: "Nothing remembered. This demo has no access to your saved memories."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-5 space-y-2",
										children: memories.map((memory, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm",
											children: [memory, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-2 text-xs text-subtle",
												children: "Temporary demo note"
											})]
										}, `${memory}-${index}`))
									})]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Demo sections",
						className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 md:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-5",
							children: SECTIONS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSection(item.id),
								"aria-current": section === item.id ? "page" : void 0,
								className: `flex h-16 flex-col items-center justify-center gap-1 text-[0.65rem] tracking-wide ${section === item.id ? "text-fg" : "text-subtle"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4" }), item.label]
							}, item.id))
						})
					})
				]
			})]
		})
	});
}
function DemoStat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-[var(--radius-lg)] bg-surface p-4 shadow-[var(--shadow-border)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs tracking-wide text-subtle uppercase",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 font-display text-3xl",
			children: value
		})]
	});
}
function DemoPanel({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)] sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-2xl",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-5",
			children
		})]
	});
}
//#endregion
export { DemoPage as component, demo_MNIL1_jD_exports as t };
