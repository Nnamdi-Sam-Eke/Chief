import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, x as Navigate, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as DialogPortal, i as DialogOverlay, n as DialogClose, o as DialogTitle, r as DialogContent$1, s as DialogTrigger$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn, s as __exportAll } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
import { i as differenceInCalendarDays, t as parseISO } from "../_libs/date-fns.mjs";
import { n as buildWorldBrief } from "./world-brief-DTbtNeCr.mjs";
import { L as string, N as number, P as object, R as union, j as literal } from "../_libs/@better-auth/core+[...].mjs";
import { r as signOut, t as authClient } from "./client-DUtYoQbQ.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as auth } from "./server-Xp0Bp_zi.mjs";
import { b as Brain, c as Settings, d as Plus, h as LayoutGrid, i as TriangleAlert, m as MessageSquare, n as Waypoints, t as X, v as Compass, x as ArrowRight } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-D0tegR5s.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function uid(prefix = "id") {
	if (typeof crypto !== "undefined" && crypto.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/store-nXKHAGSr.js
var LIFECYCLE_ORDER = [
	"idea",
	"exploring",
	"validating",
	"committed",
	"building",
	"launched",
	"growing",
	"paused",
	"abandoned"
];
var PERMISSION_ORDER = [
	"observe",
	"suggest",
	"prepare",
	"ask",
	"execute",
	"autonomous"
];
function dayDiff(iso) {
	if (!iso) return null;
	try {
		return differenceInCalendarDays(parseISO(iso), /* @__PURE__ */ new Date());
	} catch {
		return null;
	}
}
function meets$1(level, min) {
	return PERMISSION_ORDER.indexOf(level) >= PERMISSION_ORDER.indexOf(min);
}
/**
* "Notices → proposes → prepares" without waiting to be asked, matched to
* the actual permission the user has granted for drafts. Below "prepare",
* this does nothing extra — the insight alone is the whole behavior.
* At "prepare" or above, it finds-or-creates a Draft so the insight isn't
* just a flag, it's an artifact ready to send/act on. Reuses an existing
* draft with the same title instead of spawning a duplicate every refresh.
*/
function findOrMakeDraft(existingDrafts, newDrafts, title, body, kind, stamp) {
	const found = existingDrafts.find((d) => d.title === title) ?? newDrafts.find((d) => d.title === title);
	if (found) return found.id;
	const draft = {
		id: uid("draft"),
		title,
		body,
		kind,
		created: stamp
	};
	newDrafts.push(draft);
	return draft.id;
}
function deriveInsights(world) {
	const out = [];
	const newDrafts = [];
	const created = (/* @__PURE__ */ new Date()).toISOString();
	const canPrepare = meets$1(world.policy.drafts, "prepare");
	const pending = world.commitments.filter((c) => c.status === "pending");
	for (const c of pending) {
		const d = dayDiff(c.due);
		if (d !== null && d <= 0) {
			const insight = {
				id: uid("ins"),
				title: d < 0 ? "Overdue commitment" : "Due today",
				body: `${c.title}.`,
				severity: d < 0 ? "urgent" : "attention",
				created,
				href: "/memory"
			};
			if (canPrepare) {
				insight.draftId = findOrMakeDraft(world.drafts, newDrafts, `Follow-up: ${c.title}`, `Quick note on "${c.title}" — this was ${d < 0 ? "due" : "due today"}${c.due ? ` (${c.due})` : ""}. [Draft the actual follow-up text once you know who this goes to.]`, "message", created);
				insight.body = `${c.title}. Follow-up drafted — Memory → Drafts.`;
			} else insight.body = `${c.title}. Want a draft, or should we just mark the next step?`;
			out.push(insight);
		}
	}
	const northStar = world.goals.filter((g) => g.status === "active").sort((a, b) => a.priority - b.priority)[0];
	const northStarProjects = northStar ? world.projects.filter((p) => northStar.relatedProjectIds.includes(p.id)) : [];
	if (northStar && northStarProjects.length && world.profile.currentFocus) {
		const focus = world.profile.currentFocus.toLowerCase();
		if (!northStarProjects.some((p) => focus.includes(p.name.toLowerCase()))) out.push({
			id: uid("ins"),
			title: "Attention is drifting",
			body: `“${northStar.title}” is the top priority, but current focus is “${world.profile.currentFocus}” — that doesn't touch it. ${northStarProjects[0].name} has more leverage right now.`,
			severity: "attention",
			created,
			href: "/work"
		});
	}
	const watchlist = northStarProjects.length ? northStarProjects : world.projects.filter((p) => p.status === "committed" || p.status === "building");
	for (const p of watchlist) {
		const stale = dayDiff(p.lastTouched);
		if (stale !== null && stale <= -4) {
			const insight = {
				id: uid("ins"),
				title: `${p.name} is cold`,
				body: `Nothing has moved on ${p.name} in ${Math.abs(stale)} days. ${p.deadline ? "Deadline is close." : "No deadline set."}`,
				severity: "urgent",
				created,
				href: `/work/${p.id}`
			};
			if (canPrepare) {
				const steps = p.nextAction ? `Next action on record: ${p.nextAction}.` : "No next action on record — pick one before touching it again.";
				insight.draftId = findOrMakeDraft(world.drafts, newDrafts, `Restart plan: ${p.name}`, `${p.name} has gone ${Math.abs(stale)} days without movement.\n\n${steps}${p.blockers.length ? `\nOpen blockers: ${p.blockers.join("; ")}.` : ""}\n\nSmallest next step to break the stall: [fill in].`, "plan", created);
				insight.body += " Restart plan drafted — Memory → Drafts.";
			}
			out.push(insight);
		}
	}
	for (const p of world.projects) {
		if (p.status !== "launched") continue;
		const stale = dayDiff(p.lastTouched);
		if (stale !== null && stale <= -10) out.push({
			id: uid("ins"),
			title: `${p.name} is waiting on a decision`,
			body: `Launched, quiet for ${Math.abs(stale)} days. Either commit to pushing it or park it — leaving it live with no owner is its own decision.`,
			severity: "info",
			created,
			href: `/work/${p.id}`
		});
	}
	const blocked = world.projects.filter((p) => p.blockers.length > 0 && p.status === "building");
	for (const p of blocked) out.push({
		id: uid("ins"),
		title: `${p.name} is blocked`,
		body: p.blockers[0] ?? "A blocker is sitting on the critical path.",
		severity: "attention",
		created,
		href: `/work/${p.id}`
	});
	const active = world.projects.filter((p) => p.status === "building" || p.status === "committed" || p.status === "launched");
	if (northStar && active.length >= 5) {
		const contributing = active.filter((p) => northStar.relatedProjectIds.includes(p.id)).length;
		out.push({
			id: uid("ins"),
			title: "Too many live initiatives",
			body: `${active.length} active initiatives, and only ${contributing} directly serve “${northStar.title}”. The rest are optional until that one moves.`,
			severity: "attention",
			created,
			href: "/world"
		});
	}
	const resurfaced = world.ideas.filter((i) => i.status === "exploring" || i.status === "committed");
	if (resurfaced.length) {
		const idea = resurfaced[0];
		out.push({
			id: uid("ins"),
			title: "An idea is becoming a direction",
			body: `“${idea.title}” is no longer a stray thought. Treat it as a real product question.`,
			severity: "info",
			created,
			href: "/memory"
		});
	}
	const rank = {
		urgent: 0,
		attention: 1,
		info: 2
	};
	return {
		insights: out.sort((a, b) => rank[a.severity] - rank[b.severity]).slice(0, 6),
		drafts: newDrafts
	};
}
function suggestedPrompts(world) {
	const prompts = [`Chief, what the hell am I doing?`, `Where should ${world.profile.name || "there"} spend the next two hours?`];
	const blocked = world.projects.find((p) => p.blockers.length);
	if (blocked) prompts.push(`Where are we with ${blocked.name}?`);
	const due = world.commitments.find((c) => c.status === "pending");
	if (due) prompts.push(`Draft the follow-up: ${due.title.toLowerCase()}.`);
	const decision = world.decisions.find((d) => d.status === "revisit");
	if (decision) prompts.push(`Should we still stand by: ${decision.statement}`);
	prompts.push("Challenge this week's priorities.");
	return prompts.slice(0, 5);
}
/** True once `level` reaches at least `min` on the observe→autonomous ladder. */
function meets(level, min) {
	return PERMISSION_ORDER.indexOf(level) >= PERMISSION_ORDER.indexOf(min);
}
/**
* Everything below "execute" (observe / suggest / prepare / ask) is not
* auto-applied. Instead it's parked as an Insight carrying the untouched
* payload item, so approving it later is a single call to
* applyPendingInsight() with the exact same shape Chief originally proposed —
* nothing is re-derived or re-typed by hand.
*/
function queuePending(insights, kind, label, item, stamp) {
	insights.unshift({
		id: uid("ins"),
		title: `Chief wants to: ${label}`,
		body: "Awaiting your go-ahead — current permission for this category is below execute.",
		severity: "attention",
		created: stamp,
		pendingKind: kind,
		pendingPayload: item
	});
}
function applyMutations(world, payload) {
	if (!payload) return {
		world,
		applied: []
	};
	const applied = [];
	const next = {
		...world,
		goals: [...world.goals],
		projects: world.projects.map((p) => ({
			...p,
			tasks: [...p.tasks]
		})),
		people: [...world.people],
		decisions: [...world.decisions],
		commitments: [...world.commitments],
		ideas: [...world.ideas],
		memories: [...world.memories],
		insights: [...world.insights],
		drafts: [...world.drafts],
		profile: { ...world.profile }
	};
	const stamp = (/* @__PURE__ */ new Date()).toISOString();
	const policy = world.policy;
	for (const m of payload.memories ?? []) {
		if (!m.content?.trim()) continue;
		if (!meets(policy.memoryExtract, "execute")) {
			queuePending(next.insights, "memories", m.content.trim().slice(0, 72), m, stamp);
			continue;
		}
		next.memories.push({
			id: uid("mem"),
			kind: m.kind ?? "episodic",
			content: m.content.trim(),
			source: "conversation",
			confidence: m.confidence ?? "inference",
			created: stamp,
			tags: m.tags ?? []
		});
		applied.push({
			kind: "memory",
			label: m.content.trim().slice(0, 72)
		});
	}
	for (const d of payload.decisions ?? []) {
		if (!d.statement?.trim()) continue;
		if (!meets(policy.decisions, "execute")) {
			queuePending(next.insights, "decisions", d.statement.trim().slice(0, 72), d, stamp);
			continue;
		}
		next.decisions.unshift({
			id: uid("dec"),
			statement: d.statement.trim(),
			why: (d.why ?? "").trim() || "Recorded from conversation.",
			date: stamp,
			alternatives: d.alternatives ?? [],
			status: d.status ?? "active",
			projectId: d.projectId
		});
		applied.push({
			kind: "decision",
			label: d.statement.trim().slice(0, 72)
		});
	}
	for (const c of payload.commitments ?? []) {
		if (!c.title?.trim()) continue;
		if (!meets(policy.commitments, "execute")) {
			queuePending(next.insights, "commitments", c.title.trim().slice(0, 72), c, stamp);
			continue;
		}
		const existing = next.commitments.find((x) => x.status === "pending" && x.title.toLowerCase() === c.title.trim().toLowerCase());
		if (c.status && existing) {
			existing.status = c.status;
			applied.push({
				kind: "commitment",
				label: `${c.status}: ${existing.title}`
			});
			continue;
		}
		next.commitments.unshift({
			id: uid("com"),
			title: c.title.trim(),
			owner: next.profile.name,
			created: stamp,
			due: c.due,
			status: c.status ?? "pending",
			relatedProjectId: c.relatedProjectId,
			relatedPersonId: c.relatedPersonId
		});
		applied.push({
			kind: "commitment",
			label: c.title.trim().slice(0, 72)
		});
	}
	for (const idea of payload.ideas ?? []) {
		if (!idea.title?.trim()) continue;
		if (!meets(policy.ideas, "execute")) {
			queuePending(next.insights, "ideas", idea.title.trim().slice(0, 72), idea, stamp);
			continue;
		}
		next.ideas.unshift({
			id: uid("idea"),
			title: idea.title.trim(),
			description: idea.description?.trim() || idea.title.trim(),
			context: idea.context,
			relatedProjectIds: idea.relatedProjectIds ?? [],
			potentialValue: idea.potentialValue,
			status: idea.status ?? "unvalidated",
			created: stamp
		});
		applied.push({
			kind: "idea",
			label: idea.title.trim().slice(0, 72)
		});
	}
	for (const u of payload.projectUpdates ?? []) {
		if (!meets(policy.projectUpdate, "execute")) {
			queuePending(next.insights, "projectUpdates", u.name ?? u.id ?? "project update", u, stamp);
			continue;
		}
		const project = u.id ? next.projects.find((p) => p.id === u.id) : u.name ? next.projects.find((p) => p.name.toLowerCase() === u.name.trim().toLowerCase()) : void 0;
		if (project) {
			if (u.status) project.status = u.status;
			if (typeof u.progress === "number") project.progress = u.progress;
			if (u.nextAction) project.nextAction = u.nextAction;
			if (u.blockers) project.blockers = u.blockers;
			if (u.notes) project.notes = u.notes;
			if (u.objective) project.objective = u.objective;
			project.lastTouched = stamp;
			if (u.addTask?.title) project.tasks.push({
				id: uid("t"),
				title: u.addTask.title,
				status: u.addTask.status ?? "todo"
			});
			applied.push({
				kind: "project",
				label: `Updated ${project.name}`
			});
		} else if (u.name) {
			next.projects.unshift({
				id: uid("proj"),
				name: u.name.trim(),
				objective: u.objective || u.name.trim(),
				status: u.status ?? "exploring",
				progress: u.progress ?? 0,
				tasks: u.addTask?.title ? [{
					id: uid("t"),
					title: u.addTask.title,
					status: u.addTask.status ?? "todo"
				}] : [],
				blockers: u.blockers ?? [],
				peopleIds: [],
				resources: [],
				nextAction: u.nextAction,
				notes: u.notes,
				lastTouched: stamp
			});
			applied.push({
				kind: "project",
				label: `Opened ${u.name.trim()}`
			});
		}
	}
	for (const g of payload.goalUpdates ?? []) {
		if (!meets(policy.goalUpdate, "execute")) {
			queuePending(next.insights, "goalUpdates", g.title ?? g.id ?? "goal update", g, stamp);
			continue;
		}
		const goal = g.id ? next.goals.find((x) => x.id === g.id) : g.title ? next.goals.find((x) => x.title.toLowerCase() === g.title.trim().toLowerCase()) : void 0;
		if (goal) {
			if (typeof g.progress === "number") goal.progress = g.progress;
			if (g.status) goal.status = g.status;
			if (g.why) goal.why = g.why;
			if (g.priority) goal.priority = g.priority;
			applied.push({
				kind: "goal",
				label: `Updated ${goal.title}`
			});
		} else if (g.title) {
			next.goals.unshift({
				id: uid("goal"),
				title: g.title.trim(),
				why: g.why,
				priority: g.priority ?? 2,
				progress: g.progress ?? 0,
				status: g.status ?? "active",
				relatedProjectIds: []
			});
			applied.push({
				kind: "goal",
				label: `Added ${g.title.trim()}`
			});
		}
	}
	for (const i of payload.insights ?? []) {
		if (!i.title?.trim()) continue;
		next.insights.unshift({
			id: uid("ins"),
			title: i.title.trim(),
			body: i.body?.trim() || i.title.trim(),
			severity: i.severity ?? "info",
			created: stamp
		});
		applied.push({
			kind: "insight",
			label: i.title.trim()
		});
	}
	if (payload.profileUpdates) {
		const pu = payload.profileUpdates;
		if (!meets(policy.profileUpdate, "execute")) queuePending(next.insights, "profileUpdates", "update working model of you", pu, stamp);
		else {
			if (pu.currentFocus) next.profile.currentFocus = pu.currentFocus;
			if (pu.workingStyle) next.profile.workingStyle = pu.workingStyle;
			if (pu.addPrinciple) next.profile.principles = [...next.profile.principles, pu.addPrinciple];
			if (pu.addStrength) next.profile.strengths = [...next.profile.strengths, pu.addStrength];
			applied.push({
				kind: "profile",
				label: "Updated working model of you"
			});
		}
	}
	let draft;
	if (payload.draft?.body) {
		draft = {
			id: uid("draft"),
			title: payload.draft.title || "Prepared draft",
			body: payload.draft.body,
			kind: payload.draft.kind ?? "message",
			created: stamp
		};
		next.drafts.unshift(draft);
		applied.push({
			kind: "draft",
			label: draft.title
		});
	}
	for (const email of payload.emailDrafts ?? []) {
		if (!email.to?.trim() || !email.body?.trim()) continue;
		if (!meets(policy.emailSend, "execute")) {
			queuePending(next.insights, "emailDrafts", `email ${email.to.trim()}: ${email.subject || "(no subject)"}`, email, stamp);
			continue;
		}
		const emailDraft = {
			id: uid("draft"),
			title: email.subject?.trim() || `Email to ${email.to.trim()}`,
			body: email.body.trim(),
			kind: "email",
			created: stamp,
			to: email.to.trim(),
			subject: email.subject?.trim()
		};
		next.drafts.unshift(emailDraft);
		applied.push({
			kind: "draft",
			label: emailDraft.title
		});
	}
	if (next.memories.length > 80) next.memories = next.memories.slice(-80);
	if (next.insights.length > 24) next.insights = next.insights.slice(0, 24);
	if (next.drafts.length > 12) next.drafts = next.drafts.slice(0, 12);
	return {
		world: next,
		applied,
		draft
	};
}
var ARRAY_PAYLOAD_KEYS = /* @__PURE__ */ new Set([
	"memories",
	"decisions",
	"commitments",
	"ideas",
	"projectUpdates",
	"goalUpdates",
	"insights",
	"emailDrafts"
]);
/**
* Approve a single gated insight: re-runs applyMutations with just that one
* item, temporarily at "autonomous" so it can't be re-blocked by the same
* policy that queued it, then drops the now-resolved insight. This is the
* "yes, do it" path for anything Chief proposed under ask/prepare/suggest.
*/
function applyPendingInsight(world, insight) {
	if (!insight.pendingKind || insight.pendingPayload === void 0) return {
		world,
		applied: []
	};
	const elevatedPolicy = {
		memoryExtract: "autonomous",
		decisions: "autonomous",
		commitments: "autonomous",
		ideas: "autonomous",
		projectUpdate: "autonomous",
		goalUpdate: "autonomous",
		profileUpdate: "autonomous",
		drafts: "autonomous",
		emailSend: "autonomous"
	};
	const result = applyMutations({
		...world,
		policy: elevatedPolicy
	}, { [insight.pendingKind]: ARRAY_PAYLOAD_KEYS.has(insight.pendingKind) ? [insight.pendingPayload] : insight.pendingPayload });
	const insights = Array.isArray(result.world.insights) ? result.world.insights.filter((i) => i.id !== insight.id) : [];
	return {
		...result,
		world: {
			...result.world,
			insights,
			policy: world.policy
		}
	};
}
var now = () => (/* @__PURE__ */ new Date()).toISOString();
function daysAgo(n) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() - n);
	return d.toISOString();
}
function daysFromNow(n) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() + n);
	return d.toISOString();
}
function blankWorld(name) {
	const created = now();
	return {
		onboarded: true,
		profile: {
			name: name.trim() || "Founder",
			role: "Builder",
			workingStyle: "",
			principles: [],
			strengths: [],
			weaknesses: []
		},
		goals: [],
		projects: [],
		people: [],
		decisions: [],
		commitments: [],
		ideas: [],
		memories: [{
			id: uid("mem"),
			kind: "episodic",
			content: "Workspace opened. No prior world model yet.",
			source: "system",
			confidence: "fact",
			created,
			tags: ["origin"]
		}],
		messages: [],
		insights: [{
			id: uid("ins"),
			title: "Empty world",
			body: "Tell me what you're building, what money has to do right now, and what you promised someone. I'll start forming a model.",
			severity: "info",
			created
		}],
		drafts: [],
		policy: {
			memoryExtract: "autonomous",
			decisions: "autonomous",
			commitments: "execute",
			ideas: "autonomous",
			projectUpdate: "execute",
			goalUpdate: "ask",
			profileUpdate: "autonomous",
			drafts: "autonomous",
			emailSend: "ask"
		},
		voiceEnabled: false,
		alwaysListening: false,
		ambientModeEnabled: true,
		launchOnStartup: false,
		screenContextEnabled: false,
		localFileAccessEnabled: false,
		createdAt: created
	};
}
function specWorld(name) {
	const created = now();
	const profile = {
		name: name.trim() || "Nnamdi",
		role: "Founder / engineer",
		workingStyle: "Deep work in bursts. Visual polish becomes a trap when cash pressure is high. Thinks in systems, not features.",
		principles: [
			"Income before polish when cash is tight",
			"Decisions keep their why",
			"Ship before perfect",
			"One world model — projects are not isolated"
		],
		strengths: [
			"Systems thinking",
			"Shipping technical products end-to-end",
			"Product taste"
		],
		weaknesses: [
			"Can over-polish interfaces",
			"Splits attention across too many initiatives",
			"Leaves application / sales motion until late"
		],
		currentFocus: "Portfolio visual polish — high-priority career packaging"
	};
	return {
		onboarded: true,
		profile,
		goals: [
			{
				id: "goal-income",
				title: "Immediate income",
				why: "Cash runway and optionality. Currently more important than polishing existing products.",
				priority: 1,
				progress: 20,
				status: "active",
				relatedProjectIds: [
					"proj-jobs",
					"proj-client",
					"proj-portfolio"
				],
				deadline: daysFromNow(21)
			},
			{
				id: "goal-positioning",
				title: "Professional positioning",
				why: "Portfolio and applications as a hedge if products don't convert.",
				priority: 1,
				progress: 55,
				status: "active",
				relatedProjectIds: ["proj-portfolio", "proj-jobs"],
				deadline: daysFromNow(10)
			},
			{
				id: "goal-products",
				title: "Commercially viable AI products",
				why: "Long-term flagship. DataPilot, Cognivis, and the WIS thesis all sit here.",
				priority: 2,
				progress: 35,
				status: "active",
				relatedProjectIds: [
					"proj-datapilot",
					"proj-cognivis",
					"proj-clariva",
					"proj-chief"
				]
			}
		],
		projects: [
			{
				id: "proj-portfolio",
				name: "Portfolio",
				objective: "Package work so opportunities can find you — then stop polishing.",
				status: "building",
				progress: 82,
				tasks: [
					{
						id: "t-p1",
						title: "Hero section rewrite",
						status: "doing"
					},
					{
						id: "t-p2",
						title: "Case studies for DataPilot and Cognivis",
						status: "todo"
					},
					{
						id: "t-p3",
						title: "Application package export",
						status: "todo"
					}
				],
				blockers: ["Case studies still thin"],
				peopleIds: [],
				resources: ["Repository", "Design files"],
				nextAction: "Stop visual tweaks. Finish two case studies. Export the package.",
				lastTouched: daysAgo(0),
				notes: "Currently absorbing disproportionate attention relative to the income goal."
			},
			{
				id: "proj-jobs",
				name: "Job search",
				objective: "Convert positioning into interviews and offers.",
				status: "committed",
				progress: 14,
				tasks: [
					{
						id: "t-j1",
						title: "Submit three targeted applications",
						status: "todo"
					},
					{
						id: "t-j2",
						title: "Follow up on backend opportunity",
						status: "todo"
					},
					{
						id: "t-j3",
						title: "Update tracker",
						status: "todo"
					}
				],
				blockers: ["Nothing submitted recently"],
				peopleIds: ["person-backend"],
				resources: ["Tracker"],
				deadline: daysFromNow(1),
				nextAction: "Submit at least one application today. Draft the backend follow-up.",
				lastTouched: daysAgo(4)
			},
			{
				id: "proj-datapilot",
				name: "DataPilot",
				objective: "Workflow intelligence for analytical work — Jupyter, Excel, ML, BI, decks.",
				status: "launched",
				progress: 70,
				tasks: [{
					id: "t-d1",
					title: "Decide pause vs. reposition as WIS platform",
					status: "todo"
				}, {
					id: "t-d2",
					title: "Landing page polish",
					status: "doing"
				}],
				blockers: ["No users. Enthusiasm has shifted."],
				peopleIds: [],
				resources: ["GitHub", "Deployment"],
				nextAction: "Do not polish the landing page. Decide whether WIS lives here or elsewhere.",
				lastTouched: daysAgo(1),
				notes: "Originally intended as the flagship WIS product. Sitting without users. Enthusiasm moved after building it."
			},
			{
				id: "proj-cognivis",
				name: "Cognivis",
				objective: "Ship an MVP of Cognivis with a Flask backend.",
				status: "building",
				progress: 32,
				tasks: [
					{
						id: "t-c1",
						title: "Product definition freeze",
						status: "done"
					},
					{
						id: "t-c2",
						title: "Flask API skeleton",
						status: "doing"
					},
					{
						id: "t-c3",
						title: "Frontend shell",
						status: "todo"
					},
					{
						id: "t-c4",
						title: "AI layer",
						status: "todo"
					}
				],
				blockers: [],
				peopleIds: [],
				resources: ["Flask", "Repository"],
				nextAction: "Finish the API skeleton. Do not expand scope.",
				lastTouched: daysAgo(2)
			},
			{
				id: "proj-clariva",
				name: "Clariva",
				objective: "Move Clariva from integration work to a testable build.",
				status: "building",
				progress: 48,
				tasks: [
					{
						id: "t-cl1",
						title: "Backend",
						status: "done"
					},
					{
						id: "t-cl2",
						title: "Authentication",
						status: "done"
					},
					{
						id: "t-cl3",
						title: "Frontend integration",
						status: "doing"
					},
					{
						id: "t-cl4",
						title: "API error handling",
						status: "blocked"
					}
				],
				blockers: ["API error handling"],
				peopleIds: [],
				resources: ["Repository"],
				nextAction: "Fix error handling, then run integration tests.",
				lastTouched: daysAgo(1)
			},
			{
				id: "proj-client",
				name: "Client work",
				objective: "Keep the paid engagement healthy. Directly supports income.",
				status: "building",
				progress: 60,
				tasks: [{
					id: "t-cw1",
					title: "Follow up today",
					status: "todo"
				}],
				blockers: [],
				peopleIds: ["person-client"],
				resources: [],
				nextAction: "Send the follow-up. Draft is waiting to be prepared.",
				lastTouched: daysAgo(3)
			},
			{
				id: "proj-chief",
				name: "Chief — AI partner",
				objective: "A persistent operating partner: observe, remember, reason, act.",
				status: "building",
				progress: 40,
				tasks: [{
					id: "t-ch1",
					title: "Prove the memory loop",
					status: "doing"
				}, {
					id: "t-ch2",
					title: "World model + knowledge graph",
					status: "doing"
				}],
				blockers: [],
				peopleIds: [],
				resources: ["This workspace"],
				nextAction: "Talk to Chief. Let it extract a decision or a commitment from a real conversation.",
				lastTouched: daysAgo(0),
				notes: "The intelligence layer sitting across the rest of the digital workflow."
			}
		],
		people: [{
			id: "person-backend",
			name: "Backend opportunity contact",
			role: "Hiring / contracting",
			notes: "Follow-up is outstanding."
		}, {
			id: "person-client",
			name: "Active client",
			role: "Client",
			notes: "A follow-up was promised."
		}],
		decisions: [
			{
				id: "dec-flask",
				statement: "Use Flask for the Cognivis backend.",
				why: "Existing familiarity plus project requirements. Speed to MVP over greenfield Node.",
				date: daysAgo(18),
				alternatives: ["Node / Express", "FastAPI"],
				status: "active",
				projectId: "proj-cognivis"
			},
			{
				id: "dec-datapilot-flagship",
				statement: "DataPilot is the flagship WIS product.",
				why: "It unified a fragmented analytics workflow and was the first full expression of WIS.",
				date: daysAgo(90),
				alternatives: ["WIS as a horizontal layer", "Cognivis as flagship"],
				status: "revisit",
				projectId: "proj-datapilot"
			},
			{
				id: "dec-income-first",
				statement: "Getting income is currently more important than polishing DataPilot.",
				why: "Runway. Portfolio + applications + paid work move cash; landing-page polish does not.",
				date: daysAgo(1),
				alternatives: ["Double down on DataPilot GTM", "Pause job search"],
				status: "active"
			}
		],
		commitments: [
			{
				id: "com-follow-client",
				title: "Follow up with the client",
				owner: profile.name,
				created: daysAgo(2),
				due: daysFromNow(0),
				status: "pending",
				relatedProjectId: "proj-client",
				relatedPersonId: "person-client"
			},
			{
				id: "com-backend",
				title: "Follow up on the backend opportunity",
				owner: profile.name,
				created: daysAgo(5),
				due: daysFromNow(0),
				status: "pending",
				relatedProjectId: "proj-jobs",
				relatedPersonId: "person-backend"
			},
			{
				id: "com-apps",
				title: "Submit applications from the backlog",
				owner: profile.name,
				created: daysAgo(6),
				due: daysFromNow(1),
				status: "pending",
				relatedProjectId: "proj-jobs"
			},
			{
				id: "com-case",
				title: "Write two portfolio case studies",
				owner: profile.name,
				created: daysAgo(3),
				due: daysFromNow(3),
				status: "pending",
				relatedProjectId: "proj-portfolio"
			}
		],
		ideas: [
			{
				id: "idea-wis-layer",
				title: "WIS as a horizontal intelligence layer",
				description: "The Workflow Intelligence System may have stronger commercial potential outside DataPilot — as a layer across tools, not a single analytics product.",
				context: "Enthusiasm for DataPilot cooled after building it. The underlying idea did not.",
				relatedProjectIds: ["proj-datapilot", "proj-chief"],
				potentialValue: "Larger market than a single analytics app.",
				status: "exploring",
				created: daysAgo(12)
			},
			{
				id: "idea-chief",
				title: "A persistent AI partner, not a chatbot",
				description: "An intelligence layer between a person and their digital life: memory, reasoning, proactivity, permissioned action.",
				context: "JARVIS as relationship model, not as a character to copy.",
				relatedProjectIds: ["proj-chief"],
				potentialValue: "Category-defining if the world model is real.",
				status: "committed",
				created: daysAgo(20)
			},
			{
				id: "idea-mention",
				title: "Group unfinished work by project automatically",
				description: "Surface clusters of stalled tasks instead of a flat list.",
				relatedProjectIds: ["proj-chief"],
				status: "unvalidated",
				created: daysAgo(4)
			}
		],
		memories: [
			{
				id: uid("mem"),
				kind: "preference",
				content: "Prefers directness over corporate tone. Will accept being challenged.",
				source: "onboarding",
				confidence: "fact",
				created: daysAgo(20),
				tags: ["personality"]
			},
			{
				id: uid("mem"),
				kind: "semantic",
				content: "DataPilot unifies Jupyter, Excel, ML, Power BI, and PowerPoint into one analytical workflow.",
				source: "world",
				confidence: "fact",
				created: daysAgo(90),
				tags: ["datapilot", "wis"]
			},
			{
				id: uid("mem"),
				kind: "episodic",
				content: "Yesterday: income was declared more important than polishing DataPilot.",
				source: "conversation",
				confidence: "fact",
				created: daysAgo(1),
				tags: ["priority"]
			},
			{
				id: uid("mem"),
				kind: "episodic",
				content: "Job application tracker has not been touched in four days.",
				source: "observation",
				confidence: "fact",
				created: daysAgo(0),
				tags: ["jobs"]
			},
			{
				id: uid("mem"),
				kind: "procedural",
				content: "Deploying the portfolio: inspect repo → fix issues → tests → build → verify → ask before deploy.",
				source: "world",
				confidence: "assumption",
				created: daysAgo(8),
				tags: ["portfolio", "deploy"]
			},
			{
				id: uid("mem"),
				kind: "relationship",
				content: "Portfolio work supports professional positioning, which is a hedge for the income goal.",
				source: "world",
				confidence: "inference",
				created: daysAgo(0),
				tags: ["graph"]
			}
		],
		messages: [],
		insights: [],
		drafts: [],
		policy: {
			memoryExtract: "autonomous",
			decisions: "autonomous",
			commitments: "execute",
			ideas: "autonomous",
			projectUpdate: "execute",
			goalUpdate: "ask",
			profileUpdate: "autonomous",
			drafts: "autonomous",
			emailSend: "ask"
		},
		voiceEnabled: false,
		alwaysListening: false,
		ambientModeEnabled: true,
		launchOnStartup: false,
		screenContextEnabled: false,
		localFileAccessEnabled: false,
		createdAt: created
	};
}
/**
* Strip zustand actions/hydration flags off the store, leaving just the
* CompanionWorld data. Shared by localStorage's `partialize` below AND by the
* server-sync hook (use-companion-sync.ts), so "what actually gets persisted"
* can't drift between the two backends.
*/
function toPersistedWorld(s) {
	const { _hasHydrated: _h, presence: _pr, setHasHydrated: _a, setPresence: _sp, completeOnboarding: _b, resetWorld: _c, importWorld: _d, setProfile: _e, setPolicy: _f, setVoiceEnabled: _g, setAlwaysListening: _al, setAmbientSettings: _am, addMessage: _i, ingestReply: _j, dismissInsight: _k, approveInsight: _k2, refreshInsights: _l, upsertProject: _m, upsertGoal: _n, upsertIdea: _o, upsertDecision: _p, upsertCommitment: _q, addMemory: _r, remove: _s, capture: _t, touchProject: _u, setFocus: _v, ...world } = s;
	return world;
}
function toSyncedWorld(s) {
	const { ambientModeEnabled: _ambientModeEnabled, launchOnStartup: _launchOnStartup, screenContextEnabled: _screenContextEnabled, localFileAccessEnabled: _localFileAccessEnabled, ...world } = toPersistedWorld(s);
	return world;
}
function normalizeWorld(seed) {
	const base = blankWorld("Founder");
	const value = seed && typeof seed === "object" ? seed : {};
	const profile = {
		...base.profile,
		...value.profile ?? {}
	};
	const policy = {
		...base.policy,
		...value.policy ?? {}
	};
	return {
		...base,
		...value,
		onboarded: Boolean(value.onboarded ?? true),
		profile,
		policy,
		goals: Array.isArray(value.goals) ? value.goals : [],
		projects: Array.isArray(value.projects) ? value.projects : [],
		people: Array.isArray(value.people) ? value.people : [],
		decisions: Array.isArray(value.decisions) ? value.decisions : [],
		commitments: Array.isArray(value.commitments) ? value.commitments : [],
		ideas: Array.isArray(value.ideas) ? value.ideas : [],
		memories: Array.isArray(value.memories) ? value.memories : [],
		messages: Array.isArray(value.messages) ? value.messages : [],
		insights: Array.isArray(value.insights) ? value.insights : [],
		drafts: Array.isArray(value.drafts) ? value.drafts : [],
		voiceEnabled: Boolean(value.voiceEnabled),
		alwaysListening: Boolean(value.alwaysListening),
		ambientModeEnabled: Boolean(value.ambientModeEnabled ?? true),
		launchOnStartup: Boolean(value.launchOnStartup),
		screenContextEnabled: Boolean(value.screenContextEnabled),
		localFileAccessEnabled: Boolean(value.localFileAccessEnabled),
		createdAt: value.createdAt ?? base.createdAt
	};
}
var empty = normalizeWorld(blankWorld("Founder"));
empty.onboarded = false;
function safeStorage() {
	if (typeof window === "undefined") return void 0;
	return createJSONStorage(() => localStorage);
}
var useCompanion = create()(persist((set, get) => ({
	...empty,
	_hasHydrated: false,
	presence: "idle",
	setHasHydrated: (v) => set({ _hasHydrated: v }),
	setPresence: (p) => set({ presence: p }),
	completeOnboarding: (name, mode) => {
		const world = mode === "spec" ? specWorld(name) : blankWorld(name);
		const derived = deriveInsights(world);
		set({
			...world,
			insights: derived.insights,
			drafts: [...derived.drafts, ...world.drafts].slice(0, 12),
			_hasHydrated: true
		});
	},
	resetWorld: () => {
		const cleared = blankWorld(get().profile.name || "Founder");
		cleared.onboarded = false;
		set({
			...cleared,
			_hasHydrated: true
		});
	},
	importWorld: (world) => set({
		...world,
		onboarded: true,
		_hasHydrated: true
	}),
	setProfile: (patch) => set((s) => ({ profile: {
		...s.profile,
		...patch
	} })),
	setPolicy: (patch) => set((s) => ({ policy: {
		...s.policy,
		...patch
	} })),
	setVoiceEnabled: (v) => set({ voiceEnabled: v }),
	setAlwaysListening: (v) => set({ alwaysListening: v }),
	setAmbientSettings: (patch) => set((s) => ({
		...s,
		...patch
	})),
	addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg].slice(-48) })),
	ingestReply: (userText, reply, mutations, parseFailed) => {
		const s = get();
		const stamp = (/* @__PURE__ */ new Date()).toISOString();
		const userMsg = {
			id: uid("msg"),
			role: "user",
			content: userText,
			created: stamp
		};
		const { world, applied, draft } = applyMutations(s, mutations);
		const assistant = {
			id: uid("msg"),
			role: "assistant",
			content: reply,
			created: (/* @__PURE__ */ new Date()).toISOString(),
			mutations: applied,
			draft
		};
		const derived = deriveInsights({
			...world,
			messages: [
				...s.messages,
				userMsg,
				assistant
			]
		});
		let insights = derived.insights;
		if (parseFailed) insights = [{
			id: uid("ins"),
			title: "A reply didn't parse cleanly",
			body: "Chief's last response wasn't valid structured output — nothing was silently written from it. Worth re-asking if you expected a mutation.",
			severity: "attention",
			created: stamp
		}, ...derived.insights];
		set({
			...world,
			messages: [
				...s.messages,
				userMsg,
				assistant
			].slice(-48),
			insights,
			drafts: [...derived.drafts, ...world.drafts].slice(0, 12)
		});
		return assistant;
	},
	dismissInsight: (id) => set((s) => ({ insights: s.insights.map((i) => i.id === id ? {
		...i,
		dismissed: true
	} : i) })),
	approveInsight: (id) => set((s) => {
		const insight = s.insights.find((i) => i.id === id);
		if (!insight || !insight.pendingKind) return {};
		const { world } = applyPendingInsight(s, insight);
		return { ...world };
	}),
	refreshInsights: () => set((s) => {
		const derived = deriveInsights(s);
		return {
			insights: derived.insights,
			drafts: [...derived.drafts, ...s.drafts].slice(0, 12)
		};
	}),
	upsertProject: (project) => set((s) => {
		const idx = s.projects.findIndex((p) => p.id === project.id);
		const projects = [...s.projects];
		if (idx >= 0) projects[idx] = project;
		else projects.unshift(project);
		return { projects };
	}),
	upsertGoal: (goal) => set((s) => {
		const idx = s.goals.findIndex((p) => p.id === goal.id);
		const goals = [...s.goals];
		if (idx >= 0) goals[idx] = goal;
		else goals.unshift(goal);
		return { goals };
	}),
	upsertIdea: (idea) => set((s) => {
		const idx = s.ideas.findIndex((p) => p.id === idea.id);
		const ideas = [...s.ideas];
		if (idx >= 0) ideas[idx] = idea;
		else ideas.unshift(idea);
		return { ideas };
	}),
	upsertDecision: (decision) => set((s) => {
		const idx = s.decisions.findIndex((p) => p.id === decision.id);
		const decisions = [...s.decisions];
		if (idx >= 0) decisions[idx] = decision;
		else decisions.unshift(decision);
		return { decisions };
	}),
	upsertCommitment: (commitment) => set((s) => {
		const idx = s.commitments.findIndex((p) => p.id === commitment.id);
		const commitments = [...s.commitments];
		if (idx >= 0) commitments[idx] = commitment;
		else commitments.unshift(commitment);
		return { commitments };
	}),
	addMemory: (memory) => set((s) => ({ memories: [...s.memories, {
		...memory,
		id: uid("mem"),
		created: (/* @__PURE__ */ new Date()).toISOString()
	}].slice(-80) })),
	remove: (bucket, id) => set((s) => ({ [bucket]: s[bucket].filter((x) => x.id !== id) })),
	capture: (kind, payload) => {
		const stamp = (/* @__PURE__ */ new Date()).toISOString();
		const s = get();
		if (kind === "idea") set({ ideas: [{
			id: uid("idea"),
			title: payload.title || "Untitled idea",
			description: payload.body || payload.title || "",
			context: payload.context,
			relatedProjectIds: [],
			status: "unvalidated",
			created: stamp
		}, ...s.ideas] });
		else if (kind === "commitment") set({ commitments: [{
			id: uid("com"),
			title: payload.title || "Untitled commitment",
			owner: s.profile.name,
			created: stamp,
			due: payload.due || void 0,
			status: "pending"
		}, ...s.commitments] });
		else if (kind === "decision") set({ decisions: [{
			id: uid("dec"),
			statement: payload.title || "Decision",
			why: payload.body || "Recorded by you.",
			date: stamp,
			alternatives: payload.alternatives ? payload.alternatives.split(",").map((x) => x.trim()).filter(Boolean) : [],
			status: "active"
		}, ...s.decisions] });
		else get().addMemory({
			kind: "episodic",
			content: payload.body || payload.title || "",
			source: "capture",
			confidence: "fact",
			tags: ["capture"]
		});
		get().refreshInsights();
	},
	touchProject: (id) => set((s) => ({ projects: s.projects.map((p) => p.id === id ? {
		...p,
		lastTouched: (/* @__PURE__ */ new Date()).toISOString()
	} : p) })),
	setFocus: (focus) => set((s) => ({ profile: {
		...s.profile,
		currentFocus: focus
	} }))
}), {
	name: "chief-world-v1",
	storage: safeStorage(),
	skipHydration: true,
	partialize: toPersistedWorld,
	merge: (persisted, current) => ({
		...current,
		...normalizeWorld({
			...current,
			...persisted ?? {}
		})
	}),
	onRehydrateStorage: () => (state) => {
		if (!state) return;
		const normalized = normalizeWorld(state);
		Object.assign(state, normalized);
		state.setHasHydrated(true);
	}
}));
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/createSsrRpc-B2Izd0c7.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/electron-bridge-B8LCZFzW.js
/** True when running inside the Electron shell, false in any normal browser tab. */
function isElectronRuntime() {
	return typeof window !== "undefined" && Boolean(window.chief);
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/speech-input-CK8wmm5e.js
var talkToChief = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("e7d020e528dbb588143597c06d61d45dc4477a50f73c1ab9db01adfaa1f42179"));
/**
* Speaks text via the browser's built-in speech synthesis. No API key, no
* network call, no rate limits — everything runs client-side. Returns a
* Promise that resolves when speech actually finishes, so callers can await
* it to know when Chief is done talking.
*/
function playVoice(text) {
	return new Promise((resolve) => {
		const synth = window.speechSynthesis;
		if (!synth) {
			toast("Voice failed: this browser doesn't support speech synthesis.");
			resolve();
			return;
		}
		synth.cancel();
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = "en-US";
		utterance.rate = 1;
		utterance.pitch = 1;
		const preferred = synth.getVoices().find((v) => v.lang.startsWith("en") && /Google|Natural|Premium|Enhanced/i.test(v.name));
		if (preferred) utterance.voice = preferred;
		utterance.onend = () => resolve();
		utterance.onerror = (e) => {
			toast(`Voice failed: ${e.error || "speech synthesis error"}.`);
			resolve();
		};
		synth.speak(utterance);
	});
}
async function streamTextContent(fullText, onChunk, options = {}) {
	const intervalMs = Math.max(0, options.intervalMs ?? 18);
	if (!fullText) {
		onChunk("");
		return "";
	}
	for (let index = 1; index <= fullText.length; index += 1) {
		onChunk(fullText.slice(0, index));
		if (intervalMs > 0 && index < fullText.length) await new Promise((resolve) => setTimeout(resolve, intervalMs));
	}
	return fullText;
}
var AFFIRMATIONS = /* @__PURE__ */ new Set([
	"yes",
	"yep",
	"yeah",
	"yup",
	"do it",
	"go ahead",
	"approved",
	"confirm",
	"confirmed",
	"make it so",
	"go for it",
	"sure, do it",
	"yes, do it"
]);
function isAffirmation(raw) {
	const t = raw.trim().toLowerCase().replace(/[.!]+$/, "");
	return AFFIRMATIONS.has(t);
}
/**
* The full "say something to Chief" pipeline, independent of any UI: resolve
* pending approvals if the message is a bare affirmation, build the current
* world brief, call the reasoning layer, write the result into the world
* model, and — if requested — speak the reply. Both the chat page and the
* wake-word listener call this so the behavior can't drift between them.
*/
async function askChief(message, opts = {}) {
	const trimmed = message.trim();
	if (!trimmed) return {
		ok: false,
		error: "Nothing to ask."
	};
	const displayMessage = opts.displayMessage ?? trimmed;
	const world = useCompanion.getState();
	if (opts.imageDataUrl && !world.screenContextEnabled) return {
		ok: false,
		error: "Screen context is disabled in Ambient OS settings."
	};
	if (opts.contextText && !world.localFileAccessEnabled) return {
		ok: false,
		error: "Local file access is disabled in Ambient OS settings."
	};
	const idleState = () => useCompanion.getState().alwaysListening ? "listening" : "idle";
	const pending = Array.isArray(world.insights) ? world.insights.filter((i) => i.pendingKind && i.pendingPayload !== void 0 && !i.dismissed) : [];
	if (pending.length && isAffirmation(trimmed)) for (const insight of pending) useCompanion.getState().approveInsight(insight.id);
	useCompanion.getState().setPresence("thinking");
	const fresh = useCompanion.getState();
	const history = fresh.messages.map((m) => ({
		role: m.role,
		content: m.content
	}));
	const brief = buildWorldBrief(fresh);
	try {
		const res = await talkToChief({ data: {
			worldBrief: brief,
			history,
			message: trimmed,
			contextText: opts.contextText,
			imageDataUrl: opts.imageDataUrl
		} });
		if (!res.ok) {
			useCompanion.getState().ingestReply(displayMessage, "I couldn't reach the reasoning layer. Your world model is still here — try again in a moment.");
			useCompanion.getState().setPresence(idleState());
			return {
				ok: false,
				error: res.error
			};
		}
		const finalReply = res.data.reply;
		if (opts.onPartial) await streamTextContent(finalReply, opts.onPartial, {
			chunkSize: 2,
			intervalMs: 18
		});
		if (opts.persist !== false) useCompanion.getState().ingestReply(displayMessage, finalReply, res.data.mutations, res.data.parseFailed);
		const spoken = res.data.spoken || finalReply;
		if (opts.speak) {
			useCompanion.getState().setPresence("speaking");
			await playVoice(spoken);
		}
		useCompanion.getState().setPresence(idleState());
		return {
			ok: true,
			reply: finalReply,
			spoken,
			mutations: res.data.mutations,
			parseFailed: res.data.parseFailed
		};
	} catch (e) {
		useCompanion.getState().setPresence(idleState());
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Something went wrong."
		};
	}
}
/**
* Speech-to-text for the Electron shell (see src/lib/voice/speech-input.ts
* for why: Electron's bundled Chromium has no Google-authenticated speech
* backend, so the native SpeechRecognition API fails there outright).
* Reuses the same GROQ_API_KEY chat.ts and tts.ts already authenticate
* with — no separate provider/signup needed.
*/
var transcribeAudio = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("a9ea6aa6844e8ad41c163c119ff6b3f7868f3fb568dd63af378eaebdd00561ae"));
/**
* One shared "listen continuously, hand back finalized utterances"
* interface with two interchangeable backends, chosen once per session:
*
* - Electron (window.chief present): the OS-bundled Chromium there has no
*   Google-authenticated speech backend, so the native SpeechRecognition API
*   fails outright with a "network" error, regardless of actual internet
*   connectivity — a locked door, not a bug. Falls back to recording raw
*   audio (getUserMedia + MediaRecorder) and transcribing it server-side via
*   Groq's hosted Whisper (see src/lib/ai/transcribe.ts).
* - Everywhere else: the browser's built-in SpeechRecognition — free,
*   near-instant, no server round-trip, no reason to replace it there.
*
* Callers (wake-word-listener.tsx, companion-page.tsx's conversation mode)
* don't need to know or care which backend answered — same onTranscript
* callback either way. Returns null only when NEITHER backend is usable
* (native API missing AND — in principle — Whisper is always assumed
* available in Electron, since it only needs a mic, not a specific browser
* API), so callers should treat null as "voice input isn't available here."
*/
function createSpeechInput(opts) {
	return isElectronRuntime() ? createWhisperSpeechInput(opts) : createBrowserSpeechInput(opts);
}
function getNativeRecognitionCtor() {
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
function createBrowserSpeechInput(opts) {
	const Ctor = getNativeRecognitionCtor();
	if (!Ctor) return null;
	const RecognitionCtor = Ctor;
	let recognition = null;
	let intentionallyStopped = false;
	function attach() {
		const rec = new RecognitionCtor();
		rec.lang = "en-US";
		rec.continuous = true;
		rec.interimResults = false;
		rec.onresult = (event) => {
			const transcript = event.results[event.results.length - 1]?.[0]?.transcript?.trim();
			if (transcript) opts.onTranscript(transcript);
		};
		rec.onend = () => {
			if (!intentionallyStopped) try {
				rec.start();
			} catch {}
		};
		rec.onerror = (event) => {
			if (event.error !== "no-speech" && event.error !== "aborted") opts.onError?.(event.error || "speech error");
		};
		recognition = rec;
		return rec;
	}
	return {
		start() {
			intentionallyStopped = false;
			try {
				(recognition ?? attach()).start();
			} catch {
				opts.onError?.("Microphone permission is required.");
			}
		},
		stop() {
			intentionallyStopped = true;
			recognition?.stop();
			recognition = null;
		}
	};
}
var SILENCE_MS = 1400;
var MIN_SPEECH_MS = 450;
var MAX_CHUNK_MS = 2e4;
var VOLUME_THRESHOLD = .02;
function pickSupportedMimeType() {
	for (const type of [
		"audio/webm;codecs=opus",
		"audio/webm",
		"audio/mp4"
	]) if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) return type;
	return "";
}
function createWhisperSpeechInput(opts) {
	let stream = null;
	let audioCtx = null;
	let analyser = null;
	let recorder = null;
	let chunks = [];
	let vadTimer = null;
	let speechStartedAt = 0;
	let silenceStartedAt = 0;
	let chunkStartedAt = 0;
	let running = false;
	function startChunk() {
		if (!stream) return;
		const mimeType = pickSupportedMimeType();
		const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
		chunks = [];
		chunkStartedAt = Date.now();
		speechStartedAt = 0;
		silenceStartedAt = Date.now();
		rec.ondataavailable = (e) => {
			if (e.data.size > 0) chunks.push(e.data);
		};
		rec.onstop = () => {
			const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
			const hadSpeech = speechStartedAt > 0;
			chunks = [];
			if (running) startChunk();
			if (hadSpeech && blob.size > 0) sendForTranscription(blob);
		};
		rec.start();
		recorder = rec;
	}
	async function sendForTranscription(blob) {
		try {
			const bytes = new Uint8Array(await blob.arrayBuffer());
			let binary = "";
			for (const byte of bytes) binary += String.fromCharCode(byte);
			const res = await transcribeAudio({ data: {
				audioBase64: btoa(binary),
				mimeType: blob.type
			} });
			if (res.ok && res.text) opts.onTranscript(res.text);
			else if (!res.ok && res.error !== "Heard nothing." && res.error !== "Clip too short.") opts.onError?.(res.error);
		} catch (e) {
			opts.onError?.(e instanceof Error ? e.message : "Transcription failed.");
		}
	}
	function checkVoiceActivity() {
		if (!analyser) return;
		const data = new Uint8Array(analyser.fftSize);
		analyser.getByteTimeDomainData(data);
		let sumSquares = 0;
		for (const sample of data) {
			const normalized = (sample - 128) / 128;
			sumSquares += normalized * normalized;
		}
		const rms = Math.sqrt(sumSquares / data.length);
		const now = Date.now();
		if (rms > VOLUME_THRESHOLD) {
			if (speechStartedAt === 0) speechStartedAt = now;
			silenceStartedAt = now;
		}
		const hasEnoughSpeech = speechStartedAt > 0 && now - speechStartedAt > MIN_SPEECH_MS;
		const longEnoughSilence = now - silenceStartedAt > SILENCE_MS;
		const chunkRunningTooLong = speechStartedAt > 0 && now - chunkStartedAt > MAX_CHUNK_MS;
		if (hasEnoughSpeech && longEnoughSilence || chunkRunningTooLong) {
			if (recorder && recorder.state !== "inactive") recorder.stop();
		}
	}
	return {
		start() {
			if (running) return;
			running = true;
			(async () => {
				try {
					stream = await navigator.mediaDevices.getUserMedia({ audio: true });
				} catch {
					opts.onError?.("Microphone permission is required.");
					running = false;
					return;
				}
				if (!running) {
					stream.getTracks().forEach((t) => t.stop());
					return;
				}
				audioCtx = new AudioContext();
				const source = audioCtx.createMediaStreamSource(stream);
				analyser = audioCtx.createAnalyser();
				analyser.fftSize = 1024;
				source.connect(analyser);
				vadTimer = setInterval(checkVoiceActivity, 100);
				startChunk();
			})();
		},
		stop() {
			running = false;
			if (vadTimer) clearInterval(vadTimer);
			vadTimer = null;
			if (recorder && recorder.state !== "inactive") {
				recorder.onstop = null;
				recorder.stop();
			}
			recorder = null;
			stream?.getTracks().forEach((t) => t.stop());
			stream = null;
			audioCtx?.close();
			audioCtx = null;
			analyser = null;
		}
	};
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/use-current-user-X89NvhzM.js
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;
	return {
		user: user ? {
			id: user.id,
			displayName: user.name ?? null,
			primaryEmail: user.email ?? null,
			profileImageUrl: user.image ?? null,
			isDevFallback: false
		} : null,
		isPending
	};
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-Bfx0FRCV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: error.message || "An unexpected error occurred. Try reloading the page."
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	if (typeof window === "undefined") return () => {};
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	const parentOrigin = resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		if (envelope.data.type === "hello") {
			if (!HelloSchema.safeParse(event.data).success) return;
			announce();
			return;
		}
		if (envelope.data.type === "navigate") {
			const parsed = NavigateSchema.safeParse(event.data);
			if (!parsed.success) return;
			navigate(parsed.data.path);
			queueMicrotask(reportLocation);
			return;
		}
		if (envelope.data.type === "history") {
			const parsed = HistorySchema.safeParse(event.data);
			if (!parsed.success) return;
			if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
			window.history.go(parsed.data.delta);
		}
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,color,box-shadow,transform,opacity] duration-[var(--motion-quick)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-bg),0_0_0_4px_var(--color-ring)] disabled:pointer-events-none disabled:opacity-40 active:not-disabled:scale-[0.96] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-fg hover:opacity-90",
			outline: "bg-transparent text-fg shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)] hover:bg-surface-2",
			ghost: "bg-transparent text-muted hover:text-fg hover:bg-surface-2",
			subtle: "bg-surface-2 text-fg hover:bg-surface"
		},
		size: {
			default: "h-11 rounded-[var(--radius-md)] px-4 text-sm",
			sm: "h-9 rounded-[var(--radius-sm)] px-3 text-sm",
			lg: "h-12 rounded-[var(--radius-lg)] px-5 text-[0.9375rem]",
			icon: "size-11 rounded-[var(--radius-md)]",
			"icon-sm": "size-9 rounded-[var(--radius-sm)]"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, type = "button", ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
	ref,
	type,
	className: cn(buttonVariants({
		variant,
		size
	}), className),
	...props
}));
Button.displayName = "Button";
var Input = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
	ref,
	className: cn("flex h-11 w-full rounded-[var(--radius-md)] bg-surface-2 px-3 text-sm text-fg shadow-[var(--shadow-border)] placeholder:text-subtle", "transition-[box-shadow] duration-[var(--motion-quick)]", "focus-visible:outline-none focus-visible:shadow-[0_0_0_1px_var(--color-border-strong),0_0_0_4px_color-mix(in_oklab,var(--color-primary)_22%,transparent)]", "disabled:opacity-40", className),
	...props
}));
Input.displayName = "Input";
var labels = {
	idle: "Idle",
	listening: "Listening",
	thinking: "Thinking",
	speaking: "Speaking"
};
function PresenceOrb({ state = "idle", size = "md", className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("orb", size === "sm" && "size-12", size === "lg" && "size-16", className),
		"data-state": state,
		"aria-label": `Chief is ${labels[state]}`,
		role: "img",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "orb-art",
				src: "/chief-orb.jpg",
				alt: "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "orb-ring" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "orb-wave" })
		]
	});
}
function lifecycleTone(status) {
	if (status === "building" || status === "growing" || status === "launched") return "ok";
	if (status === "paused" || status === "validating") return "warn";
	if (status === "abandoned") return "danger";
	if (status === "committed") return "solid";
	return "default";
}
function severityTone(s) {
	if (s === "urgent") return "danger";
	if (s === "attention") return "warn";
	return "default";
}
function commitmentTone(s) {
	if (s === "done") return "ok";
	if (s === "dropped") return "default";
	return "warn";
}
var LOOP = [
	"Observe",
	"Understand",
	"Remember",
	"Decide",
	"Propose",
	"Execute",
	"Learn"
];
function Onboarding() {
	const complete = useCompanion((s) => s.completeOnboarding);
	const [step, setStep] = (0, import_react.useState)(0);
	const [name, setName] = (0, import_react.useState)("");
	if (step === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bg px-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grain pointer-events-none absolute inset-0 opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex w-full max-w-lg flex-col items-center text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
					size: "lg",
					className: "rise mb-8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rise text-xs tracking-[0.28em] text-muted uppercase",
					style: { animationDelay: "80ms" },
					children: "Operating partner"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "rise mt-4 font-display text-5xl leading-none text-fg sm:text-6xl",
					style: { animationDelay: "140ms" },
					children: "Chief"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rise mt-5 max-w-md text-base leading-relaxed text-muted",
					style: { animationDelay: "220ms" },
					children: "Not a chatbot. A persistent partner that observes, remembers, reasons, and — when you allow it — acts."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "rise mt-10 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[0.7rem] tracking-[0.18em] text-subtle uppercase",
					style: { animationDelay: "320ms" },
					children: LOOP.map((stage, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-4",
						children: [i > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden text-border-strong sm:inline",
							children: "/"
						}), stage]
					}, stage))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "rise mt-12 min-w-44",
					onClick: () => setStep(1),
					style: { animationDelay: "420ms" },
					children: ["Continue", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
				})
			]
		})]
	});
	if (step === 1) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-dvh flex-col items-center justify-center bg-bg px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "Identity"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-display text-4xl leading-tight text-fg",
					children: "What should I call you?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-relaxed text-muted",
					children: "I’ll use this across briefings, commitments, and the world model."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-8 space-y-6",
					onSubmit: (e) => {
						e.preventDefault();
						if (name.trim()) setStep(2);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						autoFocus: true,
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "Your name",
						"aria-label": "Your name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						disabled: !name.trim(),
						className: "w-full",
						children: ["Next", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-dvh flex-col items-center justify-center bg-bg px-6 py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "World model"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-display text-4xl leading-tight text-fg",
					children: "How should we begin?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm leading-relaxed text-muted",
					children: "A living workspace is already modeled — projects, decisions, commitments, the income-versus-polish tension. Or start empty and I’ll learn from you."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
						title: "Enter the living workspace",
						body: "Load the spec world: DataPilot, Cognivis, Clariva, portfolio, job search, and the WIS thesis.",
						onClick: () => complete(name, "spec"),
						featured: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
						title: "Start from zero",
						body: "Blank memory. You tell me who you are and what you’re building.",
						onClick: () => complete(name, "blank")
					})]
				})
			]
		})
	});
}
function Choice({ title, body, onClick, featured }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: cn("rounded-[var(--radius-xl)] p-5 text-left shadow-[var(--shadow-border)] transition-[box-shadow,background-color] duration-[var(--motion-quick)] hover:shadow-[var(--shadow-border-hover)]", featured ? "bg-surface-2" : "bg-surface"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-medium text-fg",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm leading-relaxed text-muted",
			children: body
		})]
	});
}
var Dialog = Dialog$1;
var DialogTrigger = DialogTrigger$1;
function DialogContent({ className, children, title }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-bg/70" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
		className: cn("fixed top-1/2 left-1/2 z-50 w-[min(32rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]", "focus:outline-none", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-display text-xl leading-tight text-fg",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
				})
			})]
		}), children]
	})] });
}
var Textarea = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
	ref,
	className: cn("flex min-h-24 w-full rounded-[var(--radius-lg)] bg-surface-2 px-3 py-2.5 text-sm text-fg shadow-[var(--shadow-border)] placeholder:text-subtle", "transition-[box-shadow] duration-[var(--motion-quick)]", "focus-visible:outline-none focus-visible:shadow-[0_0_0_1px_var(--color-border-strong),0_0_0_4px_color-mix(in_oklab,var(--color-primary)_22%,transparent)]", "disabled:opacity-40", className),
	...props
}));
Textarea.displayName = "Textarea";
var kinds = [
	{
		id: "idea",
		label: "Idea"
	},
	{
		id: "commitment",
		label: "Commitment"
	},
	{
		id: "decision",
		label: "Decision"
	},
	{
		id: "memory",
		label: "Note"
	}
];
function CaptureDialog({ triggerClassName, compact }) {
	const capture = useCompanion((s) => s.capture);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [kind, setKind] = (0, import_react.useState)("idea");
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	function submit() {
		if (!title.trim() && !body.trim()) return;
		capture(kind, {
			title: title.trim(),
			body: body.trim()
		});
		toast(`Captured ${kind}`);
		setTitle("");
		setBody("");
		setOpen(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: compact ? "ghost" : "outline",
				size: compact ? "icon-sm" : "sm",
				className: triggerClassName,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}),
					!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Capture" }),
					compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Capture"
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			title: "Capture",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: kinds.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: kind === k.id ? "default" : "outline",
					onClick: () => setKind(k.id),
					children: k.label
				}, k.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: kind === "decision" ? "We will…" : "Title"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: body,
						onChange: (e) => setBody(e.target.value),
						placeholder: kind === "decision" ? "Why" : "Context",
						rows: 4
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full",
						onClick: submit,
						disabled: !title.trim() && !body.trim(),
						children: "Save to world model"
					})
				]
			})]
		})]
	});
}
function extractRequest(transcript) {
	const match = transcript.toLowerCase().replace(/[.,!?]/g, " ").replace(/\b(chief|cheif|chef)\b/g, "chief").replace(/\s+/g, " ").trim().match(/\bhey\s+chief\b\s*(.*)$/i);
	return match ? match[1].trim() : null;
}
function WakeWordListener() {
	const enabled = useCompanion((s) => s.alwaysListening);
	const handleRef = (0, import_react.useRef)(null);
	const followUpTimerRef = (0, import_react.useRef)(null);
	const followUpRef = (0, import_react.useRef)(false);
	const busyRef = (0, import_react.useRef)(false);
	const warnedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!enabled) {
			handleRef.current?.stop();
			handleRef.current = null;
			followUpRef.current = false;
			if (followUpTimerRef.current) clearTimeout(followUpTimerRef.current);
			if (useCompanion.getState().presence === "listening") useCompanion.getState().setPresence("idle");
			return;
		}
		const handle = createSpeechInput({
			onTranscript: (transcript) => {
				if (busyRef.current) return;
				const request = followUpRef.current ? transcript : extractRequest(transcript);
				if (request === null) return;
				followUpRef.current = false;
				if (followUpTimerRef.current) clearTimeout(followUpTimerRef.current);
				busyRef.current = true;
				askChief(request || transcript, { speak: true }).finally(() => {
					busyRef.current = false;
				});
			},
			onError: (message) => toast(`Hey Chief listening stopped: ${message}.`)
		});
		if (!handle) {
			if (!warnedRef.current) {
				toast("Hey Chief listening needs Chrome or another browser with speech recognition.");
				warnedRef.current = true;
			}
			return;
		}
		handleRef.current = handle;
		handle.start();
		useCompanion.getState().setPresence("listening");
		return () => {
			handle.stop();
			handleRef.current = null;
			if (followUpTimerRef.current) clearTimeout(followUpTimerRef.current);
		};
	}, [enabled]);
	return null;
}
/**
* Server-side persistence for the companion world model — the durable
* counterpart to the client's localStorage-persisted Zustand store
* (src/lib/companion/store.ts).
*
* Per-user data: each row is scoped to the verified session user. The original
* singleton row and its unowned integrations are atomically claimed by the
* first account that loads it.
* Traffics a JSON STRING across the createServerFn
* boundary rather than a typed CompanionWorld object — TanStack Start's
* serializability checker can't prove CompanionWorld's intentionally-`unknown`
* field (Insight.pendingPayload) is serializable, even though the actual JSON
* round-trip through Postgres JSONB is fine. The client's normalizeWorld()
* already treats any incoming world as untrusted/partial and validates its
* shape regardless of this boundary's static type.
*/
/** The saved world as a JSON string, or null if nothing's been saved yet. */
var loadCompanionWorld = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("4eb1ca8b90f097fc055dcd621ca7f05bdc16de17733040507f797e5ecfc7ca94"));
var saveCompanionWorld = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("c5365fe2066c8c57fc2b2c685950eb2cf86f80c435f904bcad5c1713bf71c141"));
var SAVE_DEBOUNCE_MS = 1500;
function errorMessage(error) {
	return error instanceof Error ? error.message : "The workspace could not sync.";
}
/**
* Loads only the signed-in user's server copy before rendering workspace data.
* Changes are saved back after a short debounce; simultaneous edits on two
* devices still use last-save-wins.
*/
function useCompanionSync(userId) {
	const [sync, setSync] = (0, import_react.useState)({
		userId: null,
		status: "idle"
	});
	const [retryCount, setRetryCount] = (0, import_react.useState)(0);
	const loadedRef = (0, import_react.useRef)(false);
	const saveTimerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		loadedRef.current = false;
		if (!userId) {
			setSync({
				userId: null,
				status: "idle"
			});
			return;
		}
		let active = true;
		setSync({
			userId,
			status: "loading"
		});
		loadCompanionWorld().then((res) => {
			if (!active) return;
			const state = useCompanion.getState();
			if (res.worldJson) {
				const parsed = JSON.parse(res.worldJson);
				const localSettings = {
					ambientModeEnabled: state.ambientModeEnabled,
					launchOnStartup: state.launchOnStartup,
					screenContextEnabled: state.screenContextEnabled,
					localFileAccessEnabled: state.localFileAccessEnabled
				};
				state.importWorld({
					...parsed,
					...localSettings
				});
			} else {
				const emptyWorld = blankWorld("Founder");
				emptyWorld.onboarded = false;
				useCompanion.setState({
					...emptyWorld,
					_hasHydrated: true
				});
			}
			loadedRef.current = true;
			setSync({
				userId,
				status: "ready"
			});
		}).catch((error) => {
			if (active) setSync({
				userId,
				status: "error",
				error: errorMessage(error)
			});
		});
		const unsubscribe = useCompanion.subscribe(() => {
			if (!loadedRef.current) return;
			if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
			saveTimerRef.current = setTimeout(() => {
				const world = toSyncedWorld(useCompanion.getState());
				saveCompanionWorld({ data: {
					worldJson: JSON.stringify(world),
					expectedUserId: userId
				} }).then((result) => {
					if (!active) return;
					setSync((current) => current.userId === userId ? result.ok ? {
						userId,
						status: "ready"
					} : {
						userId,
						status: "ready",
						error: result.error
					} : current);
				}).catch((error) => {
					if (active) setSync({
						userId,
						status: "ready",
						error: errorMessage(error)
					});
				});
			}, SAVE_DEBOUNCE_MS);
		});
		return () => {
			active = false;
			loadedRef.current = false;
			unsubscribe();
			if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
		};
	}, [userId, retryCount]);
	const retry = (0, import_react.useCallback)(() => setRetryCount((count) => count + 1), []);
	const retrySave = (0, import_react.useCallback)(() => {
		if (!userId || sync.userId !== userId || sync.status !== "ready") return;
		const world = toSyncedWorld(useCompanion.getState());
		saveCompanionWorld({ data: {
			worldJson: JSON.stringify(world),
			expectedUserId: userId
		} }).then((result) => {
			if (result.ok) setSync({
				userId,
				status: "ready"
			});
			else setSync({
				userId,
				status: "ready",
				error: result.error
			});
		}).catch((error) => {
			setSync({
				userId,
				status: "ready",
				error: errorMessage(error)
			});
		});
	}, [
		sync.status,
		sync.userId,
		userId
	]);
	return {
		ready: Boolean(userId && sync.userId === userId && sync.status === "ready"),
		error: sync.userId === userId ? sync.error : void 0,
		loadFailed: sync.userId === userId && sync.status === "error",
		retry,
		retrySave
	};
}
/**
* Auth state components — plain wrappers around `useCurrentUserState()`.
*
* With auth on, visitors are signed out until they authenticate — in the sandbox
* live preview too, which does real sign-in. The shared dev user appears only
* when auth is disabled (`VITE_AUTH_ENABLED=false`, the shipped default).
* While the session is still resolving, gates that care about signed-out state
* render nothing so there's no signed-out flash on hard reload.
*/
/** Where `RedirectToSignIn` sends signed-out visitors. Create this route. */
var SIGN_IN_PATH = "/login";
/**
* Client-side redirect to the sign-in route (TanStack `<Navigate>` — NOT a full
* `window.location` reload). A hard navigation re-bootstraps the SPA and re-runs
* session loading, which feels like a second "Loading…" on /login.
*
* Guard routes by waiting out `isPending` first (see `use-current-user`), then
* render this.
*/
function RedirectToSignIn({ to = SIGN_IN_PATH }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to });
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of).
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var NAV = [
	{
		to: "/",
		label: "Command",
		icon: LayoutGrid
	},
	{
		to: "/companion",
		label: "Talk",
		icon: MessageSquare
	},
	{
		to: "/world",
		label: "World",
		icon: Waypoints
	},
	{
		to: "/work",
		label: "Work",
		icon: Compass
	},
	{
		to: "/memory",
		label: "Memory",
		icon: Brain
	}
];
function AppShell({ children }) {
	if (useRouterState({ select: (s) => s.location.pathname }) === "/demo") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthenticatedAppShell, { children });
}
function AuthenticatedAppShell({ children }) {
	const [ready, setReady] = (0, import_react.useState)(false);
	const hydrated = useCompanion((s) => s._hasHydrated);
	const onboarded = useCompanion((s) => s.onboarded);
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const { user, isPending: authPending } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		useCompanion.persist.rehydrate();
		setReady(true);
	}, []);
	const sync = useCompanionSync(authPending ? null : user?.id ?? null);
	if (pathname === "/orb") {
		if (authPending || !user) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	}
	if (pathname === "/login") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	if (authPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-dvh items-center justify-center bg-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { state: "thinking" })
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!ready || !hydrated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-dvh items-center justify-center bg-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { state: "thinking" })
	});
	if (!sync.ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { state: sync.loadFailed ? "idle" : "thinking" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm text-muted",
				children: sync.loadFailed ? `Chief couldn't load this account's workspace. ${sync.error ?? ""}` : "Loading your private workspace…"
			}),
			sync.loadFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: sync.retry,
				children: "Try again"
			})
		]
	});
	if (!onboarded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Onboarding, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WakeWordListener, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex min-h-dvh max-w-[1400px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-border px-3 py-5 md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-3 px-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-display text-lg leading-none",
								children: "Chief"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
								children: "Partner"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "mt-8 flex flex-1 flex-col gap-1",
							children: NAV.map((item) => {
								const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: item.to,
									className: cn("flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm transition-colors duration-[var(--motion-quick)]", active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4" }), item.label]
								}, item.to);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "border-t border-border px-2 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "px-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaptureDialog, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/settings",
									className: cn("flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm text-muted hover:bg-surface hover:text-fg", pathname === "/settings" && "bg-surface-2 text-fg"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" }), "Settings"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-1 flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg",
								children: "Chief"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CaptureDialog, { compact: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/settings",
								className: "inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-muted",
								"aria-label": "Settings",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" })
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						className: "flex-1 px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8",
						children
					})]
				})]
			}),
			sync.error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-danger/30 bg-bg p-3 text-sm shadow-lg md:bottom-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted",
					children: ["Sync issue: ", sync.error]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: sync.retrySave,
					children: "Retry"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-5",
					children: NAV.map((item) => {
						const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							className: cn("flex h-16 flex-col items-center justify-center gap-1 text-[0.65rem] tracking-wide", active ? "text-fg" : "text-subtle"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4" }), item.label]
						}, item.to);
					})
				})
			})
		]
	});
}
var THEME_STORAGE_KEY = "chief-theme";
function resolveThemePreference(value) {
	if (value === "light" || value === "dark") return value;
	return "dark";
}
function applyThemePreference(value) {
	const resolved = resolveThemePreference(value);
	if (typeof document !== "undefined") document.documentElement.setAttribute("data-theme", resolved);
	return resolved;
}
function readStoredThemePreference() {
	if (typeof window === "undefined") return "dark";
	return resolveThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
}
function persistThemePreference(value) {
	const resolved = applyThemePreference(value);
	if (typeof window !== "undefined") window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
	return resolved;
}
var styles_default = "/assets/styles-CM7VjSra.css";
var APP_NAME = "CHIEF";
var initialTheme = readStoredThemePreference();
if (typeof document !== "undefined") applyThemePreference(initialTheme);
var Route$11 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#09090b"
			},
			{
				name: "description",
				content: "Chief is a persistent AI operating partner — memory, reasoning, and permissioned action."
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Instrument+Serif:ital@0;1&display=swap"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "bg-bg text-fg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
					theme: initialTheme,
					position: "bottom-right",
					toastOptions: { style: {
						background: initialTheme === "light" ? "#ffffff" : "#121214",
						color: initialTheme === "light" ? "#17171a" : "#f4f4f5",
						border: initialTheme === "light" ? "1px solid rgba(23,23,26,0.1)" : "1px solid rgba(244,244,245,0.12)"
					} }
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	})
});
var $$splitComponentImporter$9 = () => import("./routes-BQE9diEf.mjs").then((n) => n.t);
var Route$10 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./companion-BlWgIBF9.mjs").then((n) => n.t);
var Route$9 = createFileRoute("/companion")({
	validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./demo-MNIL1-jD.mjs").then((n) => n.t);
var Route$8 = createFileRoute("/demo")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./login-VdNa0DM6.mjs").then((n) => n.t);
var Route$7 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./memory-BC1Sbk_y.mjs");
var Route$6 = createFileRoute("/memory")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./orb-OhteXHj1.mjs");
var Route$5 = createFileRoute("/orb")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./settings-DWX1V6Kl.mjs").then((n) => n.t);
var Route$4 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./work-D1kF7xVT.mjs");
var Route$3 = createFileRoute("/work")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./world-CGm84ucK.mjs");
var Route$2 = createFileRoute("/world")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./work._id-BIcNwGGR.mjs");
var Route$1 = createFileRoute("/work/$id")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var Route = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
var IndexRoute = Route$10.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$11
});
var CompanionRoute = Route$9.update({
	id: "/companion",
	path: "/companion",
	getParentRoute: () => Route$11
});
var DemoRoute = Route$8.update({
	id: "/demo",
	path: "/demo",
	getParentRoute: () => Route$11
});
var LoginRoute = Route$7.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$11
});
var MemoryRoute = Route$6.update({
	id: "/memory",
	path: "/memory",
	getParentRoute: () => Route$11
});
var OrbRoute = Route$5.update({
	id: "/orb",
	path: "/orb",
	getParentRoute: () => Route$11
});
var SettingsRoute = Route$4.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => Route$11
});
var WorkRoute = Route$3.update({
	id: "/work",
	path: "/work",
	getParentRoute: () => Route$11
});
var WorldRoute = Route$2.update({
	id: "/world",
	path: "/world",
	getParentRoute: () => Route$11
});
var WorkIdRoute = Route$1.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => WorkRoute
});
var ApiAuthSplatRoute = Route.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$11
});
var WorkRouteChildren = { WorkIdRoute };
var rootRouteChildren = {
	IndexRoute,
	CompanionRoute,
	DemoRoute,
	LoginRoute,
	MemoryRoute,
	OrbRoute,
	SettingsRoute,
	WorkRoute: WorkRoute._addFileChildren(WorkRouteChildren),
	WorldRoute,
	ApiAuthSplatRoute
};
var routeTree = Route$11._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { PERMISSION_ORDER as C, uid as D, cn as E, LIFECYCLE_ORDER as S, useCompanion as T, useCurrentUserState as _, persistThemePreference as a, isElectronRuntime as b, WakeWordListener as c, commitmentTone as d, lifecycleTone as f, Button as g, Input as h, applyThemePreference as i, Textarea as l, PresenceOrb as m, Route$1 as n, readStoredThemePreference as o, severityTone as p, Route$9 as r, UserButton as s, router_exports as t, LOOP as u, askChief as v, suggestedPrompts as w, createSsrRpc as x, createSpeechInput as y };
