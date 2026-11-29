import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { T as useCompanion, f as lifecycleTone } from "./router-Bfx0FRCV.mjs";
import { t as Badge } from "./badge-CBJ_sA9z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/world-CGm84ucK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var W = 980;
var H = 700;
var CX = 490;
var CY = 330;
function spread(n, i, center, span) {
	if (n <= 1) return center;
	const t = i / (n - 1);
	return center - span / 2 + t * span;
}
function shortLabel(s, n = 18) {
	return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}
function WorldPage() {
	const world = useCompanion();
	const [selected, setSelected] = (0, import_react.useState)("you");
	const { nodes, edges } = (0, import_react.useMemo)(() => {
		const ns = [{
			id: "you",
			label: world.profile.name || "You",
			kind: "you",
			x: CX,
			y: CY
		}];
		const es = [];
		world.goals.forEach((g, i) => {
			ns.push({
				id: g.id,
				label: g.title,
				kind: "goal",
				x: spread(world.goals.length, i, CX, 460),
				y: 88
			});
			es.push({
				from: "you",
				to: g.id
			});
		});
		world.projects.forEach((p, i) => {
			ns.push({
				id: p.id,
				label: p.name,
				kind: "project",
				x: 860,
				y: spread(world.projects.length, i, 340, 520)
			});
			const linked = world.goals.find((g) => g.relatedProjectIds.includes(p.id));
			es.push({
				from: linked?.id ?? "you",
				to: p.id
			});
		});
		world.people.forEach((p, i) => {
			ns.push({
				id: p.id,
				label: p.name,
				kind: "person",
				x: 120,
				y: spread(world.people.length, i, CY, 160)
			});
			es.push({
				from: "you",
				to: p.id
			});
		});
		const ideas = world.ideas.slice(0, 4);
		ideas.forEach((idea, i) => {
			ns.push({
				id: idea.id,
				label: idea.title,
				kind: "idea",
				x: spread(ideas.length, i, CX, 520),
				y: 620
			});
			const rel = idea.relatedProjectIds[0];
			es.push({
				from: rel && ns.some((n) => n.id === rel) ? rel : "you",
				to: idea.id
			});
		});
		return {
			nodes: ns,
			edges: es
		};
	}, [
		world.goals,
		world.projects,
		world.people,
		world.ideas,
		world.profile.name
	]);
	const active = nodes.find((n) => n.id === selected) ?? nodes[0];
	const project = world.projects.find((p) => p.id === selected);
	const goal = world.goals.find((g) => g.id === selected);
	const person = world.people.find((p) => p.id === selected);
	const idea = world.ideas.find((i) => i.id === selected);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-[0.28em] text-muted uppercase",
				children: "Knowledge graph"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl leading-tight",
				children: "Your world"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: "Relationships, not a junk drawer. Click a node. Chief reasons across these links."
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1fr_18rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-[var(--radius-xl)] bg-surface p-2 shadow-[var(--shadow-border)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: `0 0 ${W} ${H}`,
					className: "h-auto w-full min-w-[640px] text-fg",
					role: "img",
					"aria-label": "Personal knowledge graph",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "490",
							y: "36",
							textAnchor: "middle",
							className: "fill-subtle",
							fontSize: "11",
							children: "Goals"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "860",
							y: "36",
							textAnchor: "middle",
							className: "fill-subtle",
							fontSize: "11",
							children: "Projects"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "120",
							y: "36",
							textAnchor: "middle",
							className: "fill-subtle",
							fontSize: "11",
							children: "People"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "490",
							y: "690",
							textAnchor: "middle",
							className: "fill-subtle",
							fontSize: "11",
							children: "Ideas"
						}),
						edges.map((e) => {
							const a = nodes.find((n) => n.id === e.from);
							const b = nodes.find((n) => n.id === e.to);
							if (!a || !b) return null;
							const hot = selected === e.from || selected === e.to;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
								x1: a.x,
								y1: a.y,
								x2: b.x,
								y2: b.y,
								className: hot ? "stroke-fg/28" : "stroke-fg/10",
								strokeWidth: hot ? 1.4 : 1
							}, `${e.from}-${e.to}`);
						}),
						nodes.map((n) => {
							const r = n.kind === "you" ? 30 : 12;
							const on = selected === n.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								transform: `translate(${n.x},${n.y})`,
								onClick: () => setSelected(n.id),
								className: "cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									r,
									className: n.kind === "you" ? "fill-primary" : on ? "fill-fg/20" : "fill-surface-2",
									stroke: "currentColor",
									strokeOpacity: on || n.kind === "you" ? .9 : .2,
									strokeWidth: on ? 1.6 : 1
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
									y: r + 16,
									textAnchor: "middle",
									className: n.kind === "you" ? "fill-fg" : "fill-muted",
									fontSize: n.kind === "you" ? 12 : 11,
									fontFamily: "Instrument Sans, sans-serif",
									children: shortLabel(n.label, n.kind === "you" ? 20 : 16)
								})]
							}, n.id);
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
						children: active.kind
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 font-display text-2xl leading-tight",
						children: active.label
					}),
					active.kind === "you" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm leading-relaxed text-muted",
						children: [
							world.profile.role,
							". ",
							world.profile.workingStyle
						]
					}),
					goal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 space-y-2 text-sm text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: goal.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, { children: ["P", goal.priority] })]
					}),
					project && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 space-y-3 text-sm text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: project.objective }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: lifecycleTone(project.status),
								children: project.status
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: project.nextAction }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/work/$id",
								params: { id: project.id },
								className: "text-fg",
								children: "Open project"
							})
						]
					}),
					person && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: person.notes || person.role
					}),
					idea && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: idea.description
					})
				]
			})]
		})]
	});
}
var SplitComponent = WorldPage;
//#endregion
export { SplitComponent as component };
