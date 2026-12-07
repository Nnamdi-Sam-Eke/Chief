import { o as __toESM, r as __exportAll } from "../../_runtime.mjs";
import { r as defineHandler } from "../../_libs/h3+rou3.mjs";
import { n as clsx } from "../../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../../_libs/tailwind-merge.mjs";
import { s as differenceInCalendarDays, t as parseISO } from "../../_libs/date-fns.mjs";
import { r as getSql } from "../../_chunks/db.mjs";
import { t as require_src } from "../../_libs/web-push.mjs";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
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
var RESPONSE_STYLES = [
	"concise",
	"balanced",
	"detailed"
];
var MISSION_SPECIALIST_ROLES = [
	"Analyst",
	"Strategist",
	"Skeptic",
	"Synthesizer"
];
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
//#region src/lib/companion/decision-journal.ts
var DECISION_STATUSES = /* @__PURE__ */ new Set([
	"active",
	"superseded",
	"revisit"
]);
function isRecord$1(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isDateOnly(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const parsed = /* @__PURE__ */ new Date(`${value}T00:00:00.000Z`);
	return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function normalizeDecisions(value) {
	if (!Array.isArray(value)) return [];
	return value.flatMap((entry) => {
		if (!isRecord$1(entry) || typeof entry.id !== "string" || typeof entry.statement !== "string") return [];
		const status = typeof entry.status === "string" && DECISION_STATUSES.has(entry.status) ? entry.status : "active";
		const alternatives = Array.isArray(entry.alternatives) ? entry.alternatives.filter((alternative) => typeof alternative === "string").slice(0, 20).map((alternative) => alternative.slice(0, 500)) : [];
		const outcome = typeof entry.outcome === "string" ? entry.outcome.trim().slice(0, 4e3) : "";
		return [{
			id: entry.id.slice(0, 120),
			statement: entry.statement.trim().slice(0, 1e3),
			why: typeof entry.why === "string" ? entry.why.slice(0, 2e3) : "",
			date: typeof entry.date === "string" ? entry.date.slice(0, 40) : "",
			alternatives,
			status,
			...typeof entry.projectId === "string" ? { projectId: entry.projectId.slice(0, 120) } : {},
			...typeof entry.supersedes === "string" ? { supersedes: entry.supersedes.slice(0, 120) } : {},
			...isDateOnly(entry.reviewAt) ? { reviewAt: entry.reviewAt } : {},
			...outcome ? { outcome } : {},
			...typeof entry.reviewedAt === "string" && !Number.isNaN(Date.parse(entry.reviewedAt)) ? { reviewedAt: entry.reviewedAt.slice(0, 40) } : {}
		}];
	});
}
function decisionReviewIsDue(decision, now = /* @__PURE__ */ new Date()) {
	if (!decision.reviewAt) return false;
	const today = now.toISOString().slice(0, 10);
	const reviewedDay = decision.reviewedAt?.slice(0, 10);
	return decision.reviewAt <= today && (!reviewedDay || reviewedDay < decision.reviewAt);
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
	for (const decision of world.decisions) {
		if (!decisionReviewIsDue(decision)) continue;
		out.push({
			id: uid("ins"),
			title: "Decision review due",
			body: `Review “${decision.statement}” and record what happened.`,
			severity: "attention",
			created,
			href: "/memory"
		});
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
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function safeArticleUrl(value) {
	if (typeof value !== "string" || value.length > 2048) return false;
	try {
		const url = new URL(value);
		return url.protocol === "https:" || url.protocol === "http:";
	} catch {
		return false;
	}
}
function validateResearchFeedUrl(value) {
	if (value.length > 2048) throw new Error("The feed URL is too long.");
	const url = new URL(value.trim());
	const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
	const isLocalHost = hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal") || hostname.endsWith(".test");
	const isPrivateIpv4 = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname) && (() => {
		const octets = hostname.split(".").map(Number);
		return octets[0] === 0 || octets[0] === 10 || octets[0] === 127 || octets[0] === 169 && octets[1] === 254 || octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31 || octets[0] === 192 && octets[1] === 168 || octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127 || octets[0] >= 224;
	})();
	if (url.protocol !== "https:" || url.username || url.password || url.port || isLocalHost || isPrivateIpv4 || hostname === "::1" || hostname.startsWith("fc") || hostname.startsWith("fd") || hostname.startsWith("fe80:")) throw new Error("Use a public HTTPS RSS or Atom feed URL.");
	return url.toString();
}
function normalizeResearchWatches(value) {
	if (!Array.isArray(value)) return [];
	return value.filter(isRecord).slice(0, 8).flatMap((watch) => {
		if (typeof watch.id !== "string" || typeof watch.name !== "string" || typeof watch.enabled !== "boolean" || typeof watch.createdAt !== "string") return [];
		const topic = typeof watch.topic === "string" ? watch.topic.trim().slice(0, 180) : "";
		let feedUrl;
		if (typeof watch.feedUrl === "string" && watch.feedUrl.trim()) try {
			feedUrl = validateResearchFeedUrl(watch.feedUrl);
		} catch {
			feedUrl = void 0;
		}
		if (!topic && !feedUrl) return [];
		const items = Array.isArray(watch.items) ? watch.items.filter(isRecord).filter((item) => typeof item.id === "string" && typeof item.title === "string" && safeArticleUrl(item.url) && typeof item.summary === "string" && typeof item.source === "string" && typeof item.discoveredAt === "string").slice(0, 10).map((item) => ({
			id: item.id,
			title: item.title.slice(0, 240),
			url: item.url,
			summary: item.summary.slice(0, 500),
			source: item.source.slice(0, 100),
			discoveredAt: item.discoveredAt.slice(0, 40),
			...typeof item.publishedAt === "string" ? { publishedAt: item.publishedAt } : {}
		})) : [];
		return [{
			id: watch.id.slice(0, 100),
			name: watch.name.trim().slice(0, 80) || topic || "Research watch",
			...topic ? { topic } : {},
			...feedUrl ? { feedUrl } : {},
			enabled: watch.enabled,
			createdAt: watch.createdAt,
			...typeof watch.lastRunDate === "string" ? { lastRunDate: watch.lastRunDate } : {},
			...typeof watch.lastCheckedAt === "string" ? { lastCheckedAt: watch.lastCheckedAt } : {},
			...typeof watch.lastError === "string" ? { lastError: watch.lastError.slice(0, 240) } : {},
			seenUrls: Array.isArray(watch.seenUrls) ? watch.seenUrls.filter((url) => safeArticleUrl(url)).slice(0, 100) : [],
			items
		}];
	});
}
function googleNewsFeedUrl(topic) {
	return `https://news.google.com/rss/search?${new URLSearchParams({
		q: topic,
		hl: "en-US",
		gl: "US",
		ceid: "US:en"
	}).toString()}`;
}
function decodeXmlText(value) {
	return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, value) => {
		if (value.startsWith("#x")) {
			const code = Number.parseInt(value.slice(2), 16);
			return Number.isFinite(code) && code <= 1114111 ? String.fromCodePoint(code) : entity;
		}
		if (value.startsWith("#")) {
			const code = Number.parseInt(value.slice(1), 10);
			return Number.isFinite(code) && code <= 1114111 ? String.fromCodePoint(code) : entity;
		}
		return {
			amp: "&",
			apos: "'",
			gt: ">",
			lt: "<",
			quot: "\""
		}[value.toLowerCase()] ?? entity;
	}).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function textTag(block, tag) {
	const match = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}\\s*>`, "i"));
	return match?.[1] ? decodeXmlText(match[1]) : "";
}
function linkFromBlock(block) {
	const atomLink = block.match(/<link\b[^>]*\bhref=(["'])(.*?)\1[^>]*\/?>/i)?.[2];
	const rssLink = textTag(block, "link");
	const link = atomLink || rssLink;
	return safeArticleUrl(link) ? link : "";
}
function parseResearchFeed(xml, fallbackSource, discoveredAt) {
	const entries = xml.match(/<(item|entry)\b[^>]*>[\s\S]*?<\/\1\s*>/gi) ?? [];
	const seen = /* @__PURE__ */ new Set();
	const items = [];
	for (const entry of entries) {
		const title = textTag(entry, "title").slice(0, 240);
		const url = linkFromBlock(entry);
		if (!title || !url || seen.has(url)) continue;
		seen.add(url);
		const source = textTag(entry, "source") || fallbackSource;
		const summary = textTag(entry, "description") || textTag(entry, "summary") || textTag(entry, "content:encoded");
		const published = textTag(entry, "pubDate") || textTag(entry, "published") || textTag(entry, "updated");
		const publishedAt = published && !Number.isNaN(Date.parse(published)) ? new Date(published).toISOString() : void 0;
		items.push({
			id: url,
			title,
			url,
			summary: summary.slice(0, 500),
			source: source.slice(0, 100),
			discoveredAt,
			...publishedAt ? { publishedAt } : {}
		});
		if (items.length >= 10) break;
	}
	return items;
}
function isWeekdayUtc(date) {
	const day = date.getUTCDay();
	return day >= 1 && day <= 5;
}
//#endregion
//#region server/ambient/research.ts
var MAX_FEED_BYTES = 1e6;
var MAX_REDIRECTS = 3;
var REQUEST_TIMEOUT_MS = 8e3;
function isPrivateAddress(address) {
	const normalized = address.toLowerCase();
	if (isIP(normalized) === 4) {
		const [a, b] = normalized.split(".").map(Number);
		return a === 0 || a === 10 || a === 127 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168 || a === 100 && b >= 64 && b <= 127 || a >= 224;
	}
	if (isIP(normalized) === 6) return normalized === "::" || normalized === "::1" || normalized.startsWith("fc") || normalized.startsWith("fd") || normalized.startsWith("fe80:") || normalized.startsWith("ff");
	return true;
}
async function assertPublicFeedHost(url) {
	if (url.hostname === "news.google.com") return;
	const addresses = await lookup(url.hostname, {
		all: true,
		verbatim: true
	});
	if (!addresses.length || addresses.some((entry) => isPrivateAddress(entry.address))) throw new Error("The feed host must resolve to a public address.");
}
async function readLimitedBody(response) {
	const declaredLength = Number(response.headers.get("content-length"));
	if (Number.isFinite(declaredLength) && declaredLength > MAX_FEED_BYTES) throw new Error("The feed is larger than Chief's 1 MB limit.");
	if (!response.body) return "";
	const reader = response.body.getReader();
	const chunks = [];
	let total = 0;
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		total += value.byteLength;
		if (total > MAX_FEED_BYTES) {
			await reader.cancel();
			throw new Error("The feed is larger than Chief's 1 MB limit.");
		}
		chunks.push(value);
	}
	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return new TextDecoder().decode(bytes);
}
async function fetchFeed(rawUrl) {
	let url = new URL(rawUrl);
	if (url.hostname !== "news.google.com") validateResearchFeedUrl(rawUrl);
	for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
		if (url.hostname !== "news.google.com") await assertPublicFeedHost(url);
		const response = await fetch(url, {
			headers: { Accept: "application/atom+xml, application/rss+xml, application/xml, text/xml" },
			redirect: "manual",
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
		});
		if ([
			301,
			302,
			303,
			307,
			308
		].includes(response.status)) {
			const location = response.headers.get("location");
			if (!location || redirects === MAX_REDIRECTS) throw new Error("The feed redirected too many times.");
			url = new URL(location, url);
			if (url.hostname !== "news.google.com") validateResearchFeedUrl(url.toString());
			continue;
		}
		if (!response.ok) throw new Error(`The feed returned HTTP ${response.status}.`);
		const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
		if (contentType && !/(xml|rss|atom|text\/plain)/i.test(contentType)) throw new Error("The source did not return an RSS or Atom feed.");
		return {
			xml: await readLimitedBody(response),
			source: url.hostname.replace(/^www\./, "")
		};
	}
	throw new Error("The feed redirected too many times.");
}
async function itemsFromSource(url, discoveredAt) {
	const feed = await fetchFeed(url);
	return parseResearchFeed(feed.xml, feed.source, discoveredAt);
}
function googleNewsUrl(topic) {
	return googleNewsFeedUrl(topic);
}
async function runScheduledResearch(watches, now = /* @__PURE__ */ new Date(), loadSource = itemsFromSource) {
	if (!isWeekdayUtc(now)) return {
		watches,
		newItems: [],
		changed: false
	};
	const today = now.toISOString().slice(0, 10);
	const stamp = now.toISOString();
	let changed = false;
	const newItems = [];
	const nextWatches = [...watches];
	for (let index = 0; index < nextWatches.length; index += 1) {
		const watch = nextWatches[index];
		if (!watch.enabled || watch.lastRunDate === today) continue;
		const sources = [...watch.topic ? [googleNewsUrl(watch.topic)] : [], ...watch.feedUrl ? [watch.feedUrl] : []];
		const sourceResults = [];
		const errors = [];
		for (const source of sources) try {
			sourceResults.push(await loadSource(source, stamp));
		} catch (error) {
			errors.push(error instanceof Error ? error.message : "The source could not be checked.");
		}
		const previous = watch.items ?? [];
		if (sourceResults.length === 0) {
			nextWatches[index] = {
				...watch,
				lastCheckedAt: stamp,
				lastError: errors.join(" ").slice(0, 240) || "No research source is configured."
			};
			changed = true;
			continue;
		}
		const previousUrls = new Set(watch.seenUrls ?? previous.map((item) => item.url));
		const allFetched = [...new Map(sourceResults.flat().map((item) => [item.url, item])).values()].sort((left, right) => {
			const leftTime = Date.parse(left.publishedAt ?? left.discoveredAt);
			return Date.parse(right.publishedAt ?? right.discoveredAt) - leftTime;
		});
		const fetched = allFetched.filter((item) => !previousUrls.has(item.url));
		const wasPreviouslyChecked = Boolean(watch.lastRunDate);
		const distinct = /* @__PURE__ */ new Map();
		for (const item of [...allFetched, ...previous]) if (!distinct.has(item.url)) distinct.set(item.url, item);
		const items = [...distinct.values()].slice(0, 10);
		const seenUrls = [.../* @__PURE__ */ new Set([...fetched.map((item) => item.url), ...watch.seenUrls ?? previous.map((item) => item.url)])].slice(0, 100);
		nextWatches[index] = {
			...watch,
			items,
			seenUrls,
			lastRunDate: today,
			lastCheckedAt: stamp,
			lastError: errors.length ? errors.join(" ").slice(0, 240) : void 0
		};
		changed = true;
		if (wasPreviouslyChecked && fetched.length > 0) newItems.push({
			watchName: watch.name,
			items: fetched.slice(0, 10)
		});
	}
	return {
		watches: nextWatches,
		newItems,
		changed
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
	let researchWatchesRun = 0;
	let researchItemsAdded = 0;
	for (const { user_id: userId, world } of rows) {
		if (!world || typeof world !== "object" || !Array.isArray(world.goals)) continue;
		processed += 1;
		const storedResearchWatches = normalizeResearchWatches(world.researchWatches);
		const research = await runScheduledResearch(storedResearchWatches);
		const researchInsights = research.newItems.map(({ watchName, items }) => ({
			id: uid("ins"),
			title: `New research: ${watchName}`,
			body: `${items.length} new item${items.length === 1 ? "" : "s"} found. Open Settings → Scheduled research to review.`,
			severity: "info",
			created: (/* @__PURE__ */ new Date()).toISOString(),
			href: "/settings"
		}));
		researchWatchesRun += research.watches.filter((watch, index) => watch.lastCheckedAt !== storedResearchWatches[index]?.lastCheckedAt).length;
		researchItemsAdded += research.newItems.reduce((total, entry) => total + entry.items.length, 0);
		const derived = deriveInsights(world);
		const existingInsightKeys = new Set((world.insights ?? []).map(dedupeKey));
		const freshInsights = [...researchInsights.filter((i) => !existingInsightKeys.has(dedupeKey(i))), ...derived.insights.filter((i) => !existingInsightKeys.has(dedupeKey(i)))];
		const existingDraftTitles = new Set((world.drafts ?? []).map((draft) => draft.title));
		const freshDrafts = derived.drafts.filter((draft) => !existingDraftTitles.has(draft.title));
		const worldForBrief = {
			...world,
			researchWatches: research.watches,
			insights: [...freshInsights, ...world.insights ?? []]
		};
		const buildBrief = dailyBriefIsStale(world);
		const dailyBrief = buildBrief ? buildDailyBrief(worldForBrief) : world.dailyBrief;
		if (freshInsights.length === 0 && freshDrafts.length === 0 && !buildBrief && !research.changed) continue;
		const nextWorld = {
			...world,
			researchWatches: research.watches,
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
		const researchItemCount = research.newItems.reduce((total, entry) => total + entry.items.length, 0);
		const pushParts = [];
		if (buildBrief && dailyBrief) pushParts.push(dailyBrief.headline);
		else if (freshInsights.length > 0 || freshDrafts.length > 0) pushParts.push(freshInsights[0]?.title ?? freshDrafts[0]?.title ?? "New activity");
		if (researchItemCount > 0) pushParts.push(`${researchItemCount} new research item${researchItemCount === 1 ? "" : "s"}`);
		const push = pushParts.length > 0 ? await sendPushToUser(userId, {
			title: researchItemCount > 0 && !buildBrief ? "Chief has research updates" : buildBrief ? "Chief's morning brief" : "Chief noticed something",
			body: pushParts.join(" · ").slice(0, 240),
			url: researchItemCount > 0 ? "/settings" : "/"
		}) : { sent: 0 };
		pushSent += push.sent;
	}
	return Response.json({
		ok: true,
		processed,
		insightsAdded,
		draftsAdded,
		briefsBuilt,
		researchWatchesRun,
		researchItemsAdded,
		pushSent
	});
});
//#endregion
export { deriveInsights as a, normalizeDecisions as c, MISSION_SPECIALIST_ROLES as d, diagnostics_get_default as default, PERMISSION_ORDER as f, uid as h, buildDailyBrief as i, permissionAtLeast as l, cn as m, normalizeResearchWatches as n, suggestedPrompts as o, RESPONSE_STYLES as p, validateResearchFeedUrl as r, decisionReviewIsDue as s, diagnostics_get_exports as t, LIFECYCLE_ORDER as u };
