import { o as __toESM, r as __exportAll } from "../../_runtime.mjs";
import { r as defineHandler } from "../../_libs/h3+rou3.mjs";
import { s as differenceInCalendarDays, t as parseISO } from "../../_libs/date-fns.mjs";
import { n as clsx } from "../../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../../_libs/tailwind-merge.mjs";
import { r as getSql } from "../../_chunks/db.mjs";
import { t as require_src } from "../../_libs/web-push.mjs";
//#region src/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function uid(prefix = "id") {
	if (typeof crypto !== "undefined" && crypto.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
//#endregion
//#region src/lib/companion/types.ts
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
//#endregion
//#region src/lib/companion/policy.ts
function permissionAtLeast(level, required) {
	return PERMISSION_ORDER.indexOf(level) >= PERMISSION_ORDER.indexOf(required);
}
//#endregion
//#region src/lib/companion/insights.ts
function dayDiff$1(iso) {
	if (!iso) return null;
	try {
		return differenceInCalendarDays(parseISO(iso), /* @__PURE__ */ new Date());
	} catch {
		return null;
	}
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
	const canPrepare = permissionAtLeast(world.policy.drafts, "prepare");
	const pending = world.commitments.filter((c) => c.status === "pending");
	for (const c of pending) {
		const d = dayDiff$1(c.due);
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
		const stale = dayDiff$1(p.lastTouched);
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
		const stale = dayDiff$1(p.lastTouched);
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
//#endregion
//#region src/lib/companion/portfolio-balance.ts
/**
* Minimum gap (in days) between the most-recently-touched active project
* and the most-neglected one before it's worth a nudge. Below this, uneven
* attention is just normal week-to-week variance, not a pattern.
*/
var IMBALANCE_THRESHOLD_DAYS = 3;
function daysSince(iso) {
	if (!iso) return null;
	try {
		return Math.max(0, differenceInCalendarDays(/* @__PURE__ */ new Date(), parseISO(iso)));
	} catch {
		return null;
	}
}
function describeRecency(days) {
	if (days === null) return "hasn't been touched yet";
	if (days === 0) return "was touched today";
	return `hasn't moved in ${days} day${days === 1 ? "" : "s"}`;
}
/**
* Cross-venture attention signal — distinct from insights.ts's per-project
* "is this one stale" checks, which only fire against a fixed day
* threshold. This instead compares ALL active projects against each other:
* is attention badly skewed toward one venture while another quietly goes
* untouched, even if the neglected one isn't stale enough to trip the
* absolute threshold on its own. Pure and read-only — never creates a
* draft, decision, or mutation; just a line for daily-brief.ts to surface
* occasionally. Returns null when there's nothing to compare (fewer than
* two active projects) or the gap isn't wide enough to be worth a nudge.
*/
function detectPortfolioImbalance(world) {
	const active = (world.projects ?? []).filter((p) => ![
		"idea",
		"paused",
		"abandoned"
	].includes(p.status));
	if (active.length < 2) return null;
	const sorted = [...active.map((p) => ({
		p,
		days: daysSince(p.lastTouched)
	}))].sort((a, b) => {
		return (a.days ?? Number.POSITIVE_INFINITY) - (b.days ?? Number.POSITIVE_INFINITY);
	});
	const mostActive = sorted[0];
	const mostNeglected = sorted[sorted.length - 1];
	if (mostActive.p.id === mostNeglected.p.id) return null;
	const activeDays = mostActive.days ?? 0;
	if ((mostNeglected.days ?? Number.POSITIVE_INFINITY) - activeDays < IMBALANCE_THRESHOLD_DAYS) return null;
	const activeText = mostActive.days === 0 ? "today" : `${mostActive.days} day${mostActive.days === 1 ? "" : "s"} ago`;
	return {
		mostActive: {
			name: mostActive.p.name,
			id: mostActive.p.id,
			daysSinceTouch: mostActive.days
		},
		mostNeglected: {
			name: mostNeglected.p.name,
			id: mostNeglected.p.id,
			daysSinceTouch: mostNeglected.days
		},
		line: `${mostActive.p.name} got attention ${activeText}, while ${mostNeglected.p.name} ${describeRecency(mostNeglected.days)} — worth a deliberate check that's still the right split.`
	};
}
//#endregion
//#region src/lib/companion/daily-brief.ts
function dayDiff(iso) {
	if (!iso) return null;
	try {
		return differenceInCalendarDays(parseISO(iso), /* @__PURE__ */ new Date());
	} catch {
		return null;
	}
}
function todayKey() {
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
/**
* A cross-world, ranked "here's what actually matters today" summary —
* distinct from deriveInsights() in insights.ts, which notices individual
* things as they happen. This instead picks the handful most worth your
* attention right now and orders them, so the cron (diagnostics.get.ts) has
* something to put in a daily push/Command card instead of a raw insight
* dump. Pure function, no mutation, capped at MAX_LINES so it stays a
* glance, not a report.
*/
var MAX_LINES = 5;
function buildDailyBrief(world) {
	const lines = [];
	const commitments = Array.isArray(world.commitments) ? world.commitments : [];
	const projects = Array.isArray(world.projects) ? world.projects : [];
	const insights = Array.isArray(world.insights) ? world.insights : [];
	const pending = commitments.filter((c) => c.status === "pending").map((c) => ({
		c,
		d: dayDiff(c.due)
	})).filter((x) => x.d !== null && x.d <= 0).sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
	for (const { c, d } of pending) lines.push({
		kind: "commitment",
		text: (d ?? 0) < 0 ? `Overdue: ${c.title}` : `Due today: ${c.title}`,
		href: "/memory"
	});
	const activeProjects = projects.filter((p) => ![
		"idea",
		"paused",
		"abandoned"
	].includes(p.status));
	for (const p of activeProjects) for (const blocker of p.blockers ?? []) lines.push({
		kind: "blocker",
		text: `${p.name} is blocked: ${blocker}`,
		href: `/work/${p.id}`
	});
	const liveInsights = insights.filter((i) => !i.dismissed && (i.severity === "urgent" || i.severity === "attention")).sort((a, b) => (a.severity === "urgent" ? -1 : 0) - (b.severity === "urgent" ? -1 : 0));
	for (const i of liveInsights) lines.push({
		kind: "insight",
		text: i.title,
		href: i.href
	});
	if (lines.length < MAX_LINES) {
		const topProject = [...activeProjects].sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0))[0];
		if (topProject?.nextAction) lines.push({
			kind: "next-action",
			text: `${topProject.name}: ${topProject.nextAction}`,
			href: `/work/${topProject.id}`
		});
	}
	if (lines.length < MAX_LINES) {
		const imbalance = detectPortfolioImbalance(world);
		if (imbalance) lines.push({
			kind: "portfolio",
			text: imbalance.line,
			href: "/work"
		});
	}
	const capped = lines.slice(0, MAX_LINES);
	const headline = capped[0]?.text ?? (activeProjects.length ? "Nothing urgent — pick the highest-leverage next step." : "No active projects yet. Set one up to get a real brief.");
	return {
		date: todayKey(),
		headline,
		lines: capped,
		created: (/* @__PURE__ */ new Date()).toISOString()
	};
}
/** True once a day — guards the cron from rebuilding/re-pushing this more than once per calendar day per user. */
function dailyBriefIsStale(world) {
	return world.dailyBrief?.date !== todayKey();
}
//#endregion
//#region src/lib/push/send.server.ts
var import_src = /* @__PURE__ */ __toESM(require_src(), 1);
/**
* Genuinely server-only (unlike persist.ts's createServerFn functions): this
* imports the Node-only `web-push` package directly, with no isomorphic
* client/server split. Only ever call this from server code (the cron route
* that already imports it does exactly that) — never from a client
* component or hook.
*/
var vapidConfigured = false;
function ensureVapid() {
	if (vapidConfigured) return true;
	const publicKey = process.env.VAPID_PUBLIC_KEY;
	const privateKey = process.env.VAPID_PRIVATE_KEY;
	const subject = process.env.VAPID_SUBJECT;
	if (!publicKey || !privateKey || !subject) return false;
	import_src.default.setVapidDetails(subject, publicKey, privateKey);
	vapidConfigured = true;
	return true;
}
/**
* Push `{ title, body, url }` to one account's subscribed browsers. Silently drops
* dead subscriptions (410 Gone / 404 — the browser unsubscribed or the
* endpoint expired) rather than retrying them. Returns how many sends
* succeeded, so the caller can log/report it.
*/
async function sendPushToUser(userId, payload) {
	if (!ensureVapid()) return {
		sent: 0,
		pruned: 0,
		skipped: true
	};
	const sql = await getSql();
	const subs = await sql`
    select "endpoint", "keys" from "push_subscriptions" where "user_id" = ${userId}
  `;
	let sent = 0;
	let pruned = 0;
	const body = JSON.stringify(payload);
	await Promise.all(subs.map(async (sub) => {
		try {
			await import_src.default.sendNotification({
				endpoint: sub.endpoint,
				keys: sub.keys
			}, body);
			sent += 1;
		} catch (err) {
			const statusCode = err?.statusCode;
			if (statusCode === 404 || statusCode === 410) {
				await sql`
            delete from "push_subscriptions"
            where "endpoint" = ${sub.endpoint} and "user_id" = ${userId}
          `;
				pruned += 1;
			} else console.error("[push] send failed:", err);
		}
	}));
	return {
		sent,
		pruned,
		skipped: false
	};
}
//#endregion
//#region server/routes/cron/diagnostics.get.ts
var diagnostics_get_exports = /* @__PURE__ */ __exportAll({ default: () => diagnostics_get_default });
function dedupeKey(i) {
	return `${i.title}::${i.body}`;
}
var diagnostics_get_default = defineHandler(async (event) => {
	const secret = process.env.CRON_SECRET;
	if (!secret) return new Response("CRON_SECRET is not configured", { status: 500 });
	if (event.req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
	const sql = await getSql();
	const rows = await sql`
    select "user_id", "world" from "companion_world"
    where "user_id" is not null
  `;
	let processed = 0;
	let insightsAdded = 0;
	let draftsAdded = 0;
	let briefsBuilt = 0;
	let pushSent = 0;
	for (const { user_id: userId, world } of rows) {
		if (!world || typeof world !== "object" || !Array.isArray(world.goals)) continue;
		processed += 1;
		const derived = deriveInsights(world);
		const existingInsightKeys = new Set((world.insights ?? []).map(dedupeKey));
		const freshInsights = derived.insights.filter((i) => !existingInsightKeys.has(dedupeKey(i)));
		const existingDraftTitles = new Set((world.drafts ?? []).map((draft) => draft.title));
		const freshDrafts = derived.drafts.filter((draft) => !existingDraftTitles.has(draft.title));
		const worldForBrief = {
			...world,
			insights: [...freshInsights, ...world.insights ?? []]
		};
		const buildBrief = dailyBriefIsStale(world);
		const dailyBrief = buildBrief ? buildDailyBrief(worldForBrief) : world.dailyBrief;
		if (freshInsights.length === 0 && freshDrafts.length === 0 && !buildBrief) continue;
		const nextWorld = {
			...world,
			insights: [...freshInsights, ...world.insights ?? []].slice(0, 40),
			drafts: [...freshDrafts, ...world.drafts ?? []].slice(0, 12),
			dailyBrief
		};
		await sql`
      update "companion_world"
      set "world" = ${JSON.stringify(nextWorld)}::jsonb, "updated_at" = current_timestamp
      where "user_id" = ${userId}
    `;
		insightsAdded += freshInsights.length;
		draftsAdded += freshDrafts.length;
		if (buildBrief) briefsBuilt += 1;
		const push = buildBrief && dailyBrief ? await sendPushToUser(userId, {
			title: "Chief's morning brief",
			body: dailyBrief.headline,
			url: "/"
		}) : freshInsights.length + freshDrafts.length > 0 ? await sendPushToUser(userId, {
			title: "Chief noticed something",
			body: (() => {
				const headline = freshInsights[0]?.title ?? freshDrafts[0]?.title ?? "New activity";
				const extraCount = freshInsights.length + freshDrafts.length - 1;
				return extraCount > 0 ? `${headline} (+${extraCount} more)` : headline;
			})(),
			url: "/"
		}) : { sent: 0 };
		pushSent += push.sent;
	}
	return Response.json({
		ok: true,
		processed,
		insightsAdded,
		draftsAdded,
		briefsBuilt,
		pushSent
	});
});
//#endregion
export { LIFECYCLE_ORDER as a, uid as c, diagnostics_get_default as default, permissionAtLeast as i, deriveInsights as n, PERMISSION_ORDER as o, suggestedPrompts as r, cn as s, diagnostics_get_exports as t };
