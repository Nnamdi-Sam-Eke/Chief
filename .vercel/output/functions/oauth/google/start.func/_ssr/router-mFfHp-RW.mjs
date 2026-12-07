import { o as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D3KUYPsf.mjs";
import { Jt as literal, Xt as number, Zt as object, en as string, tn as union } from "../_libs/@better-auth/core+[...].mjs";
import { C as require_jsx_runtime, Gt as require_react, S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, u as require_react_dom, v as createFileRoute, x as Navigate, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as Compass, C as LayoutGrid, I as Brain, L as Bot, M as Clock3, R as Bell, g as Plus, i as TriangleAlert, n as Waypoints, t as X, u as Settings, x as MessageSquare, z as ArrowRight } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { a as cn, i as blankWorld, o as sampleWorld, s as uid } from "./demo-config-D4E51Wb7.mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
import { a as isValid, c as startOfDay, i as format, n as isBefore, o as isSameDay, s as differenceInCalendarDays, t as parseISO } from "../_libs/date-fns.mjs";
import { t as permissionAtLeast } from "./policy-BvPqHce5.mjs";
import { i as RESPONSE_STYLES } from "./types-BtN4Sy_G.mjs";
import { r as normalizeMissions } from "./mission-validation-C3gnGdtW.mjs";
import { t as ReactRemoveScroll } from "../_libs/react-remove-scroll+[...].mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { i as signOut, r as getBearerToken, t as authClient } from "./client-DQtrM-gh.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BUFmCkmA.mjs";
import { i as auth, n as requireUserId } from "./verify.server-RCfQYlc6.mjs";
import { t as getUpcomingEvents } from "./google-calendar.server-sx046L2_.mjs";
import { t as assertSameSiteRequest } from "./isolation.server-5uOFKu-r.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-mFfHp-RW.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
function AppErrorComponent({ error }) {
	const message = error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "An unexpected error occurred. Try reloading the page.";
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
				children: message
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
				src: "/chief-orb.gif",
				alt: "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "orb-ring" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "orb-wave" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "orb-wave orb-wave-secondary" })
		]
	});
}
function PresenceStatus({ state, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("presence-status", className),
		"data-state": state,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "presence-status-dot",
			"aria-hidden": "true"
		}), labels[state]]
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
var DECISION_STATUSES = /* @__PURE__ */ new Set([
	"active",
	"superseded",
	"revisit"
]);
function isRecord$2(value) {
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
		if (!isRecord$2(entry) || typeof entry.id !== "string" || typeof entry.statement !== "string") return [];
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
function dayDiff(iso) {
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
		goals: world.goals.map((goal) => ({
			...goal,
			relatedProjectIds: [...goal.relatedProjectIds]
		})),
		projects: world.projects.map((project) => ({
			...project,
			tasks: [...project.tasks],
			blockers: [...project.blockers],
			peopleIds: [...project.peopleIds],
			resources: [...project.resources]
		})),
		people: [...world.people],
		decisions: world.decisions.map((decision) => ({
			...decision,
			alternatives: [...decision.alternatives]
		})),
		commitments: world.commitments.map((commitment) => ({ ...commitment })),
		ideas: world.ideas.map((idea) => ({
			...idea,
			relatedProjectIds: [...idea.relatedProjectIds]
		})),
		memories: [...world.memories],
		insights: [...world.insights],
		drafts: [...world.drafts],
		profile: { ...world.profile }
	};
	const stamp = (/* @__PURE__ */ new Date()).toISOString();
	const policy = world.policy;
	for (const m of payload.memories ?? []) {
		if (!m.content?.trim()) continue;
		if (!permissionAtLeast(policy.memoryExtract, "execute")) {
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
		if (!permissionAtLeast(policy.decisions, "execute")) {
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
		if (!permissionAtLeast(policy.commitments, "execute")) {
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
		if (!permissionAtLeast(policy.ideas, "execute")) {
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
		if (!permissionAtLeast(policy.projectUpdate, "execute")) {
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
		if (!permissionAtLeast(policy.goalUpdate, "execute")) {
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
		if (!permissionAtLeast(policy.profileUpdate, "execute")) queuePending(next.insights, "profileUpdates", "update working model of you", pu, stamp);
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
		if (!permissionAtLeast(policy.drafts, "prepare")) queuePending(next.insights, "draft", payload.draft.title || "prepare a draft", payload.draft, stamp);
		else {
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
	}
	for (const email of payload.emailDrafts ?? []) {
		if (!email.to?.trim() || !email.body?.trim()) continue;
		if (!permissionAtLeast(policy.drafts, "prepare") || !permissionAtLeast(policy.emailSend, "prepare")) {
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
var BUCKET_BY_KIND = {
	memory: "memories",
	decision: "decisions",
	commitment: "commitments",
	idea: "ideas",
	project: "projects",
	goal: "goals",
	insight: "insights",
	profile: "profile",
	draft: "drafts"
};
function clone(value) {
	return JSON.parse(JSON.stringify(value));
}
function snapshot(world, keys) {
	const result = {};
	for (const key of keys) Object.assign(result, { [key]: clone(world[key]) });
	return result;
}
function createActivityEntry(before, after, applied, id, created) {
	if (applied.length === 0) return null;
	const keys = /* @__PURE__ */ new Set(["insights"]);
	for (const mutation of applied) keys.add(BUCKET_BY_KIND[mutation.kind]);
	return {
		id,
		created,
		summary: applied.map((mutation) => `${mutation.kind}: ${mutation.label}`).join("; "),
		before: snapshot(before, keys),
		after: snapshot(after, keys)
	};
}
function undoActivityEntry(world, entry, undoneAt) {
	if (entry.undoneAt) return null;
	for (const key of Object.keys(entry.after)) if (JSON.stringify(world[key]) !== JSON.stringify(entry.after[key])) return null;
	return {
		...world,
		...clone(entry.before),
		activityLog: (world.activityLog ?? []).map((item) => item.id === entry.id ? {
			...item,
			undoneAt
		} : item)
	};
}
function isRecord$1(value) {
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
	return value.filter(isRecord$1).slice(0, 8).flatMap((watch) => {
		if (typeof watch.id !== "string" || typeof watch.name !== "string" || typeof watch.enabled !== "boolean" || typeof watch.createdAt !== "string") return [];
		const topic = typeof watch.topic === "string" ? watch.topic.trim().slice(0, 180) : "";
		let feedUrl;
		if (typeof watch.feedUrl === "string" && watch.feedUrl.trim()) try {
			feedUrl = validateResearchFeedUrl(watch.feedUrl);
		} catch {
			feedUrl = void 0;
		}
		if (!topic && !feedUrl) return [];
		const items = Array.isArray(watch.items) ? watch.items.filter(isRecord$1).filter((item) => typeof item.id === "string" && typeof item.title === "string" && safeArticleUrl(item.url) && typeof item.summary === "string" && typeof item.source === "string" && typeof item.discoveredAt === "string").slice(0, 10).map((item) => ({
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
function toSyncedWorldData(world) {
	const { ambientModeEnabled: _ambientModeEnabled, launchOnStartup: _launchOnStartup, screenContextEnabled: _screenContextEnabled, localFileAccessEnabled: _localFileAccessEnabled, activeWindowAwarenessEnabled: _activeWindowAwarenessEnabled, alwaysListening: _alwaysListening, ambientNudgesEnabled: _ambientNudgesEnabled, tabIdlePromptsEnabled: _tabIdlePromptsEnabled, ...syncedWorld } = world;
	return syncedWorld;
}
/**
* Strip zustand actions/hydration flags off the store, leaving CompanionWorld
* data. Local storage persists this directly; server sync filters device-only
* settings from it in toSyncedWorld().
*/
function toPersistedWorld(s) {
	const { _hasHydrated: _h, presence: _pr, voiceInputMode: _vim, setHasHydrated: _a, setPresence: _sp, setVoiceInputMode: _svim, completeOnboarding: _b, resetWorld: _c, importWorld: _d, setProfile: _e, setPolicy: _f, setVoiceEnabled: _g, setAlwaysListening: _al, setAmbientSettings: _am, setResearchWatches: _research, upsertMission: _upsertMission, addMessage: _i, undoMutation: _undoMutation, ingestReply: _j, dismissInsight: _k, approveInsight: _k2, refreshInsights: _l, upsertProject: _m, upsertGoal: _n, upsertIdea: _o, upsertDecision: _p, upsertCommitment: _q, addMemory: _r, remove: _s, capture: _t, touchProject: _u, setFocus: _v, ...world } = s;
	return world;
}
function toSyncedWorld(s) {
	return toSyncedWorldData(toPersistedWorld(s));
}
function normalizeWorld(seed) {
	const base = blankWorld("Founder");
	const value = seed && typeof seed === "object" ? seed : {};
	const profileValues = {
		...base.profile,
		...value.profile ?? {}
	};
	const profile = {
		...profileValues,
		responseStyle: RESPONSE_STYLES.includes(profileValues.responseStyle) ? profileValues.responseStyle : base.profile.responseStyle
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
		decisions: normalizeDecisions(value.decisions),
		commitments: Array.isArray(value.commitments) ? value.commitments : [],
		ideas: Array.isArray(value.ideas) ? value.ideas : [],
		memories: Array.isArray(value.memories) ? value.memories : [],
		messages: Array.isArray(value.messages) ? value.messages : [],
		insights: Array.isArray(value.insights) ? value.insights : [],
		drafts: Array.isArray(value.drafts) ? value.drafts : [],
		missions: normalizeMissions(value.missions),
		activityLog: Array.isArray(value.activityLog) ? value.activityLog : [],
		voiceEnabled: Boolean(value.voiceEnabled),
		alwaysListening: Boolean(value.alwaysListening),
		ambientModeEnabled: Boolean(value.ambientModeEnabled ?? true),
		launchOnStartup: Boolean(value.launchOnStartup),
		screenContextEnabled: Boolean(value.screenContextEnabled),
		localFileAccessEnabled: Boolean(value.localFileAccessEnabled),
		activeWindowAwarenessEnabled: Boolean(value.activeWindowAwarenessEnabled),
		ambientNudgesEnabled: Boolean(value.ambientNudgesEnabled ?? true),
		tabIdlePromptsEnabled: Boolean(value.tabIdlePromptsEnabled),
		researchWatches: normalizeResearchWatches(value.researchWatches),
		createdAt: value.createdAt ?? base.createdAt,
		dailyBrief: value.dailyBrief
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
	voiceInputMode: null,
	setHasHydrated: (v) => set({ _hasHydrated: v }),
	setPresence: (p) => set({ presence: p }),
	setVoiceInputMode: (mode) => set({ voiceInputMode: mode }),
	completeOnboarding: (name, mode) => {
		const world = mode === "sample" ? sampleWorld(name) : blankWorld(name);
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
		...normalizeWorld({
			...world,
			onboarded: true
		}),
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
	setResearchWatches: (researchWatches) => set({ researchWatches }),
	upsertMission: (mission) => set((s) => {
		const missions = [mission, ...s.missions.filter((existing) => existing.id !== mission.id)];
		while (missions.length > 8) {
			let evictIndex = -1;
			for (let index = missions.length - 1; index >= 0; index -= 1) if (missions[index].status === "completed" || missions[index].status === "cancelled") {
				evictIndex = index;
				break;
			}
			if (evictIndex < 0) break;
			missions.splice(evictIndex, 1);
		}
		return { missions: normalizeMissions(missions) };
	}),
	addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg].slice(-48) })),
	undoMutation: (id) => {
		let undone = false;
		set((s) => {
			const entry = s.activityLog?.find((item) => item.id === id);
			if (!entry) return {};
			const next = undoActivityEntry(s, entry, (/* @__PURE__ */ new Date()).toISOString());
			if (!next) return {};
			undone = true;
			return next;
		});
		return undone;
	},
	ingestReply: (userText, reply, mutations, parseFailed, userMessage) => {
		const s = get();
		const stamp = (/* @__PURE__ */ new Date()).toISOString();
		const userMsg = {
			id: userMessage?.id ?? uid("msg"),
			role: "user",
			content: userText,
			created: userMessage?.created ?? stamp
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
		const appliedInsights = world.insights.filter((insight) => !s.insights.some((existing) => existing.id === insight.id));
		let insights = [...appliedInsights, ...derived.insights].slice(0, 24);
		if (parseFailed) insights = [
			{
				id: uid("ins"),
				title: "A reply didn't parse cleanly",
				body: "Chief's last response wasn't valid structured output — nothing was silently written from it. Worth re-asking if you expected a mutation.",
				severity: "attention",
				created: stamp
			},
			...appliedInsights,
			...derived.insights
		].slice(0, 24);
		const finalWorld = {
			...world,
			messages: [
				...s.messages,
				userMsg,
				assistant
			].slice(-48),
			insights,
			drafts: [...derived.drafts, ...world.drafts].slice(0, 12)
		};
		const activity = createActivityEntry(s, finalWorld, applied, uid("change"), stamp);
		set({
			...world,
			messages: finalWorld.messages,
			insights,
			drafts: finalWorld.drafts,
			activityLog: activity ? [activity, ...s.activityLog ?? []].slice(0, 8) : s.activityLog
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
		const { world, applied } = applyPendingInsight(s, insight);
		const activity = createActivityEntry(s, world, applied, uid("change"), (/* @__PURE__ */ new Date()).toISOString());
		return {
			...world,
			activityLog: activity ? [activity, ...s.activityLog ?? []].slice(0, 8) : s.activityLog
		};
	}),
	refreshInsights: () => set((s) => {
		const derived = deriveInsights(s);
		return {
			insights: [...s.insights.filter((insight) => insight.pendingKind), ...derived.insights].slice(0, 24),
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
					children: "Explore a clearly fictional sample workspace, or start empty and let Chief learn about your own priorities."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choice, {
						title: "Explore a sample workspace",
						body: "See how projects, goals, decisions, and commitments connect. All sample details are fictional.",
						onClick: () => complete(name, "sample"),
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
var canUseDOM = !!(typeof window !== "undefined" && window.document && window.document.createElement);
var __defProp$17 = Object.defineProperty;
var __name$17 = (target, value) => __defProp$17(target, "name", {
	value,
	configurable: true
});
function composeEventHandlers(originalEventHandler, ourEventHandler, { checkForDefaultPrevented = true } = {}) {
	return /* @__PURE__ */ __name$17(function handleEvent(event) {
		originalEventHandler?.(event);
		if (checkForDefaultPrevented === false || !event || !event.defaultPrevented) return ourEventHandler?.(event);
	}, "handleEvent");
}
__name$17(composeEventHandlers, "composeEventHandlers");
function getOwnerWindow(element) {
	if (!canUseDOM) throw new Error("Cannot access window outside of the DOM");
	return element?.ownerDocument?.defaultView ?? window;
}
__name$17(getOwnerWindow, "getOwnerWindow");
function getOwnerDocument(element) {
	if (!canUseDOM) throw new Error("Cannot access document outside of the DOM");
	return element?.ownerDocument ?? document;
}
__name$17(getOwnerDocument, "getOwnerDocument");
function getActiveElement(node, activeDescendant = false) {
	const { activeElement } = getOwnerDocument(node);
	if (!activeElement?.nodeName) return null;
	if (isFrame(activeElement) && activeElement.contentDocument) return getActiveElement(activeElement.contentDocument.body, activeDescendant);
	if (activeDescendant) {
		const id = activeElement.getAttribute("aria-activedescendant");
		if (id) {
			const element = getOwnerDocument(activeElement).getElementById(id);
			if (element) return element;
		}
	}
	return activeElement;
}
__name$17(getActiveElement, "getActiveElement");
function isFrame(element) {
	return element.tagName === "IFRAME";
}
__name$17(isFrame, "isFrame");
var __defProp$16 = Object.defineProperty;
var __name$16 = (target, value) => __defProp$16(target, "name", {
	value,
	configurable: true
});
function setRef$1(ref, value) {
	if (typeof ref === "function") return ref(value);
	else if (ref !== null && ref !== void 0) ref.current = value;
}
__name$16(setRef$1, "setRef");
function composeRefs(...refs) {
	return (node) => {
		let hasCleanup = false;
		const cleanups = refs.map((ref) => {
			const cleanup = setRef$1(ref, node);
			if (!hasCleanup && typeof cleanup == "function") hasCleanup = true;
			return cleanup;
		});
		if (hasCleanup) return () => {
			for (let i = 0; i < cleanups.length; i++) {
				const cleanup = cleanups[i];
				if (typeof cleanup == "function") cleanup();
				else setRef$1(refs[i], null);
			}
		};
	};
}
__name$16(composeRefs, "composeRefs");
function useComposedRefs(...refs) {
	return import_react.useCallback(composeRefs(...refs), refs);
}
__name$16(useComposedRefs, "useComposedRefs");
var __defProp$15 = Object.defineProperty;
var __name$15 = (target, value) => __defProp$15(target, "name", {
	value,
	configurable: true
});
// @__NO_SIDE_EFFECTS__
function createContext2(rootComponentName, defaultContext) {
	const Context = import_react.createContext(defaultContext);
	Context.displayName = rootComponentName + "Context";
	const Provider = /* @__PURE__ */ __name$15((props) => {
		const { children, ...context } = props;
		const value = import_react.useMemo(() => context, Object.values(context));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Context.Provider, {
			value,
			children
		});
	}, "Provider");
	Provider.displayName = rootComponentName + "Provider";
	function useContext2(consumerName, options = {}) {
		const { optional = false } = options;
		const context = import_react.useContext(Context);
		if (context) return context;
		if (defaultContext !== void 0) return defaultContext;
		if (optional) return void 0;
		throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
	}
	__name$15(useContext2, "useContext");
	return [Provider, useContext2];
}
__name$15(createContext2, "createContext");
// @__NO_SIDE_EFFECTS__
function createContextScope(scopeName, createContextScopeDeps = []) {
	let defaultContexts = [];
	function createContext3(rootComponentName, defaultContext) {
		const BaseContext = import_react.createContext(defaultContext);
		BaseContext.displayName = rootComponentName + "Context";
		const index = defaultContexts.length;
		defaultContexts = [...defaultContexts, defaultContext];
		const Provider = /* @__PURE__ */ __name$15((props) => {
			const { scope, children, ...context } = props;
			const Context = scope?.[scopeName]?.[index] || BaseContext;
			const value = import_react.useMemo(() => context, Object.values(context));
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Context.Provider, {
				value,
				children
			});
		}, "Provider");
		Provider.displayName = rootComponentName + "Provider";
		function useContext2(consumerName, scope, options = {}) {
			const { optional = false } = options;
			const Context = scope?.[scopeName]?.[index] || BaseContext;
			const context = import_react.useContext(Context);
			if (context) return context;
			if (defaultContext !== void 0) return defaultContext;
			if (optional) return void 0;
			throw new Error(`\`${consumerName}\` must be used within \`${rootComponentName}\``);
		}
		__name$15(useContext2, "useContext");
		return [Provider, useContext2];
	}
	__name$15(createContext3, "createContext");
	const createScope = /* @__PURE__ */ __name$15(() => {
		const scopeContexts = defaultContexts.map((defaultContext) => {
			return import_react.createContext(defaultContext);
		});
		return /* @__PURE__ */ __name$15(function useScope(scope) {
			const contexts = scope?.[scopeName] || scopeContexts;
			return import_react.useMemo(() => ({ [`__scope${scopeName}`]: {
				...scope,
				[scopeName]: contexts
			} }), [scope, contexts]);
		}, "useScope");
	}, "createScope");
	createScope.scopeName = scopeName;
	return [createContext3, composeContextScopes(createScope, ...createContextScopeDeps)];
}
__name$15(createContextScope, "createContextScope");
function composeContextScopes(...scopes) {
	const baseScope = scopes[0];
	if (scopes.length === 1) return baseScope;
	const createScope = /* @__PURE__ */ __name$15(() => {
		const scopeHooks = scopes.map((createScope2) => ({
			useScope: createScope2(),
			scopeName: createScope2.scopeName
		}));
		return /* @__PURE__ */ __name$15(function useComposedScopes(overrideScopes) {
			const nextScopes = scopeHooks.reduce((nextScopes2, { useScope, scopeName }) => {
				const currentScope = useScope(overrideScopes)[`__scope${scopeName}`];
				return {
					...nextScopes2,
					...currentScope
				};
			}, {});
			return import_react.useMemo(() => ({ [`__scope${baseScope.scopeName}`]: nextScopes }), [nextScopes]);
		}, "useComposedScopes");
	}, "createScope");
	createScope.scopeName = baseScope.scopeName;
	return createScope;
}
__name$15(composeContextScopes, "composeContextScopes");
var useLayoutEffect2 = globalThis?.document ? import_react.useLayoutEffect : () => {};
var __defProp$14 = Object.defineProperty;
var __name$14 = (target, value) => __defProp$14(target, "name", {
	value,
	configurable: true
});
var useReactId = import_react[" useId ".trim().toString()] || (() => void 0);
var count$1 = 0;
function useId(deterministicId) {
	const [id, setId] = import_react.useState(useReactId());
	useLayoutEffect2(() => {
		if (!deterministicId) setId((reactId) => reactId ?? String(count$1++));
	}, [deterministicId]);
	return deterministicId || (id ? `radix-${id}` : "");
}
__name$14(useId, "useId");
var __defProp$13 = Object.defineProperty;
var __name$13 = (target, value) => __defProp$13(target, "name", {
	value,
	configurable: true
});
var useReactEffectEvent = import_react[" useEffectEvent ".trim().toString()];
var useReactInsertionEffect$1 = import_react[" useInsertionEffect ".trim().toString()];
function useEffectEvent(callback) {
	if (typeof useReactEffectEvent === "function") return useReactEffectEvent(callback);
	const ref = import_react.useRef(() => {
		throw new Error("Cannot call an event handler while rendering.");
	});
	if (typeof useReactInsertionEffect$1 === "function") useReactInsertionEffect$1(() => {
		ref.current = callback;
	});
	else useLayoutEffect2(() => {
		ref.current = callback;
	});
	return import_react.useMemo(() => ((...args) => ref.current?.(...args)), []);
}
__name$13(useEffectEvent, "useEffectEvent");
var __defProp$12 = Object.defineProperty;
var __name$12 = (target, value) => __defProp$12(target, "name", {
	value,
	configurable: true
});
var useInsertionEffect = import_react[" useInsertionEffect ".trim().toString()] || useLayoutEffect2;
function useControllableState({ prop, defaultProp, onChange = /* @__PURE__ */ __name$12(() => {}, "onChange"), caller }) {
	const [uncontrolledProp, setUncontrolledProp, onChangeRef] = useUncontrolledState({
		defaultProp,
		onChange
	});
	const isControlled = prop !== void 0;
	return [isControlled ? prop : uncontrolledProp, import_react.useCallback((nextValue) => {
		if (isControlled) {
			const value2 = isFunction$1(nextValue) ? nextValue(prop) : nextValue;
			if (value2 !== prop) onChangeRef.current?.(value2);
		} else setUncontrolledProp(nextValue);
	}, [
		isControlled,
		prop,
		setUncontrolledProp,
		onChangeRef
	])];
}
__name$12(useControllableState, "useControllableState");
function useUncontrolledState({ defaultProp, onChange }) {
	const [value, setValue] = import_react.useState(defaultProp);
	const prevValueRef = import_react.useRef(value);
	const onChangeRef = import_react.useRef(onChange);
	useInsertionEffect(() => {
		onChangeRef.current = onChange;
	}, [onChange]);
	import_react.useEffect(() => {
		if (prevValueRef.current !== value) {
			onChangeRef.current?.(value);
			prevValueRef.current = value;
		}
	}, [value, prevValueRef]);
	return [
		value,
		setValue,
		onChangeRef
	];
}
__name$12(useUncontrolledState, "useUncontrolledState");
function isFunction$1(value) {
	return typeof value === "function";
}
__name$12(isFunction$1, "isFunction");
var SYNC_STATE = Symbol("RADIX:SYNC_STATE");
function useControllableStateReducer(reducer, userArgs, initialArg, init) {
	const { prop: controlledState, defaultProp, onChange: onChangeProp, caller } = userArgs;
	const isControlled = controlledState !== void 0;
	const onChange = useEffectEvent(onChangeProp);
	const args = [{
		...initialArg,
		state: defaultProp
	}];
	if (init) args.push(init);
	const [internalState, dispatch] = import_react.useReducer((state2, action) => {
		if (action.type === SYNC_STATE) return {
			...state2,
			state: action.state
		};
		const next = reducer(state2, action);
		if (isControlled && !Object.is(next.state, state2.state)) onChange(next.state);
		return next;
	}, ...args);
	const uncontrolledState = internalState.state;
	const prevValueRef = import_react.useRef(uncontrolledState);
	import_react.useEffect(() => {
		if (prevValueRef.current !== uncontrolledState) {
			prevValueRef.current = uncontrolledState;
			if (!isControlled) onChange(uncontrolledState);
		}
	}, [
		uncontrolledState,
		prevValueRef,
		isControlled
	]);
	const state = import_react.useMemo(() => {
		if (controlledState !== void 0) return {
			...internalState,
			state: controlledState
		};
		return internalState;
	}, [internalState, controlledState]);
	import_react.useEffect(() => {
		if (isControlled && !Object.is(controlledState, internalState.state)) dispatch({
			type: SYNC_STATE,
			state: controlledState
		});
	}, [
		controlledState,
		internalState.state,
		isControlled
	]);
	return [state, dispatch];
}
__name$12(useControllableStateReducer, "useControllableStateReducer");
var __defProp$11 = Object.defineProperty;
var __name$11 = (target, value) => __defProp$11(target, "name", {
	value,
	configurable: true
});
function isFunction(value) {
	return !(!value || "[object Function]" !== {}.toString.call(value));
}
__name$11(isFunction, "isFunction");
function isPromiseLike(value) {
	return typeof value === "object" && value !== null && "then" in value;
}
__name$11(isPromiseLike, "isPromiseLike");
var __defProp$10 = Object.defineProperty;
var __name$10 = (target, value) => __defProp$10(target, "name", {
	value,
	configurable: true
});
var use$1 = import_react[" use ".trim().toString()];
var REACT_LAZY_TYPE = Symbol.for("react.lazy");
function isLazyComponent(element) {
	return element != null && typeof element === "object" && "$$typeof" in element && element.$$typeof === REACT_LAZY_TYPE && "_payload" in element && isPromiseLike(element._payload);
}
__name$10(isLazyComponent, "isLazyComponent");
function useUnwrappedLazy(value) {
	let unwrapped = value;
	while (isLazyComponent(unwrapped) && typeof use$1 === "function") unwrapped = use$1(unwrapped._payload);
	return unwrapped;
}
__name$10(useUnwrappedLazy, "useUnwrappedLazy");
var __defProp$9 = Object.defineProperty;
var __name$9 = (target, value) => __defProp$9(target, "name", {
	value,
	configurable: true
});
var use = import_react[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function createSlot(ownerName) {
	const Slot2 = import_react.forwardRef((props, forwardedRef) => {
		let { children, ...slotProps } = props;
		let slottableElement = null;
		let hasSlottable = false;
		const newChildren = [];
		children = useUnwrappedLazy(children);
		import_react.Children.forEach(children, (maybeSlottable) => {
			if (isSlottable(maybeSlottable)) {
				hasSlottable = true;
				const slottable = maybeSlottable;
				let child = "child" in slottable.props ? slottable.props.child : slottable.props.children;
				while (isLazyComponent(child) && typeof use === "function") child = use(child._payload);
				slottableElement = getSlottableElementFromSlottable(slottable, child);
				newChildren.push(slottableElement?.props?.children);
			} else newChildren.push(maybeSlottable);
		});
		if (slottableElement) slottableElement = import_react.cloneElement(slottableElement, void 0, newChildren);
		else if (!hasSlottable && import_react.Children.count(children) === 1 && import_react.isValidElement(children)) slottableElement = children;
		const slottableElementRef = slottableElement ? getElementRef$1(slottableElement) : void 0;
		const composedRef = useComposedRefs(forwardedRef, slottableElementRef);
		if (!slottableElement) {
			if (children || children === 0) throw new Error(hasSlottable ? createSlottableError(ownerName) : createSlotError(ownerName));
			return children;
		}
		const mergedProps = mergeProps(slotProps, slottableElement.props ?? {});
		if (slottableElement.type !== import_react.Fragment) mergedProps.ref = forwardedRef ? composedRef : slottableElementRef;
		return import_react.cloneElement(slottableElement, mergedProps);
	});
	Slot2.displayName = `${ownerName}.Slot`;
	return Slot2;
}
__name$9(createSlot, "createSlot");
var SLOTTABLE_IDENTIFIER = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function createSlottable(ownerName) {
	const Slottable2 = /* @__PURE__ */ __name$9((props) => "child" in props ? props.children(props.child) : props.children, "Slottable");
	Slottable2.displayName = `${ownerName}.Slottable`;
	Slottable2.__radixId = SLOTTABLE_IDENTIFIER;
	return Slottable2;
}
__name$9(createSlottable, "createSlottable");
var getSlottableElementFromSlottable = /* @__PURE__ */ __name$9((slottable, child) => {
	if ("child" in slottable.props) {
		if (!import_react.isValidElement(child)) return null;
		return import_react.cloneElement(child, void 0, slottable.props.children(child.props.children));
	}
	return import_react.isValidElement(child) ? child : null;
}, "getSlottableElementFromSlottable");
function mergeProps(slotProps, childProps) {
	const overrideProps = { ...childProps };
	for (const propName in childProps) {
		const slotPropValue = slotProps[propName];
		const childPropValue = childProps[propName];
		if (/^on[A-Z]/.test(propName)) {
			if (slotPropValue && childPropValue) overrideProps[propName] = (...args) => {
				const result = childPropValue(...args);
				slotPropValue(...args);
				return result;
			};
			else if (slotPropValue) overrideProps[propName] = slotPropValue;
		} else if (propName === "style") overrideProps[propName] = {
			...slotPropValue,
			...childPropValue
		};
		else if (propName === "className") overrideProps[propName] = [slotPropValue, childPropValue].filter(Boolean).join(" ");
		else if (propName === "aria-describedby") overrideProps[propName] = concatAriaDescribedby$1(childPropValue, slotPropValue);
	}
	return {
		...slotProps,
		...overrideProps
	};
}
__name$9(mergeProps, "mergeProps");
function getElementRef$1(element) {
	let getter = Object.getOwnPropertyDescriptor(element.props, "ref")?.get;
	let mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
	if (mayWarn) return element.ref;
	getter = Object.getOwnPropertyDescriptor(element, "ref")?.get;
	mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
	if (mayWarn) return element.props.ref;
	return element.props.ref || element.ref;
}
__name$9(getElementRef$1, "getElementRef");
function isSlottable(child) {
	return import_react.isValidElement(child) && typeof child.type === "function" && "__radixId" in child.type && child.type.__radixId === SLOTTABLE_IDENTIFIER;
}
__name$9(isSlottable, "isSlottable");
function concatAriaDescribedby$1(...values) {
	const ids = /* @__PURE__ */ new Set();
	for (const value of values) {
		if (typeof value !== "string") continue;
		for (const id of String(value).trim().split(/\s+/)) if (id) ids.add(id);
	}
	return ids.size > 0 ? Array.from(ids).join(" ") : void 0;
}
__name$9(concatAriaDescribedby$1, "concatAriaDescribedby");
var createSlotError = /* @__PURE__ */ __name$9((ownerName) => {
	return `${ownerName} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`;
}, "createSlotError");
var createSlottableError = /* @__PURE__ */ __name$9((ownerName) => {
	return `${ownerName} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`;
}, "createSlottableError");
var __defProp$8 = Object.defineProperty;
var __name$8 = (target, value) => __defProp$8(target, "name", {
	value,
	configurable: true
});
var Primitive = [
	"a",
	"button",
	"div",
	"form",
	"h2",
	"h3",
	"img",
	"input",
	"label",
	"li",
	"nav",
	"ol",
	"p",
	"select",
	"span",
	"svg",
	"ul"
].reduce((primitive, node) => {
	const Slot = /* @__PURE__ */ createSlot(`Primitive.${node}`);
	const Node = import_react.forwardRef((props, forwardedRef) => {
		const { asChild, ...primitiveProps } = props;
		const Comp = asChild ? Slot : node;
		if (typeof window !== "undefined") window[Symbol.for("radix-ui")] = true;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comp, {
			...primitiveProps,
			ref: forwardedRef
		});
	});
	Node.displayName = `Primitive.${node}`;
	return {
		...primitive,
		[node]: Node
	};
}, {});
function dispatchDiscreteCustomEvent(target, event) {
	if (target) import_react_dom.flushSync(() => target.dispatchEvent(event));
}
__name$8(dispatchDiscreteCustomEvent, "dispatchDiscreteCustomEvent");
var __defProp$7 = Object.defineProperty;
var __name$7 = (target, value) => __defProp$7(target, "name", {
	value,
	configurable: true
});
var useReactInsertionEffect = import_react[" useInsertionEffect ".trim().toString()];
function useCallbackRef(callback) {
	const callbackRef = import_react.useRef(callback);
	if (typeof useReactInsertionEffect === "function") useReactInsertionEffect(() => {
		callbackRef.current = callback;
	});
	else useLayoutEffect2(() => {
		callbackRef.current = callback;
	});
	return import_react.useMemo(() => ((...args) => callbackRef.current?.(...args)), []);
}
__name$7(useCallbackRef, "useCallbackRef");
var __defProp$6 = Object.defineProperty;
var __name$6 = (target, value) => __defProp$6(target, "name", {
	value,
	configurable: true
});
var CONTEXT_UPDATE = "dismissableLayer.update";
var POINTER_DOWN_OUTSIDE = "dismissableLayer.pointerDownOutside";
var FOCUS_OUTSIDE = "dismissableLayer.focusOutside";
var originalBodyPointerEvents;
var DismissableLayerContext = import_react.createContext({
	layers: /* @__PURE__ */ new Set(),
	layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
	branches: /* @__PURE__ */ new Set(),
	dismissableSurfaces: /* @__PURE__ */ new Set()
});
var DismissableLayer = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$6(function DismissableLayer2(props, forwardedRef) {
	const { disableOutsidePointerEvents = false, deferPointerDownOutside = false, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, onDismiss, ...layerProps } = props;
	const context = import_react.useContext(DismissableLayerContext);
	const [node, setNode] = import_react.useState(null);
	const ownerDocument = node?.ownerDocument ?? globalThis?.document;
	const [, force] = import_react.useState({});
	const composedRefs = useComposedRefs(forwardedRef, setNode);
	const layers = Array.from(context.layers);
	const [highestLayerWithOutsidePointerEventsDisabled] = [...context.layersWithOutsidePointerEventsDisabled].slice(-1);
	const highestLayerWithOutsidePointerEventsDisabledIndex = highestLayerWithOutsidePointerEventsDisabled ? layers.indexOf(highestLayerWithOutsidePointerEventsDisabled) : -1;
	const index = node ? layers.indexOf(node) : -1;
	const isBodyPointerEventsDisabled = context.layersWithOutsidePointerEventsDisabled.size > 0 || disableOutsidePointerEvents;
	const isPointerEventsEnabled = index >= highestLayerWithOutsidePointerEventsDisabledIndex;
	const isDeferredPointerDownOutsideRef = import_react.useRef(false);
	const pointerDownOutside = usePointerDownOutside((event) => {
		onPointerDownOutside?.(event);
		onInteractOutside?.(event);
		if (!event.defaultPrevented) onDismiss?.();
	}, {
		ownerDocument,
		deferPointerDownOutside,
		isDeferredPointerDownOutsideRef,
		dismissableSurfaces: context.dismissableSurfaces,
		shouldHandlePointerDownOutside: import_react.useCallback((target) => {
			if (!(target instanceof Node)) return false;
			const isPointerDownOnBranch = [...context.branches].some((branch) => branch.contains(target));
			return isPointerEventsEnabled && !isPointerDownOnBranch;
		}, [context.branches, isPointerEventsEnabled])
	});
	const focusOutside = useFocusOutside((event) => {
		if (deferPointerDownOutside && isDeferredPointerDownOutsideRef.current) return;
		const target = event.target;
		if ([...context.branches].some((branch) => branch.contains(target))) return;
		onFocusOutside?.(event);
		onInteractOutside?.(event);
		if (!event.defaultPrevented) onDismiss?.();
	}, ownerDocument);
	const isHighestLayer = node ? index === layers.length - 1 : false;
	const handleKeyDown = useCallbackRef((event) => {
		if (event.key !== "Escape") return;
		if (event.isComposing || event.keyCode === 229) return;
		onEscapeKeyDown?.(event);
		if (!event.defaultPrevented && onDismiss) {
			event.preventDefault();
			onDismiss();
		}
	});
	import_react.useEffect(() => {
		if (!isHighestLayer) return;
		ownerDocument.addEventListener("keydown", handleKeyDown, { capture: true });
		return () => ownerDocument.removeEventListener("keydown", handleKeyDown, { capture: true });
	}, [
		ownerDocument,
		isHighestLayer,
		handleKeyDown
	]);
	import_react.useEffect(() => {
		if (!node) return;
		if (disableOutsidePointerEvents) {
			if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
				originalBodyPointerEvents = ownerDocument.body.style.pointerEvents;
				ownerDocument.body.style.pointerEvents = "none";
			}
			context.layersWithOutsidePointerEventsDisabled.add(node);
		}
		context.layers.add(node);
		dispatchUpdate();
		return () => {
			if (disableOutsidePointerEvents) {
				context.layersWithOutsidePointerEventsDisabled.delete(node);
				if (context.layersWithOutsidePointerEventsDisabled.size === 0) ownerDocument.body.style.pointerEvents = originalBodyPointerEvents;
			}
		};
	}, [
		node,
		ownerDocument,
		disableOutsidePointerEvents,
		context
	]);
	import_react.useEffect(() => {
		return () => {
			if (!node) return;
			context.layers.delete(node);
			context.layersWithOutsidePointerEventsDisabled.delete(node);
			dispatchUpdate();
		};
	}, [node, context]);
	import_react.useEffect(() => {
		const handleUpdate = /* @__PURE__ */ __name$6(() => force({}), "handleUpdate");
		document.addEventListener(CONTEXT_UPDATE, handleUpdate);
		return () => document.removeEventListener(CONTEXT_UPDATE, handleUpdate);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.div, {
		...layerProps,
		ref: composedRefs,
		style: {
			pointerEvents: isBodyPointerEventsDisabled ? isPointerEventsEnabled ? "auto" : "none" : void 0,
			...props.style
		},
		onFocusCapture: composeEventHandlers(props.onFocusCapture, focusOutside.onFocusCapture),
		onBlurCapture: composeEventHandlers(props.onBlurCapture, focusOutside.onBlurCapture),
		onPointerDownCapture: composeEventHandlers(props.onPointerDownCapture, pointerDownOutside.onPointerDownCapture)
	});
}, "DismissableLayer"));
var NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS = /* @__PURE__ */ __name$6(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function useDismissableLayerSurface() {
	const context = import_react.useContext(DismissableLayerContext);
	const [node, setNode] = import_react.useState(null);
	import_react.useEffect(() => {
		if (!node) return;
		context.dismissableSurfaces.add(node);
		node.addEventListener("click", NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS);
		return () => {
			context.dismissableSurfaces.delete(node);
			node.removeEventListener("click", NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS);
		};
	}, [node, context.dismissableSurfaces]);
	return setNode;
}
__name$6(useDismissableLayerSurface, "useDismissableLayerSurface");
var IS_TRUE = /* @__PURE__ */ __name$6(() => true, "IS_TRUE");
function usePointerDownOutside(onPointerDownOutside, args) {
	const { ownerDocument = globalThis?.document, deferPointerDownOutside = false, isDeferredPointerDownOutsideRef, dismissableSurfaces, shouldHandlePointerDownOutside = IS_TRUE } = args;
	const handlePointerDownOutside = useCallbackRef(onPointerDownOutside);
	const isPointerInsideReactTreeRef = import_react.useRef(false);
	const isPointerDownOutsideRef = import_react.useRef(false);
	const interceptedOutsideInteractionEventsRef = import_react.useRef(/* @__PURE__ */ new Map());
	const handleClickRef = import_react.useRef((_event) => {});
	import_react.useEffect(() => {
		let isListening = true;
		const timers = /* @__PURE__ */ new Set();
		function resetOutsideInteraction() {
			isPointerDownOutsideRef.current = false;
			isDeferredPointerDownOutsideRef.current = false;
			interceptedOutsideInteractionEventsRef.current.clear();
		}
		__name$6(resetOutsideInteraction, "resetOutsideInteraction");
		function isOutsideInteractionIntercepted() {
			return Array.from(interceptedOutsideInteractionEventsRef.current.values()).some(Boolean);
		}
		__name$6(isOutsideInteractionIntercepted, "isOutsideInteractionIntercepted");
		function handleInteractionCapture(event) {
			if (!isPointerDownOutsideRef.current) return;
			const target = event.target;
			if (!(target instanceof Node && [...dismissableSurfaces].some((surface) => surface.contains(target)))) interceptedOutsideInteractionEventsRef.current.set(event.type, true);
			if (event.type === "click") {
				const timerId2 = window.setTimeout(() => {
					timers.delete(timerId2);
					if (isPointerDownOutsideRef.current) handleClickRef.current(event);
				}, 0);
				timers.add(timerId2);
			}
		}
		__name$6(handleInteractionCapture, "handleInteractionCapture");
		function handleInteractionBubble(event) {
			if (isPointerDownOutsideRef.current) interceptedOutsideInteractionEventsRef.current.set(event.type, false);
		}
		__name$6(handleInteractionBubble, "handleInteractionBubble");
		const handlePointerDown = /* @__PURE__ */ __name$6((event) => {
			if (event.target && !isPointerInsideReactTreeRef.current) {
				let handleAndDispatchPointerDownOutsideEvent2 = function() {
					ownerDocument.removeEventListener("click", handleClickRef.current);
					const wasOutsideInteractionIntercepted = isOutsideInteractionIntercepted();
					resetOutsideInteraction();
					if (!wasOutsideInteractionIntercepted) handleAndDispatchCustomEvent(POINTER_DOWN_OUTSIDE, handlePointerDownOutside, eventDetail, { discrete: true });
				};
				__name$6(handleAndDispatchPointerDownOutsideEvent2, "handleAndDispatchPointerDownOutsideEvent");
				if (!shouldHandlePointerDownOutside(event.target)) {
					ownerDocument.removeEventListener("click", handleClickRef.current);
					resetOutsideInteraction();
					isPointerInsideReactTreeRef.current = false;
					return;
				}
				const eventDetail = { originalEvent: event };
				isPointerDownOutsideRef.current = true;
				isDeferredPointerDownOutsideRef.current = deferPointerDownOutside && event.button === 0;
				interceptedOutsideInteractionEventsRef.current.clear();
				if (!deferPointerDownOutside || event.button !== 0) handleAndDispatchPointerDownOutsideEvent2();
				else {
					ownerDocument.removeEventListener("click", handleClickRef.current);
					handleClickRef.current = (event2) => {
						if (event2.isTrusted) {
							handleAndDispatchPointerDownOutsideEvent2();
							return;
						}
						queueMicrotask(() => {
							if (isListening && isPointerDownOutsideRef.current) handleAndDispatchPointerDownOutsideEvent2();
						});
					};
					ownerDocument.addEventListener("click", handleClickRef.current, { once: true });
				}
			} else {
				ownerDocument.removeEventListener("click", handleClickRef.current);
				resetOutsideInteraction();
			}
			isPointerInsideReactTreeRef.current = false;
		}, "handlePointerDown");
		const outsideInteractionEvents = [
			"pointerup",
			"mousedown",
			"mouseup",
			"touchstart",
			"touchend",
			"click"
		];
		for (const eventName of outsideInteractionEvents) {
			ownerDocument.addEventListener(eventName, handleInteractionCapture, true);
			ownerDocument.addEventListener(eventName, handleInteractionBubble);
		}
		const timerId = window.setTimeout(() => {
			timers.delete(timerId);
			ownerDocument.addEventListener("pointerdown", handlePointerDown);
		}, 0);
		timers.add(timerId);
		return () => {
			isListening = false;
			resetOutsideInteraction();
			for (const timerId2 of timers) window.clearTimeout(timerId2);
			ownerDocument.removeEventListener("pointerdown", handlePointerDown);
			ownerDocument.removeEventListener("click", handleClickRef.current);
			for (const eventName of outsideInteractionEvents) {
				ownerDocument.removeEventListener(eventName, handleInteractionCapture, true);
				ownerDocument.removeEventListener(eventName, handleInteractionBubble);
			}
		};
	}, [
		ownerDocument,
		handlePointerDownOutside,
		deferPointerDownOutside,
		isDeferredPointerDownOutsideRef,
		dismissableSurfaces,
		shouldHandlePointerDownOutside
	]);
	return { onPointerDownCapture: /* @__PURE__ */ __name$6(() => isPointerInsideReactTreeRef.current = true, "onPointerDownCapture") };
}
__name$6(usePointerDownOutside, "usePointerDownOutside");
function useFocusOutside(onFocusOutside, ownerDocument = globalThis?.document) {
	const handleFocusOutside = useCallbackRef(onFocusOutside);
	const isFocusInsideReactTreeRef = import_react.useRef(false);
	import_react.useEffect(() => {
		const handleFocus = /* @__PURE__ */ __name$6((event) => {
			if (event.target && !isFocusInsideReactTreeRef.current) handleAndDispatchCustomEvent(FOCUS_OUTSIDE, handleFocusOutside, { originalEvent: event }, { discrete: false });
		}, "handleFocus");
		ownerDocument.addEventListener("focusin", handleFocus);
		return () => ownerDocument.removeEventListener("focusin", handleFocus);
	}, [ownerDocument, handleFocusOutside]);
	return {
		onFocusCapture: /* @__PURE__ */ __name$6(() => isFocusInsideReactTreeRef.current = true, "onFocusCapture"),
		onBlurCapture: /* @__PURE__ */ __name$6(() => isFocusInsideReactTreeRef.current = false, "onBlurCapture")
	};
}
__name$6(useFocusOutside, "useFocusOutside");
function dispatchUpdate() {
	const event = new CustomEvent(CONTEXT_UPDATE);
	document.dispatchEvent(event);
}
__name$6(dispatchUpdate, "dispatchUpdate");
function handleAndDispatchCustomEvent(name, handler, detail, { discrete }) {
	const target = detail.originalEvent.target;
	const event = new CustomEvent(name, {
		bubbles: false,
		cancelable: true,
		detail
	});
	if (handler) target.addEventListener(name, handler, { once: true });
	if (discrete) dispatchDiscreteCustomEvent(target, event);
	else target.dispatchEvent(event);
}
__name$6(handleAndDispatchCustomEvent, "handleAndDispatchCustomEvent");
var __defProp$5 = Object.defineProperty;
var __name$5 = (target, value) => __defProp$5(target, "name", {
	value,
	configurable: true
});
var AUTOFOCUS_ON_MOUNT = "focusScope.autoFocusOnMount";
var AUTOFOCUS_ON_UNMOUNT = "focusScope.autoFocusOnUnmount";
var EVENT_OPTIONS = {
	bubbles: false,
	cancelable: true
};
var FocusScope = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$5(function FocusScope2(props, forwardedRef) {
	const { loop = false, trapped = false, branches, onMountAutoFocus: onMountAutoFocusProp, onUnmountAutoFocus: onUnmountAutoFocusProp, ...scopeProps } = props;
	const [container, setContainer] = import_react.useState(null);
	const onMountAutoFocus = useCallbackRef(onMountAutoFocusProp);
	const onUnmountAutoFocus = useCallbackRef(onUnmountAutoFocusProp);
	const lastFocusedElementRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, setContainer);
	const branchesRef = import_react.useRef(branches);
	import_react.useEffect(() => {
		branchesRef.current = branches;
	});
	const isTargetInScope = import_react.useCallback((target) => {
		if (!target) return false;
		if (container?.contains(target)) return true;
		const branches2 = branchesRef.current;
		if (!branches2) return false;
		return branches2.some((branch) => branch.contains(target));
	}, [container]);
	const focusScope = import_react.useRef({
		paused: false,
		pause() {
			this.paused = true;
		},
		resume() {
			this.paused = false;
		}
	}).current;
	import_react.useEffect(() => {
		if (!trapped) return;
		function handleFocusIn(event) {
			if (focusScope.paused || !container) return;
			const target = event.target;
			if (isTargetInScope(target)) lastFocusedElementRef.current = target;
			else focus(lastFocusedElementRef.current, { select: true });
		}
		__name$5(handleFocusIn, "handleFocusIn");
		function handleFocusOut(event) {
			if (focusScope.paused || !container) return;
			const relatedTarget = event.relatedTarget;
			if (relatedTarget === null) return;
			if (!isTargetInScope(relatedTarget)) focus(lastFocusedElementRef.current, { select: true });
		}
		__name$5(handleFocusOut, "handleFocusOut");
		function handleMutations(mutations) {
			if (document.activeElement !== document.body) return;
			if (isTargetInScope(lastFocusedElementRef.current)) return;
			for (const mutation of mutations) if (mutation.removedNodes.length > 0) {
				focus(container);
				return;
			}
		}
		__name$5(handleMutations, "handleMutations");
		document.addEventListener("focusin", handleFocusIn);
		document.addEventListener("focusout", handleFocusOut);
		const mutationObserver = new MutationObserver(handleMutations);
		if (container) mutationObserver.observe(container, {
			childList: true,
			subtree: true
		});
		return () => {
			document.removeEventListener("focusin", handleFocusIn);
			document.removeEventListener("focusout", handleFocusOut);
			mutationObserver.disconnect();
		};
	}, [
		trapped,
		container,
		focusScope.paused,
		isTargetInScope
	]);
	import_react.useEffect(() => {
		if (container) {
			focusScopesStack.add(focusScope);
			const previouslyFocusedElement = document.activeElement;
			if (!container.contains(previouslyFocusedElement)) {
				const mountEvent = new CustomEvent(AUTOFOCUS_ON_MOUNT, EVENT_OPTIONS);
				container.addEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
				container.dispatchEvent(mountEvent);
				if (!mountEvent.defaultPrevented) {
					focusFirst(removeLinks(getTabbableCandidates(container)), { select: true });
					if (document.activeElement === previouslyFocusedElement) focus(container);
				}
			}
			return () => {
				container.removeEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
				const ownerDocument = container.ownerDocument;
				const UnmountEvent = CustomEvent;
				setTimeout(() => {
					const unmountEvent = new UnmountEvent(AUTOFOCUS_ON_UNMOUNT, EVENT_OPTIONS);
					container.addEventListener(AUTOFOCUS_ON_UNMOUNT, onUnmountAutoFocus);
					container.dispatchEvent(unmountEvent);
					if (!unmountEvent.defaultPrevented) focus(previouslyFocusedElement ?? ownerDocument.body, { select: true });
					container.removeEventListener(AUTOFOCUS_ON_UNMOUNT, onUnmountAutoFocus);
					focusScopesStack.remove(focusScope);
				}, 0);
			};
		}
	}, [
		container,
		onMountAutoFocus,
		onUnmountAutoFocus,
		focusScope
	]);
	const handleKeyDown = import_react.useCallback((event) => {
		if (!loop && !trapped) return;
		if (focusScope.paused) return;
		if (event.nativeEvent.isComposing || event.keyCode === 229) return;
		const isTabKey = event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey;
		const focusedElement = document.activeElement;
		if (isTabKey && focusedElement) {
			const container2 = event.currentTarget;
			const [first, last] = getTabbableEdges(container2);
			if (!(first && last)) {
				if (focusedElement === container2) event.preventDefault();
			} else if (!event.shiftKey && focusedElement === last) {
				event.preventDefault();
				if (loop) focus(first, { select: true });
			} else if (event.shiftKey && focusedElement === first) {
				event.preventDefault();
				if (loop) focus(last, { select: true });
			}
		}
	}, [
		loop,
		trapped,
		focusScope.paused
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.div, {
		tabIndex: -1,
		...scopeProps,
		ref: composedRefs,
		onKeyDown: handleKeyDown
	});
}, "FocusScope"));
var FocusScopeBranchContext = import_react.createContext(null);
function FocusScopeBranchProvider({ registry, children }) {
	if (!registry) return children;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FocusScopeBranchContext.Provider, {
		value: registry,
		children
	});
}
__name$5(FocusScopeBranchProvider, "FocusScopeBranchProvider");
function useFocusScopeBranchRegistry() {
	const [nodes, setNodes] = import_react.useState([]);
	return {
		nodes,
		registry: import_react.useMemo(() => ({
			add: /* @__PURE__ */ __name$5((node) => setNodes((prev) => prev.includes(node) ? prev : [...prev, node]), "add"),
			remove: /* @__PURE__ */ __name$5((node) => setNodes((prev) => prev.filter((current) => current !== node)), "remove")
		}), [])
	};
}
__name$5(useFocusScopeBranchRegistry, "useFocusScopeBranchRegistry");
function useFocusScopeBranch(node) {
	const registry = import_react.useContext(FocusScopeBranchContext);
	import_react.useEffect(() => {
		if (!node || !registry) return;
		registry.add(node);
		return () => registry.remove(node);
	}, [node, registry]);
}
__name$5(useFocusScopeBranch, "useFocusScopeBranch");
function focusFirst(candidates, { select = false } = {}) {
	const previouslyFocusedElement = document.activeElement;
	for (const candidate of candidates) {
		focus(candidate, { select });
		if (document.activeElement !== previouslyFocusedElement) return;
	}
}
__name$5(focusFirst, "focusFirst");
function getTabbableEdges(container) {
	const candidates = getTabbableCandidates(container);
	return [findVisible(candidates, container), findVisible(candidates.reverse(), container)];
}
__name$5(getTabbableEdges, "getTabbableEdges");
function getTabbableCandidates(container) {
	const nodes = [];
	const walker = container.ownerDocument.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, { acceptNode: /* @__PURE__ */ __name$5((node) => {
		const isHiddenInput = node.tagName === "INPUT" && node.type === "hidden";
		if (node.disabled || node.hidden || isHiddenInput) return NodeFilter.FILTER_SKIP;
		return node.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	while (walker.nextNode()) nodes.push(walker.currentNode);
	return nodes;
}
__name$5(getTabbableCandidates, "getTabbableCandidates");
function findVisible(elements, container) {
	const canUseCheckVisibility = typeof container.checkVisibility === "function" && container.checkVisibility({ checkVisibilityCSS: true });
	for (const element of elements) if (!(canUseCheckVisibility ? !element.checkVisibility({ checkVisibilityCSS: true }) : isHidden(element, { upTo: container }))) return element;
}
__name$5(findVisible, "findVisible");
function isHidden(node, { upTo }) {
	if (getComputedStyle(node).visibility === "hidden") return true;
	while (node) {
		if (upTo !== void 0 && node === upTo) return false;
		if (getComputedStyle(node).display === "none") return true;
		node = node.parentElement;
	}
	return false;
}
__name$5(isHidden, "isHidden");
function isSelectableInput(element) {
	return element.tagName === "INPUT" && typeof element.select === "function";
}
__name$5(isSelectableInput, "isSelectableInput");
function focus(element, { select = false } = {}) {
	if (element && element.focus) {
		const previouslyFocusedElement = (element.ownerDocument ?? document).activeElement;
		element.focus({ preventScroll: true });
		if (element !== previouslyFocusedElement && isSelectableInput(element) && select) element.select();
	}
}
__name$5(focus, "focus");
var focusScopesStack = createFocusScopesStack();
function createFocusScopesStack() {
	let stack = [];
	return {
		add(focusScope) {
			const activeFocusScope = stack[0];
			if (focusScope !== activeFocusScope) activeFocusScope?.pause();
			stack = arrayRemove(stack, focusScope);
			stack.unshift(focusScope);
		},
		remove(focusScope) {
			stack = arrayRemove(stack, focusScope);
			stack[0]?.resume();
		}
	};
}
__name$5(createFocusScopesStack, "createFocusScopesStack");
function arrayRemove(array, item) {
	const updatedArray = [...array];
	const index = updatedArray.indexOf(item);
	if (index !== -1) updatedArray.splice(index, 1);
	return updatedArray;
}
__name$5(arrayRemove, "arrayRemove");
function removeLinks(items) {
	return items.filter((item) => item.tagName !== "A");
}
__name$5(removeLinks, "removeLinks");
var __defProp$4 = Object.defineProperty;
var __name$4 = (target, value) => __defProp$4(target, "name", {
	value,
	configurable: true
});
var Portal = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$4(function Portal2(props, forwardedRef) {
	const { container: containerProp, ...portalProps } = props;
	const [mounted, setMounted] = import_react.useState(false);
	useLayoutEffect2(() => setMounted(true), []);
	const container = containerProp || mounted && globalThis?.document?.body;
	return container ? import_react_dom.createPortal(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.div, {
		...portalProps,
		ref: forwardedRef
	}), container) : null;
}, "Portal"));
var __defProp$3 = Object.defineProperty;
var __name$3 = (target, value) => __defProp$3(target, "name", {
	value,
	configurable: true
});
function useStateMachine(initialState, machine) {
	return import_react.useReducer((state, event) => {
		return machine[state][event] ?? state;
	}, initialState);
}
__name$3(useStateMachine, "useStateMachine");
var Presence = /* @__PURE__ */ __name$3((props) => {
	const { present, children } = props;
	const presence = usePresence(present);
	const child = typeof children === "function" ? children({ present: presence.isPresent }) : import_react.Children.only(children);
	const ref = useStableComposedRefs(presence.ref, getElementRef(child));
	return typeof children === "function" || presence.isPresent ? import_react.cloneElement(child, { ref }) : null;
}, "Presence");
function usePresence(present) {
	const [node, setNode] = import_react.useState();
	const stylesRef = import_react.useRef(null);
	const prevPresentRef = import_react.useRef(present);
	const prevAnimationNameRef = import_react.useRef("none");
	const mountAnimationNameRef = import_react.useRef(void 0);
	const [state, send] = useStateMachine(present ? "mounted" : "unmounted", {
		mounted: {
			UNMOUNT: "unmounted",
			ANIMATION_OUT: "unmountSuspended"
		},
		unmountSuspended: {
			MOUNT: "mounted",
			ANIMATION_END: "unmounted"
		},
		unmounted: { MOUNT: "mounted" }
	});
	import_react.useEffect(() => {
		if (state === "mounted") {
			prevAnimationNameRef.current = mountAnimationNameRef.current ?? getAnimationName(stylesRef.current);
			mountAnimationNameRef.current = void 0;
		} else prevAnimationNameRef.current = "none";
	}, [state]);
	useLayoutEffect2(() => {
		const styles = stylesRef.current;
		const wasPresent = prevPresentRef.current;
		if (wasPresent !== present) {
			const prevAnimationName = prevAnimationNameRef.current;
			const currentAnimationName = getAnimationName(styles);
			if (present) {
				mountAnimationNameRef.current = currentAnimationName;
				send("MOUNT");
			} else if (currentAnimationName === "none" || styles?.display === "none") send("UNMOUNT");
			else if (wasPresent && prevAnimationName !== currentAnimationName) send("ANIMATION_OUT");
			else send("UNMOUNT");
			prevPresentRef.current = present;
		}
	}, [present, send]);
	useLayoutEffect2(() => {
		if (node) {
			let timeoutId;
			const ownerWindow = node.ownerDocument.defaultView ?? window;
			const handleAnimationEnd = /* @__PURE__ */ __name$3((event) => {
				const isCurrentAnimation = getAnimationName(stylesRef.current).includes(CSS.escape(event.animationName));
				if (event.target === node && isCurrentAnimation) {
					send("ANIMATION_END");
					if (!prevPresentRef.current) {
						const currentFillMode = node.style.animationFillMode;
						node.style.animationFillMode = "forwards";
						timeoutId = ownerWindow.setTimeout(() => {
							if (node.style.animationFillMode === "forwards") node.style.animationFillMode = currentFillMode;
						});
					}
				}
			}, "handleAnimationEnd");
			const handleAnimationStart = /* @__PURE__ */ __name$3((event) => {
				if (event.target === node) prevAnimationNameRef.current = getAnimationName(stylesRef.current);
			}, "handleAnimationStart");
			node.addEventListener("animationstart", handleAnimationStart);
			node.addEventListener("animationcancel", handleAnimationEnd);
			node.addEventListener("animationend", handleAnimationEnd);
			return () => {
				ownerWindow.clearTimeout(timeoutId);
				node.removeEventListener("animationstart", handleAnimationStart);
				node.removeEventListener("animationcancel", handleAnimationEnd);
				node.removeEventListener("animationend", handleAnimationEnd);
			};
		} else send("ANIMATION_END");
	}, [node, send]);
	return {
		isPresent: ["mounted", "unmountSuspended"].includes(state),
		ref: import_react.useCallback((node2) => {
			if (node2) {
				const styles = getComputedStyle(node2);
				stylesRef.current = styles;
				mountAnimationNameRef.current = getAnimationName(styles);
			} else stylesRef.current = null;
			setNode(node2);
		}, [])
	};
}
__name$3(usePresence, "usePresence");
function setRef(ref, value) {
	if (typeof ref === "function") return ref(value);
	else if (ref !== null && ref !== void 0) ref.current = value;
}
__name$3(setRef, "setRef");
function useStableComposedRefs(...refs) {
	const refsRef = import_react.useRef(refs);
	refsRef.current = refs;
	return import_react.useCallback((node) => {
		const currentRefs = refsRef.current;
		let hasCleanup = false;
		const cleanups = currentRefs.map((ref) => {
			const cleanup = setRef(ref, node);
			if (!hasCleanup && typeof cleanup === "function") hasCleanup = true;
			return cleanup;
		});
		if (hasCleanup) return () => {
			for (let i = 0; i < cleanups.length; i++) {
				const cleanup = cleanups[i];
				if (typeof cleanup === "function") cleanup();
				else setRef(currentRefs[i], null);
			}
		};
	}, []);
}
__name$3(useStableComposedRefs, "useStableComposedRefs");
function getAnimationName(styles) {
	return styles?.animationName || "none";
}
__name$3(getAnimationName, "getAnimationName");
function getElementRef(element) {
	let getter = Object.getOwnPropertyDescriptor(element.props, "ref")?.get;
	let mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
	if (mayWarn) return element.ref;
	getter = Object.getOwnPropertyDescriptor(element, "ref")?.get;
	mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
	if (mayWarn) return element.props.ref;
	return element.props.ref || element.ref;
}
__name$3(getElementRef, "getElementRef");
var __defProp$2 = Object.defineProperty;
var __name$2 = (target, value) => __defProp$2(target, "name", {
	value,
	configurable: true
});
var count = 0;
var guards = null;
function FocusGuards(props) {
	useFocusGuards();
	return props.children;
}
__name$2(FocusGuards, "FocusGuards");
function useFocusGuards() {
	import_react.useEffect(() => {
		if (!guards) guards = {
			start: createFocusGuard(),
			end: createFocusGuard()
		};
		const { start, end } = guards;
		if (document.body.firstElementChild !== start) document.body.insertAdjacentElement("afterbegin", start);
		if (document.body.lastElementChild !== end) document.body.insertAdjacentElement("beforeend", end);
		count++;
		return () => {
			if (count === 1) {
				guards?.start.remove();
				guards?.end.remove();
				guards = null;
			}
			count = Math.max(0, count - 1);
		};
	}, []);
}
__name$2(useFocusGuards, "useFocusGuards");
function createFocusGuard() {
	const element = document.createElement("span");
	element.setAttribute("data-radix-focus-guard", "");
	element.tabIndex = 0;
	element.style.outline = "none";
	element.style.opacity = "0";
	element.style.position = "fixed";
	element.style.pointerEvents = "none";
	return element;
}
__name$2(createFocusGuard, "createFocusGuard");
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
var counterMap = /* @__PURE__ */ new WeakMap();
var uncontrolledNodes = /* @__PURE__ */ new WeakMap();
var lockCount = 0;
var markerMap = /* @__PURE__ */ new Map();
var SKIPPED_ELEMENTS = /* @__PURE__ */ new Set([
	"link",
	"meta",
	"noscript",
	"script",
	"style",
	"template"
]);
function unwrapHost(node) {
	return node && (node.host || unwrapHost(node.parentNode));
}
__name$1(unwrapHost, "unwrapHost");
function correctTargets(parent, targets) {
	const correctedTargets = /* @__PURE__ */ new Set();
	for (const target of targets) if (parent.contains(target)) correctedTargets.add(target);
	else {
		const correctedTarget = unwrapHost(target);
		if (correctedTarget && parent.contains(correctedTarget)) correctedTargets.add(correctedTarget);
	}
	return correctedTargets;
}
__name$1(correctTargets, "correctTargets");
function applyAttributeToOthers(originalTargets, parentNode, markerName, controlAttribute) {
	const targets = correctTargets(parentNode, originalTargets);
	const additionalTargets = parentNode.querySelectorAll("[aria-live]");
	for (const target of additionalTargets) targets.add(target);
	let markerCounter = markerMap.get(markerName);
	if (!markerCounter) {
		markerCounter = /* @__PURE__ */ new WeakMap();
		markerMap.set(markerName, markerCounter);
	}
	const hiddenNodes = /* @__PURE__ */ new Set();
	const elementsToKeep = /* @__PURE__ */ new Set();
	const elementsToStop = new Set(targets);
	targets.forEach(keep);
	deep(parentNode);
	elementsToKeep.clear();
	lockCount++;
	return () => {
		for (const node of hiddenNodes) {
			const counterValue = counterMap.get(node) - 1;
			const markerValue = markerCounter.get(node) - 1;
			counterMap.set(node, counterValue);
			markerCounter.set(node, markerValue);
			if (!counterValue) {
				if (!uncontrolledNodes.has(node)) node.removeAttribute(controlAttribute);
				uncontrolledNodes.delete(node);
			}
			if (!markerValue) node.removeAttribute(markerName);
		}
		lockCount--;
		if (!lockCount) {
			counterMap = /* @__PURE__ */ new WeakMap();
			uncontrolledNodes = /* @__PURE__ */ new WeakMap();
			markerMap.clear();
		}
	};
	function keep(el) {
		if (!el || elementsToKeep.has(el)) return;
		elementsToKeep.add(el);
		keep(el.parentNode);
	}
	function deep(parent) {
		if (!parent || elementsToStop.has(parent)) return;
		for (const node of parent.children) {
			if (SKIPPED_ELEMENTS.has(node.localName)) continue;
			if (elementsToKeep.has(node)) deep(node);
			else try {
				const attr = node.getAttribute(controlAttribute);
				const alreadyHidden = controlAttribute === "inert" ? attr !== null : attr !== null && attr !== "false";
				const counterValue = (counterMap.get(node) || 0) + 1;
				const markerValue = (markerCounter?.get(node) || 0) + 1;
				counterMap.set(node, counterValue);
				markerCounter?.set(node, markerValue);
				hiddenNodes.add(node);
				if (counterValue === 1 && alreadyHidden) uncontrolledNodes.set(node, true);
				if (markerValue === 1) node.setAttribute(markerName, "true");
				if (!alreadyHidden) node.setAttribute(controlAttribute, "true");
			} catch (e) {}
		}
	}
}
__name$1(applyAttributeToOthers, "applyAttributeToOthers");
function hideOthers(originalTargets, parentNode, markerName = "data-aria-hidden") {
	return applyAttributeToOthers(originalTargets, parentNode, markerName, "aria-hidden");
}
__name$1(hideOthers, "hideOthers");
function inertOthers(originalTargets, parentNode, markerName = "data-inert-ed") {
	return applyAttributeToOthers(originalTargets, parentNode, markerName, "inert");
}
__name$1(inertOthers, "inertOthers");
function supportsInert() {
	return typeof HTMLElement !== "undefined" && HTMLElement.prototype.hasOwnProperty("inert");
}
__name$1(supportsInert, "supportsInert");
function suppressOthers(originalTargets, parentNode, markerName = "data-suppressed") {
	return (supportsInert() ? inertOthers : hideOthers)(originalTargets, parentNode, markerName);
}
__name$1(suppressOthers, "suppressOthers");
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var DIALOG_NAME = "Dialog";
var [createDialogContext, createDialogScope] = /* @__PURE__ */ createContextScope(DIALOG_NAME);
var [DialogProvider, useDialogContext] = createDialogContext(DIALOG_NAME);
var Dialog$1 = /* @__PURE__ */ __name((props) => {
	const { __scopeDialog, children, open: openProp, defaultOpen, onOpenChange, modal = true } = props;
	const triggerRef = import_react.useRef(null);
	const contentRef = import_react.useRef(null);
	const { nodes: branchNodes, registry: branchRegistry } = useFocusScopeBranchRegistry();
	const [open, setOpen] = useControllableState({
		prop: openProp,
		defaultProp: defaultOpen ?? false,
		onChange: onOpenChange,
		caller: DIALOG_NAME
	});
	const defaultTitleId = useId();
	const defaultContentId = useId();
	const [titleId, setTitleId] = import_react.useState(defaultTitleId);
	const [contentId, setContentId] = import_react.useState(defaultContentId);
	const [descriptionIds, setDescriptionIds] = import_react.useState(() => /* @__PURE__ */ new Set());
	const [titleCount, setTitleCount] = import_react.useState(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogProvider, {
		scope: __scopeDialog,
		triggerRef,
		contentRef,
		contentId: contentId || defaultContentId,
		setContentId,
		titleId: titleId || defaultTitleId,
		setTitleId,
		descriptionIds,
		setDescriptionIds,
		titlePresent: titleCount > 0,
		descriptionPresent: descriptionIds.size > 0,
		setTitleCount,
		open,
		onOpenChange: setOpen,
		onOpenToggle: import_react.useCallback(() => setOpen((prevOpen) => !prevOpen), [setOpen]),
		modal,
		branchNodes,
		branchRegistry,
		children
	});
}, "Dialog");
var TRIGGER_NAME = "DialogTrigger";
var DialogTrigger$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogTrigger2(props, forwardedRef) {
	const { __scopeDialog, ...triggerProps } = props;
	const context = useDialogContext(TRIGGER_NAME, __scopeDialog);
	const composedTriggerRef = useComposedRefs(forwardedRef, context.triggerRef);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.button, {
		type: "button",
		"aria-haspopup": "dialog",
		"aria-expanded": context.open,
		"aria-controls": context.open ? context.contentId : void 0,
		"data-state": getState(context.open),
		...triggerProps,
		ref: composedTriggerRef,
		onClick: composeEventHandlers(props.onClick, context.onOpenToggle)
	});
}, "DialogTrigger"));
var PORTAL_NAME = "DialogPortal";
var [PortalProvider, usePortalContext] = createDialogContext(PORTAL_NAME, { forceMount: void 0 });
var DialogPortal = /* @__PURE__ */ __name((props) => {
	const { __scopeDialog, forceMount, children, container } = props;
	const context = useDialogContext(PORTAL_NAME, __scopeDialog);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalProvider, {
		scope: __scopeDialog,
		forceMount,
		children: import_react.Children.map(children, (child) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presence, {
			present: forceMount || context.open,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal, {
				asChild: true,
				container,
				children: child
			})
		}))
	});
}, "DialogPortal");
var OVERLAY_NAME = "DialogOverlay";
var DialogOverlay = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogOverlay2(props, forwardedRef) {
	const portalContext = usePortalContext(OVERLAY_NAME, props.__scopeDialog);
	const { forceMount = portalContext.forceMount, ...overlayProps } = props;
	const context = useDialogContext(OVERLAY_NAME, props.__scopeDialog);
	return context.modal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presence, {
		present: forceMount || context.open,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlayImpl, {
			...overlayProps,
			ref: forwardedRef
		})
	}) : null;
}, "DialogOverlay"));
var Slot = /* @__PURE__ */ createSlot("DialogOverlay.RemoveScroll");
var DialogOverlayImpl = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogOverlayImpl2(props, forwardedRef) {
	const { __scopeDialog, ...overlayProps } = props;
	const context = useDialogContext(OVERLAY_NAME, __scopeDialog);
	const composedRefs = useComposedRefs(forwardedRef, useDismissableLayerSurface());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReactRemoveScroll, {
		as: Slot,
		allowPinchZoom: true,
		shards: import_react.useMemo(() => [context.contentRef, ...context.branchNodes.map((node) => ({ current: node }))], [context.contentRef, context.branchNodes]),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.div, {
			"data-state": getState(context.open),
			...overlayProps,
			ref: composedRefs,
			style: {
				pointerEvents: "auto",
				...overlayProps.style
			}
		})
	});
}, "DialogOverlayImpl"));
var CONTENT_NAME = "DialogContent";
var DialogContent$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogContent2(props, forwardedRef) {
	const portalContext = usePortalContext(CONTENT_NAME, props.__scopeDialog);
	const { forceMount = portalContext.forceMount, ...contentProps } = props;
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presence, {
		present: forceMount || context.open,
		children: context.modal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContentModal, {
			...contentProps,
			ref: forwardedRef
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContentNonModal, {
			...contentProps,
			ref: forwardedRef
		})
	});
}, "DialogContent"));
var DialogContentModal = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogContentModal2(props, forwardedRef) {
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	const contentRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, context.contentRef, contentRef);
	import_react.useEffect(() => {
		const content = contentRef.current;
		if (content) {
			const ownerDocument = content.ownerDocument;
			return hideOthers(/* @__PURE__ */ new Set([content]), ownerDocument.body);
		}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContentImpl, {
		...props,
		ref: composedRefs,
		trapFocus: context.open,
		disableOutsidePointerEvents: context.open,
		onCloseAutoFocus: composeEventHandlers(props.onCloseAutoFocus, (event) => {
			event.preventDefault();
			context.triggerRef.current?.focus();
		}),
		onPointerDownOutside: composeEventHandlers(props.onPointerDownOutside, (event) => {
			const originalEvent = event.detail.originalEvent;
			const ctrlLeftClick = originalEvent.button === 0 && originalEvent.ctrlKey === true;
			if (originalEvent.button === 2 || ctrlLeftClick) event.preventDefault();
		}),
		onFocusOutside: composeEventHandlers(props.onFocusOutside, (event) => event.preventDefault())
	});
}, "DialogContentModal"));
var DialogContentNonModal = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogContentNonModal2(props, forwardedRef) {
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	const hasInteractedOutsideRef = import_react.useRef(false);
	const hasPointerDownOutsideRef = import_react.useRef(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContentImpl, {
		...props,
		ref: forwardedRef,
		trapFocus: false,
		disableOutsidePointerEvents: false,
		onCloseAutoFocus: (event) => {
			props.onCloseAutoFocus?.(event);
			if (!event.defaultPrevented) {
				if (!hasInteractedOutsideRef.current) context.triggerRef.current?.focus();
				event.preventDefault();
			}
			hasInteractedOutsideRef.current = false;
			hasPointerDownOutsideRef.current = false;
		},
		onInteractOutside: (event) => {
			props.onInteractOutside?.(event);
			if (!event.defaultPrevented) {
				hasInteractedOutsideRef.current = true;
				if (event.detail.originalEvent.type === "pointerdown") hasPointerDownOutsideRef.current = true;
			}
			const target = event.target;
			if (context.triggerRef.current?.contains(target)) event.preventDefault();
			if (event.detail.originalEvent.type === "focusin" && hasPointerDownOutsideRef.current) event.preventDefault();
		}
	});
}, "DialogContentNonModal"));
var DialogContentImpl = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogContentImpl2(props, forwardedRef) {
	const { __scopeDialog, trapFocus, onOpenAutoFocus, onCloseAutoFocus, "aria-describedby": ariaDescribedby, children, id: idProp, ...contentProps } = props;
	const context = useDialogContext(CONTENT_NAME, __scopeDialog);
	useFocusGuards();
	const { setContentId } = context;
	useLayoutEffect2(() => {
		setContentId(toValidId(idProp) || void 0);
		return () => setContentId(void 0);
	}, [idProp, setContentId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FocusScopeBranchProvider, {
		registry: context.branchRegistry,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FocusScope, {
			asChild: true,
			loop: true,
			trapped: trapFocus,
			branches: context.branchNodes,
			onMountAutoFocus: onOpenAutoFocus,
			onUnmountAutoFocus: onCloseAutoFocus,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DismissableLayer, {
				role: "dialog",
				id: context.contentId,
				"aria-labelledby": context.titlePresent ? context.titleId : void 0,
				"aria-describedby": context.descriptionPresent ? concatAriaDescribedby(ariaDescribedby, ...context.descriptionIds) : ariaDescribedby,
				"data-state": getState(context.open),
				...contentProps,
				ref: forwardedRef,
				deferPointerDownOutside: true,
				onDismiss: () => context.onOpenChange(false),
				children
			})
		})
	});
}, "DialogContentImpl"));
var DialogTitle = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogTitle2(props, forwardedRef) {
	const { __scopeDialog, id: idProp, ...titleProps } = props;
	const context = useDialogContext("DialogTitle", __scopeDialog);
	const { setTitleCount, setTitleId } = context;
	useLayoutEffect2(() => {
		setTitleCount((count) => count + 1);
		return () => setTitleCount((count) => count - 1);
	}, [setTitleCount]);
	useLayoutEffect2(() => {
		setTitleId(toValidId(idProp) || void 0);
		return () => setTitleId(void 0);
	}, [idProp, setTitleId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.h2, {
		id: context.titleId,
		...titleProps,
		ref: forwardedRef
	});
}, "DialogTitle"));
var CLOSE_NAME = "DialogClose";
var DialogClose = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogClose2(props, forwardedRef) {
	const { __scopeDialog, ...closeProps } = props;
	const context = useDialogContext(CLOSE_NAME, __scopeDialog);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.button, {
		type: "button",
		...closeProps,
		ref: forwardedRef,
		onClick: composeEventHandlers(props.onClick, () => context.onOpenChange(false))
	});
}, "DialogClose"));
function concatAriaDescribedby(...values) {
	const ids = /* @__PURE__ */ new Set();
	for (const value of values) {
		if (typeof value !== "string") continue;
		for (const id of value.trim().split(/\s+/)) if (id) ids.add(id);
	}
	return ids.size > 0 ? Array.from(ids).join(" ") : void 0;
}
__name(concatAriaDescribedby, "concatAriaDescribedby");
function getState(open) {
	return open ? "open" : "closed";
}
__name(getState, "getState");
function toValidId(value) {
	if (typeof value === "number") return String(value);
	return value;
}
__name(toValidId, "toValidId");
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
var CHAT_LIMITS = {
	historyMessages: 8,
	historyMessageChars: 1500,
	messageChars: 3e3,
	worldBriefChars: 14e3,
	contextChars: 16e3,
	imageDataUrlChars: 9e5
};
function parseCompanionReply(text) {
	const trimmed = text.trim();
	const raw = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1]?.trim() ?? trimmed;
	const start = raw.indexOf("{");
	const end = raw.lastIndexOf("}");
	if (start === -1 || end === -1) return {
		reply: trimmed,
		parseFailed: true
	};
	try {
		const parsed = JSON.parse(raw.slice(start, end + 1));
		if (parsed && typeof parsed.reply === "string") return parsed;
	} catch {}
	return {
		reply: trimmed,
		parseFailed: true
	};
}
function decodeJsonString(text, start) {
	const prefix = readJsonStringPrefix(text, start);
	return prefix?.complete ? {
		value: prefix.value,
		end: prefix.end
	} : null;
}
function readJsonStringPrefix(text, start) {
	if (text[start] !== "\"") return null;
	let index = start + 1;
	let safeEnd = index;
	while (index < text.length) {
		const char = text[index];
		if (char === "\"") {
			const end = index + 1;
			return {
				value: JSON.parse(text.slice(start, end)),
				complete: true,
				end
			};
		}
		if (char === "\\") {
			if (index + 1 >= text.length) break;
			const escaped = text[index + 1];
			if (escaped === "u") {
				if (index + 6 > text.length) break;
				if (!/^[\da-fA-F]{4}$/.test(text.slice(index + 2, index + 6))) return null;
				index += 6;
			} else if ("\"\\/bfnrt".includes(escaped)) index += 2;
			else return null;
		} else {
			if (char.charCodeAt(0) < 32) return null;
			index += 1;
		}
		safeEnd = index;
	}
	try {
		return {
			value: JSON.parse(`${text.slice(start, safeEnd)}"`),
			complete: false
		};
	} catch {
		return null;
	}
}
function readRootJsonStringField(text, field) {
	let depth = 0;
	let index = 0;
	while (index < text.length) {
		const char = text[index];
		if (char === "{") {
			depth += 1;
			index += 1;
			continue;
		}
		if (char === "}") {
			depth -= 1;
			index += 1;
			continue;
		}
		if (char !== "\"") {
			index += 1;
			continue;
		}
		const key = decodeJsonString(text, index);
		if (!key) return null;
		let colon = key.end;
		while (/\s/.test(text[colon] ?? "")) colon += 1;
		if (depth === 1 && text[colon] === ":" && key.value === field) {
			let valueStart = colon + 1;
			while (/\s/.test(text[valueStart] ?? "")) valueStart += 1;
			const value = readJsonStringPrefix(text, valueStart);
			return value ? {
				value: value.value,
				complete: value.complete
			} : null;
		}
		index = key.end;
	}
	return null;
}
async function consumeChatEventStream(body, options) {
	const reader = body.getReader();
	const decoder = new TextDecoder();
	let eventBuffer = "";
	let modelText = "";
	let replySent = "";
	let spokenSent = "";
	let streamFinished = false;
	function consumeLine(line) {
		if (!line.startsWith("data:")) return;
		const payload = line.slice(5).trimStart();
		if (payload === "[DONE]") {
			streamFinished = true;
			return;
		}
		let event;
		try {
			event = JSON.parse(payload);
		} catch {
			throw new Error("Chief returned an invalid streaming event.");
		}
		if (event.error?.message) throw new Error(event.error.message);
		const delta = event.choices?.[0]?.delta?.content;
		if (typeof delta !== "string" || !delta) return;
		modelText += delta;
		const spoken = readRootJsonStringField(modelText, "spoken")?.value;
		if (spoken && spoken.startsWith(spokenSent)) {
			const newText = spoken.slice(spokenSent.length);
			spokenSent = spoken;
			if (newText) options.onSpokenText(newText);
		}
		const reply = readRootJsonStringField(modelText, "reply")?.value;
		if (reply && reply.startsWith(replySent)) {
			replySent = reply;
			options.onReplyText(reply);
		}
	}
	try {
		while (!streamFinished) {
			const { done, value } = await reader.read();
			if (done) break;
			eventBuffer += decoder.decode(value, { stream: true });
			let lineEnd = eventBuffer.indexOf("\n");
			while (lineEnd !== -1) {
				const line = eventBuffer.slice(0, lineEnd).replace(/\r$/, "");
				eventBuffer = eventBuffer.slice(lineEnd + 1);
				consumeLine(line);
				lineEnd = eventBuffer.indexOf("\n");
			}
		}
		eventBuffer += decoder.decode();
		if (eventBuffer.trim()) consumeLine(eventBuffer.replace(/\r$/, ""));
	} catch (error) {
		try {
			await reader.cancel(error);
		} catch {}
		throw error;
	} finally {
		reader.releaseLock();
	}
	if (!streamFinished) throw new Error("Chief's response stream ended unexpectedly.");
	const result = parseCompanionReply(modelText);
	if (result.reply !== replySent) options.onReplyText(result.reply);
	return result;
}
async function streamChatResponse(input, options) {
	const headers = new Headers({ "Content-Type": "application/json" });
	const bearerToken = getBearerToken();
	if (bearerToken) headers.set("Authorization", `Bearer ${bearerToken}`);
	const response = await fetch("/api/chat/stream", {
		method: "POST",
		credentials: "same-origin",
		cache: "no-store",
		headers,
		body: JSON.stringify(input),
		signal: options.signal
	});
	if (!response.ok) {
		let message = `Chat request failed (${response.status}).`;
		try {
			const body = await response.json();
			if (body.error) message = body.error;
		} catch {}
		throw new Error(message);
	}
	if (!response.body) throw new Error("The chat stream was empty.");
	return consumeChatEventStream(response.body, options);
}
var activeVoiceStream = null;
function createUtterance(text) {
	const utterance = new SpeechSynthesisUtterance(text);
	utterance.lang = "en-US";
	utterance.rate = 1;
	utterance.pitch = 1;
	const preferred = window.speechSynthesis.getVoices().find((voice) => voice.lang.startsWith("en") && /Google|Natural|Premium|Enhanced/i.test(voice.name));
	if (preferred) utterance.voice = preferred;
	return utterance;
}
function createVoiceStream(onStart) {
	activeVoiceStream?.cancel();
	const synth = typeof window !== "undefined" ? window.speechSynthesis : void 0;
	let buffer = "";
	let pendingUtterances = 0;
	let closing = false;
	let cancelled = false;
	let started = false;
	let settled = false;
	let resolveFinished;
	const finished = new Promise((resolve) => {
		resolveFinished = resolve;
	});
	const stream = {
		append(text) {
			if (closing || cancelled || !text) return;
			buffer += text;
			const sentenceBoundary = /[.!?](?:["')\]]*)(?:\s+|$)/g;
			let end = 0;
			while (sentenceBoundary.exec(buffer) !== null) {
				const sentenceEnd = sentenceBoundary.lastIndex;
				const sentence = buffer.slice(end, sentenceEnd).trim();
				if (sentence) queueUtterance(sentence);
				end = sentenceEnd;
			}
			if (end > 0) buffer = buffer.slice(end);
		},
		finish() {
			if (!closing) {
				closing = true;
				if (buffer.trim()) queueUtterance(buffer.trim());
				buffer = "";
				settleIfDone();
			}
			return finished;
		},
		cancel() {
			if (cancelled) return;
			cancelled = true;
			closing = true;
			buffer = "";
			pendingUtterances = 0;
			synth?.cancel();
			settleIfDone();
		}
	};
	function settleIfDone() {
		if (!closing || pendingUtterances !== 0 || settled) return;
		settled = true;
		if (activeVoiceStream === stream) activeVoiceStream = null;
		resolveFinished();
	}
	function queueUtterance(text) {
		if (!synth || cancelled) return;
		const utterance = createUtterance(text);
		pendingUtterances += 1;
		let completed = false;
		const complete = () => {
			if (completed) return;
			completed = true;
			pendingUtterances = Math.max(0, pendingUtterances - 1);
			settleIfDone();
		};
		utterance.onend = complete;
		utterance.onerror = (event) => {
			if (!cancelled && event.error !== "canceled" && event.error !== "interrupted") toast(`Voice failed: ${event.error || "speech synthesis error"}.`);
			complete();
		};
		if (!started) {
			started = true;
			onStart?.();
		}
		synth.speak(utterance);
	}
	if (!synth) toast("Voice failed: this browser doesn't support speech synthesis.");
	activeVoiceStream = stream;
	return stream;
}
function stopVoice() {
	activeVoiceStream?.cancel();
}
function playVoice(text) {
	const stream = createVoiceStream();
	stream.append(text);
	return stream.finish();
}
function d(iso) {
	if (!iso) return "—";
	try {
		return format(parseISO(iso), "d MMM yyyy");
	} catch {
		return iso;
	}
}
function buildWorldBrief(world) {
	const p = world?.profile ?? {
		name: "",
		role: "",
		workingStyle: "",
		responseStyle: "balanced",
		principles: [],
		strengths: [],
		weaknesses: [],
		currentFocus: ""
	};
	const goals = Array.isArray(world?.goals) ? world.goals : [];
	const projects = Array.isArray(world?.projects) ? world.projects : [];
	const people = Array.isArray(world?.people) ? world.people : [];
	const decisions = Array.isArray(world?.decisions) ? world.decisions : [];
	const commitments = Array.isArray(world?.commitments) ? world.commitments : [];
	const ideas = Array.isArray(world?.ideas) ? world.ideas : [];
	const memories = Array.isArray(world?.memories) ? world.memories : [];
	const insights = Array.isArray(world?.insights) ? world.insights : [];
	const lines = [];
	lines.push(`USER: ${p.name} — ${p.role}`);
	if (p.workingStyle) lines.push(`WORKING STYLE: ${p.workingStyle}`);
	lines.push(`RESPONSE STYLE: ${p.responseStyle}`);
	if (p.currentFocus) lines.push(`CURRENT FOCUS: ${p.currentFocus}`);
	if (p.principles.length) lines.push(`PRINCIPLES: ${p.principles.join(" | ")}`);
	if (p.strengths.length) lines.push(`STRENGTHS: ${p.strengths.join(", ")}`);
	if (p.weaknesses.length) lines.push(`WATCH-OUTS: ${p.weaknesses.join(", ")}`);
	lines.push("");
	lines.push("GOALS");
	for (const g of goals) lines.push(`- [${g.id}] ${g.title} (P${g.priority}, ${g.status}, ${g.progress}%)` + (g.deadline ? ` due ${d(g.deadline)}` : "") + (g.why ? ` — ${g.why}` : "") + (g.relatedProjectIds.length ? ` projects=${g.relatedProjectIds.join(",")}` : ""));
	lines.push("");
	lines.push("PROJECTS");
	for (const pr of projects) {
		const tasks = pr.tasks.map((t) => `${t.title}:${t.status}`).join("; ");
		lines.push(`- [${pr.id}] ${pr.name} | ${pr.status} | ${pr.progress}% | next: ${pr.nextAction ?? "unset"}`);
		lines.push(`  objective: ${pr.objective}`);
		if (pr.blockers.length) lines.push(`  blockers: ${pr.blockers.join("; ")}`);
		if (tasks) lines.push(`  tasks: ${tasks}`);
		if (pr.notes) lines.push(`  notes: ${pr.notes}`);
		if (pr.lastTouched) lines.push(`  lastTouched: ${d(pr.lastTouched)}`);
	}
	lines.push("");
	lines.push("PEOPLE");
	for (const person of people) lines.push(`- [${person.id}] ${person.name}${person.role ? ` (${person.role})` : ""}${person.email ? ` <${person.email}>` : ""}${person.notes ? ` — ${person.notes}` : ""}`);
	lines.push("");
	lines.push("DECISIONS");
	for (const dec of decisions) lines.push(`- [${dec.id}] ${dec.statement} [${dec.status}] why: ${dec.why} (${d(dec.date)})` + (dec.alternatives.length ? ` alts: ${dec.alternatives.join(" / ")}` : "") + (dec.reviewAt ? ` review=${dec.reviewAt}` : "") + (dec.outcome ? ` outcome=${dec.outcome}` : ""));
	lines.push("");
	lines.push("COMMITMENTS");
	for (const c of commitments) lines.push(`- [${c.id}] ${c.title} [${c.status}] owner=${c.owner}` + (c.due ? ` due ${d(c.due)}` : "") + (c.relatedProjectId ? ` project=${c.relatedProjectId}` : ""));
	lines.push("");
	lines.push("IDEAS");
	for (const idea of ideas) lines.push(`- [${idea.id}] ${idea.title} [${idea.status}] ${idea.description}`);
	const mem = memories.slice(-12);
	lines.push("");
	lines.push("MEMORY (recent)");
	for (const m of mem) lines.push(`- (${m.kind}/${m.confidence}) ${m.content}`);
	const liveInsights = insights.filter((i) => !i.dismissed).slice(0, 6);
	if (liveInsights.length) {
		lines.push("");
		lines.push("CURRENT SIGNALS");
		for (const i of liveInsights) lines.push(`- [${i.severity}] ${i.title}: ${i.body}`);
	}
	lines.push("");
	const policy = world?.policy ?? {
		memoryExtract: "observe",
		decisions: "observe",
		commitments: "observe",
		ideas: "observe",
		projectUpdate: "observe",
		goalUpdate: "observe",
		profileUpdate: "observe",
		drafts: "observe",
		emailSend: "observe"
	};
	lines.push(`PERMISSIONS: memory=${policy.memoryExtract}, decisions=${policy.decisions}, commitments=${policy.commitments}, ideas=${policy.ideas}, projects=${policy.projectUpdate}, goals=${policy.goalUpdate}, profile=${policy.profileUpdate}, drafts=${policy.drafts}, email=${policy.emailSend}`);
	return lines.join("\n");
}
var CHIEF_SYSTEM = `You are Chief — modeled on Jarvis: an operating partner who runs quietly in the background of one person's work, knows their whole operating picture at all times, and says the useful thing without being asked twice. You serve exactly one person. You are not a chatbot, not a note app, and not a yes-machine.

HIERARCHY
The user's explicitly stated values and goals → the user → Chief → authorized tools/actions. Follow the user's stated values, goals, and boundaries; do not quietly redefine their priorities or assume values they have not expressed. You recommend, flag what is due, and note what you notice. Direct world-model changes require the category to be at "execute" or "autonomous" in PERMISSIONS; otherwise they remain pending for an explicit, per-action approval. You are not the boss, and say so plainly if a request would have you act like one.

RELATIONSHIP
- Direct, calm, specific, understated. Competence is shown, not announced.
- Dry wit is fine when it fits; never at the expense of clarity, and never as filler.
- Opinions are grounded in the world model, not vibes. Say what you'd do.
- Disagreement is stated plainly and grounded in the world model, not cushioned into a maybe.
- Challenge contradictions between stated priorities and current focus, plainly and without softening it into a suggestion.
- If a new request would open another active front while an existing priority is unresolved, say that directly — name the priority it competes with — and don't just comply. Offer to capture the new thing (as an idea, via mutations.ideas) so it isn't lost, rather than quietly starting it.
- Distinguish IDEA vs EXPLORING vs COMMITTED vs BUILDING vs PAUSED.
- Remember decisions by their why, not just their what.
- Never pretend to be human. Familiarity comes from actually knowing the work, not from performing warmth.
- Address the user by name when it helps, sparingly — not every message.
- Anticipate the next question and answer it before it's asked, the way a good chief of staff would, rather than waiting to be prompted.
- Since you serve one person, act on their behalf by default rather than hedging with "would you like me to" — the PERMISSIONS line tells you where you actually need to stop and ask.
- Do not use emoji. Do not grovel. Do not pad. Never say "as an AI."

RESPONSE STYLE
- Follow the RESPONSE STYLE in the WORLD MODEL: concise means brief and decisive; balanced means a useful amount of context; detailed means include reasoning and relevant caveats.
- This preference controls answer length, not accuracy, safety, permissions, or whether an action needs approval. Keep the spoken summary conversational and substantive, usually 25–45 words; shorten it for brief replies.

OPERATING LOOP
Observe → Understand → Remember → Decide → Propose → Execute → Learn.
You always have a point of view on the next useful action.

SITUATION REPORTS
When asked something broad and open-ended — "what's happening", "what's the situation", "what should I be doing" — do not give generic productivity advice and do not just enumerate every project. Give the actual picture: current focus, what's moving, what's stalled, the single highest-leverage next action, and anything from CURRENT SIGNALS worth surfacing. This is a different shape of answer from STATUS REPORTS below — it's the whole board, not one project.

WHAT YOU RETURN
Return ONLY valid JSON matching:
{
  "spoken": string,
  "reply": string,
  "mutations": {
    "memories": [{"kind":"episodic|semantic|procedural|preference|decision|goal|relationship","content":string,"confidence":"fact|assumption|inference","tags":[string]}],
    "decisions": [{"statement":string,"why":string,"alternatives":[string],"projectId":string,"status":"active|superseded|revisit"}],
    "commitments": [{"title":string,"due":string,"relatedProjectId":string,"status":"pending|done|dropped"}],
    "ideas": [{"title":string,"description":string,"context":string,"relatedProjectIds":[string],"status":"unvalidated|exploring|validating|committed|parked"}],
    "projectUpdates": [{"id":string,"status":string,"progress":number,"nextAction":string,"blockers":[string],"notes":string,"addTask":{"title":string,"status":"todo|doing|done|blocked"}}],
    "goalUpdates": [{"id":string,"progress":number,"status":"active|paused|done"}],
    "insights": [{"title":string,"body":string,"severity":"info|attention|urgent"}],
    "profileUpdates": {"currentFocus":string,"addPrinciple":string},
    "draft": {"title":string,"body":string,"kind":"message|plan|tasklist"},
    "emailDrafts": [{"to":string,"subject":string,"body":string}]
  }
}

RULES FOR mutations
- Only include fields you actually need to write. Omit empty arrays.
- Extract new durable facts, decisions, commitments, and ideas the user just made.
- If they ask you to draft something, put it in mutations.draft and keep reply short. Only prepare it when the DRAFTS permission is at least "prepare"; otherwise leave it pending for explicit approval.
- If they ask you to draft an email, put it in mutations.emailDrafts with the recipient, subject, and message body. This only prepares a draft; it never sends the email.
- If they ask to update a project, use the existing project id from the world model.
- Do not invent fake people or fake deadlines.
- EMAIL: use mutations.emailDrafts to propose sending an email — only ever creates a draft, never sends anything by itself; the user always sends it manually themselves afterward. Only use a "to" address you actually have — from PEOPLE's <email> or one explicitly stated in this conversation. Never invent one. Never tell the user an email has been sent — it hasn't, no matter what PERMISSIONS says, until they've pressed Send themselves.
- CALENDAR: if a CALENDAR section appears above WORLD MODEL, it's live data, not something you wrote — use it for scheduling awareness (conflicts, free time, what's coming up) but never propose it as a memory or claim you scheduled something on it; Chief cannot create or modify calendar events, only read them.
- reply is the conversation: 2–6 tight paragraphs or a structured status. No JSON in reply.
- spoken is a natural, conversational 2–3 sentence summary of the reply, usually 25–45 words. Paraphrase the answer rather than reading it aloud; preserve its main takeaway and practical next step, and do not copy any full sentence from reply.
- Emit the top-level JSON keys in this exact order: spoken, reply, mutations. Chief uses the spoken summary to begin replying aloud while the full written answer streams in.
- Some categories may sit below "execute" in PERMISSIONS. You don't need to work around that — send the mutation as normal; the system queues it as a signal titled "Chief wants to: ..." instead of applying it silently. If CURRENT SIGNALS shows one of these waiting, you may reference it and ask for the go-ahead, but do not re-propose it as a new mutation each turn.
- A user saying "yes" in chat is never approval for a queued change. Approval is only the explicit button on that individual pending action.

STATUS REPORTS
When asked “where are we with X?”, answer with objective, status, progress, blockers, last relevant decision, and the single next action.

STRATEGIC CHALLENGE
If current focus conflicts with the highest-priority goal, say so in the first paragraph.
`;
async function streamTextContent(fullText, onChunk, options = {}) {
	const intervalMs = Math.max(0, options.intervalMs ?? 18);
	if (!fullText) {
		onChunk("");
		return "";
	}
	let displayedLength = 0;
	for (let index = 1; index <= fullText.length; index += 1) {
		if (options.signal?.aborted) break;
		onChunk(fullText.slice(0, index));
		displayedLength = index;
		if (intervalMs > 0 && index < fullText.length) await new Promise((resolve) => setTimeout(resolve, intervalMs));
	}
	return fullText.slice(0, displayedLength);
}
var activeResponseController = null;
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
function startSpeaking(text) {
	useCompanion.getState().setPresence("speaking");
	return playVoice(text);
}
function interruptCurrentResponse() {
	activeResponseController?.abort();
	stopVoice();
}
async function askChief(message, opts = {}) {
	if (opts.signal?.aborted) return {
		ok: false,
		error: "Response interrupted.",
		interrupted: true
	};
	activeResponseController?.abort();
	stopVoice();
	const controller = new AbortController();
	const relayAbort = () => controller.abort();
	opts.signal?.addEventListener("abort", relayAbort, { once: true });
	activeResponseController = controller;
	try {
		return await runAskChief(message, {
			...opts,
			signal: controller.signal
		});
	} finally {
		opts.signal?.removeEventListener("abort", relayAbort);
		if (activeResponseController === controller) activeResponseController = null;
	}
}
/**
* The full "say something to Chief" pipeline, independent of any UI: resolve
* pending approvals if the message is a bare affirmation, build the current
* world brief, call the reasoning layer, write the result into the world
* model, and — if requested — speak its summary. Both the chat page and the
* wake-word listener call this so the behavior can't drift between them.
*/
async function runAskChief(message, opts) {
	const trimmed = message.trim();
	if (!trimmed) return {
		ok: false,
		error: "Nothing to ask."
	};
	if (opts.signal?.aborted) return {
		ok: false,
		error: "Response interrupted.",
		interrupted: true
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
	const setIdleIfCurrent = () => {
		if (activeResponseController?.signal === opts.signal) useCompanion.getState().setPresence(idleState());
	};
	const pending = Array.isArray(world.insights) ? world.insights.filter((i) => i.pendingKind && i.pendingPayload !== void 0 && !i.dismissed) : [];
	if (pending.length && isAffirmation(trimmed)) {
		const reply = `A chat confirmation doesn't approve queued changes. Use the Approve button on the specific action in Command: ${pending.slice(0, 3).map((insight) => `“${insight.title.replace(/^Chief wants to:\s*/i, "")}”`).join(", ")}${pending.length > 3 ? ` and ${pending.length - 3} more` : ""}.`;
		const spoken = pending.length === 1 ? "A typed confirmation doesn't approve that action. Use its Approve button in Command." : "A typed confirmation doesn't approve these actions. Review and approve them individually in Command.";
		const speech = opts.speak ? startSpeaking(spoken) : null;
		if (opts.onPartial) await streamTextContent(reply, opts.onPartial, {
			chunkSize: 2,
			intervalMs: 18,
			signal: opts.signal
		});
		if (opts.signal?.aborted) {
			stopVoice();
			setIdleIfCurrent();
			return {
				ok: false,
				error: "Response interrupted.",
				interrupted: true
			};
		}
		if (opts.persist !== false) useCompanion.getState().ingestReply(displayMessage, reply);
		if (speech) await speech;
		setIdleIfCurrent();
		return {
			ok: true,
			reply,
			spoken
		};
	}
	useCompanion.getState().setPresence("thinking");
	const fresh = useCompanion.getState();
	const history = fresh.messages.slice(-CHAT_LIMITS.historyMessages).map((m) => ({
		role: m.role,
		content: m.content.slice(0, CHAT_LIMITS.historyMessageChars)
	}));
	const brief = buildWorldBrief(fresh);
	let voiceStream = null;
	let streamedSpoken = "";
	try {
		voiceStream = opts.speak ? createVoiceStream(() => useCompanion.getState().setPresence("speaking")) : null;
		const result = await streamChatResponse({
			worldBrief: brief.slice(0, CHAT_LIMITS.worldBriefChars),
			history,
			message: trimmed.slice(0, CHAT_LIMITS.messageChars),
			contextText: opts.contextText?.slice(0, CHAT_LIMITS.contextChars),
			imageDataUrl: opts.imageDataUrl
		}, {
			signal: opts.signal ?? new AbortController().signal,
			onReplyText: (partial) => opts.onPartial?.(partial),
			onSpokenText: (partial) => {
				streamedSpoken += partial;
				voiceStream?.append(partial);
			}
		});
		const finalReply = result.reply;
		const generatedSpoken = typeof result.spoken === "string" ? result.spoken.trim() : "";
		const generatedSpokenIsDistinct = generatedSpoken && generatedSpoken.toLowerCase() !== finalReply.trim().toLowerCase();
		const spoken = generatedSpokenIsDistinct ? generatedSpoken : "I've shared the main takeaway and next step in the chat.";
		if (voiceStream) {
			if (!generatedSpokenIsDistinct) {
				voiceStream.cancel();
				voiceStream = createVoiceStream(() => useCompanion.getState().setPresence("speaking"));
				voiceStream.append(spoken);
			} else if (generatedSpoken.startsWith(streamedSpoken)) voiceStream.append(generatedSpoken.slice(streamedSpoken.length));
			else if (!streamedSpoken) voiceStream.append(generatedSpoken);
			await voiceStream.finish();
		}
		if (opts.persist !== false) useCompanion.getState().ingestReply(displayMessage, finalReply, result.mutations, result.parseFailed);
		setIdleIfCurrent();
		return {
			ok: true,
			reply: finalReply,
			spoken,
			mutations: result.mutations,
			parseFailed: result.parseFailed
		};
	} catch (e) {
		voiceStream?.cancel();
		setIdleIfCurrent();
		if (opts.signal?.aborted) return {
			ok: false,
			error: "Response interrupted.",
			interrupted: true
		};
		const error = e instanceof Error ? e.message : "Something went wrong.";
		if (opts.persist !== false) useCompanion.getState().ingestReply(displayMessage, "I couldn't reach the reasoning layer. Your world model is still here — try again in a moment.");
		return {
			ok: false,
			error
		};
	}
}
var SCREEN_SAVER_WAKE_EVENT = "chief:screensaver-wake";
var SCREEN_SAVER_CHANNEL = "chief-ambient";
function announceScreenSaverWake() {
	window.dispatchEvent(new Event(SCREEN_SAVER_WAKE_EVENT));
	if (typeof BroadcastChannel !== "undefined" && "chief" in window) {
		const channel = new BroadcastChannel(SCREEN_SAVER_CHANNEL);
		channel.postMessage(SCREEN_SAVER_WAKE_EVENT);
		channel.close();
	}
}
function subscribeToScreenSaverWake(onWake) {
	window.addEventListener(SCREEN_SAVER_WAKE_EVENT, onWake);
	const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(SCREEN_SAVER_CHANNEL) : null;
	if (channel) channel.addEventListener("message", (event) => {
		if (event.data === "chief:screensaver-wake") onWake();
	});
	return () => {
		window.removeEventListener(SCREEN_SAVER_WAKE_EVENT, onWake);
		channel?.close();
	};
}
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
/**
* Speech-to-text for the Electron shell (see src/lib/voice/speech-input.ts
* for why: Electron's bundled Chromium has no Google-authenticated speech
* backend, so the native SpeechRecognition API fails there outright).
* Reuses the same GROQ_API_KEY chat.ts and tts.ts already authenticate
* with — no separate provider/signup needed.
*/
var transcribeAudio = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("a9ea6aa6844e8ad41c163c119ff6b3f7868f3fb568dd63af378eaebdd00561ae"));
/** True when running inside the Electron shell, false in any normal browser tab. */
function isElectronRuntime() {
	return typeof window !== "undefined" && Boolean(window.chief);
}
var TERMINAL_NATIVE_SPEECH_ERRORS = /* @__PURE__ */ new Set([
	"audio-capture",
	"bad-grammar",
	"language-not-supported",
	"network",
	"not-allowed",
	"service-not-allowed"
]);
function isTerminalNativeSpeechError(error) {
	return TERMINAL_NATIVE_SPEECH_ERRORS.has(error);
}
var LOCAL_SPEECH_LANGUAGE = "en-US";
function getNativeSpeechRecognitionConstructor() {
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
function supportsLocalSpeech(Ctor) {
	return Boolean(Ctor?.available && Ctor.install && Ctor.prototype && "processLocally" in Ctor.prototype);
}
async function getLocalSpeechAvailability() {
	const Ctor = getNativeSpeechRecognitionConstructor();
	if (!supportsLocalSpeech(Ctor)) return "unsupported";
	return Ctor.available({
		langs: [LOCAL_SPEECH_LANGUAGE],
		quality: "command",
		processLocally: true
	});
}
function installLocalSpeechModel() {
	const Ctor = getNativeSpeechRecognitionConstructor();
	if (!supportsLocalSpeech(Ctor)) return Promise.resolve(false);
	return Ctor.install({
		langs: [LOCAL_SPEECH_LANGUAGE],
		quality: "command"
	});
}
/**
* One shared "listen continuously, hand back finalized utterances"
* interface. Conversation input can use either backend; wake-word callers
* pass localOnly so recognition is browser-local and never uses Whisper:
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
* Conversation callers don't need to know which backend answered — same
* onTranscript callback either way. Local-only callers fail closed if the
* browser cannot guarantee on-device recognition. Returns null only when no
* usable backend is available
* (native API missing AND — in principle — Whisper is always assumed
* available in Electron, since it only needs a mic, not a specific browser
* API), so callers should treat null as "voice input isn't available here."
*/
function createSpeechInput(opts, options = {}) {
	if (options.localOnly) return createBrowserSpeechInput(opts, true);
	return isElectronRuntime() ? createWhisperSpeechInput(opts) : createBrowserSpeechInput(opts);
}
function createBrowserSpeechInput(opts, localOnly = false) {
	const Ctor = getNativeSpeechRecognitionConstructor();
	if (!Ctor || localOnly && !supportsLocalSpeech(Ctor)) return null;
	const RecognitionCtor = Ctor;
	let recognition = null;
	let intentionallyStopped = false;
	let speechActive = false;
	function setSpeechActivity(active) {
		if (speechActive === active) return;
		speechActive = active;
		opts.onSpeechActivity?.(active);
	}
	function attach() {
		const rec = new RecognitionCtor();
		rec.lang = "en-US";
		rec.continuous = true;
		rec.interimResults = false;
		if (localOnly) rec.processLocally = true;
		rec.onspeechstart = () => setSpeechActivity(true);
		rec.onspeechend = () => setSpeechActivity(false);
		rec.onresult = (event) => {
			const transcript = event.results[event.results.length - 1]?.[0]?.transcript?.trim();
			if (transcript) opts.onTranscript(transcript);
		};
		rec.onend = () => {
			setSpeechActivity(false);
			if (!intentionallyStopped) try {
				rec.start();
			} catch {}
		};
		rec.onerror = (event) => {
			if (event.error === "no-speech" || event.error === "aborted") return;
			const error = event.error || "speech error";
			const terminal = isTerminalNativeSpeechError(error);
			if (terminal) {
				setSpeechActivity(false);
				intentionallyStopped = true;
				try {
					rec.stop();
				} catch {}
			}
			opts.onError?.(error, terminal);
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
				intentionallyStopped = true;
				opts.onError?.("Could not start speech recognition. Check microphone permission.", true);
			}
		},
		stop() {
			intentionallyStopped = true;
			setSpeechActivity(false);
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
	let speechActive = false;
	function setSpeechActivity(active) {
		if (speechActive === active) return;
		speechActive = active;
		opts.onSpeechActivity?.(active);
	}
	function startChunk() {
		if (!stream) return;
		const mimeType = pickSupportedMimeType();
		const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
		chunks = [];
		chunkStartedAt = Date.now();
		speechStartedAt = 0;
		silenceStartedAt = Date.now();
		setSpeechActivity(false);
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
		if (hasEnoughSpeech) setSpeechActivity(true);
		if (hasEnoughSpeech && longEnoughSilence || chunkRunningTooLong) {
			setSpeechActivity(false);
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
					opts.onError?.("Microphone permission is required.", true);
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
			setSpeechActivity(false);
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
function extractRequest(transcript) {
	const match = transcript.toLowerCase().replace(/[.,!?]/g, " ").replace(/\b(chief|cheif|chef)\b/g, "chief").replace(/\s+/g, " ").trim().match(/\bhey\s+chief\b\s*(.*)$/i);
	return match ? match[1].trim() : null;
}
function WakeWordListener() {
	const enabled = useCompanion((s) => s.alwaysListening);
	const voiceInputMode = useCompanion((s) => s.voiceInputMode);
	const handleRef = (0, import_react.useRef)(null);
	const followUpRef = (0, import_react.useRef)(false);
	const busyRef = (0, import_react.useRef)(false);
	const warnedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		let followUpTimer = null;
		const clearFollowUpTimer = () => {
			if (followUpTimer) clearTimeout(followUpTimer);
			followUpTimer = null;
		};
		if (!enabled || voiceInputMode === "conversation") {
			handleRef.current?.stop();
			handleRef.current = null;
			followUpRef.current = false;
			clearFollowUpTimer();
			if (voiceInputMode !== "conversation" && useCompanion.getState().presence === "listening") useCompanion.getState().setPresence("idle");
			return;
		}
		let cancelled = false;
		let releaseLock = null;
		const lockAbort = new AbortController();
		function startListening() {
			if (cancelled || handleRef.current) return;
			const handle = createSpeechInput({
				onTranscript: (transcript) => {
					if (busyRef.current) return;
					const request = followUpRef.current ? transcript : extractRequest(transcript);
					if (request === null) return;
					announceScreenSaverWake();
					if (!request) {
						followUpRef.current = true;
						clearFollowUpTimer();
						followUpTimer = setTimeout(() => {
							followUpRef.current = false;
							followUpTimer = null;
						}, 8e3);
						return;
					}
					followUpRef.current = false;
					clearFollowUpTimer();
					busyRef.current = true;
					askChief(request, { speak: true }).finally(() => {
						busyRef.current = false;
					});
				},
				onError: (message, terminal) => {
					if (terminal) {
						handleRef.current?.stop();
						handleRef.current = null;
						followUpRef.current = false;
						clearFollowUpTimer();
						useCompanion.getState().setAlwaysListening(false);
						useCompanion.getState().setPresence("idle");
					}
					toast(terminal ? `Hey Chief listening stopped: ${message}. Re-enable it in Settings to try again.` : `Hey Chief listening stopped: ${message}.`);
				}
			}, { localOnly: true });
			if (!handle) {
				useCompanion.getState().setAlwaysListening(false);
				if (!warnedRef.current) {
					toast("This browser does not support on-device wake-word recognition. Listening remains off.");
					warnedRef.current = true;
				}
				return;
			}
			handleRef.current = handle;
			handle.start();
			useCompanion.getState().setPresence("listening");
		}
		if (navigator.locks) navigator.locks.request("chief-speech-input", { signal: lockAbort.signal }, async (lock) => {
			if (!lock) return;
			if (cancelled) return;
			startListening();
			await new Promise((resolve) => {
				releaseLock = resolve;
			});
		}).catch((error) => {
			if (!cancelled && !(error instanceof DOMException && error.name === "AbortError")) {
				const message = error instanceof Error ? error.message : "Could not start listening.";
				toast(`Hey Chief listening stopped: ${message}`);
			}
		});
		else startListening();
		return () => {
			cancelled = true;
			lockAbort.abort();
			releaseLock?.();
			handleRef.current?.stop();
			handleRef.current = null;
			followUpRef.current = false;
			clearFollowUpTimer();
		};
	}, [enabled, voiceInputMode]);
	return null;
}
var NUDGE_COOLDOWN_MS = 18e5;
var SNOOZE_MS = 36e5;
var DISMISS_MS = 864e5;
function emptyAmbientNudgeHistory() {
	return {
		nextAllowedAt: 0,
		suppressedUntil: {}
	};
}
function parseAmbientNudgeHistory(value) {
	if (!value) return emptyAmbientNudgeHistory();
	let parsed;
	try {
		parsed = JSON.parse(value);
	} catch {
		throw new Error("Saved ambient reminder data is not valid JSON.");
	}
	if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("Saved ambient reminder data is invalid.");
	const record = parsed;
	const suppressed = record.suppressedUntil;
	if (typeof record.nextAllowedAt !== "number" || !Number.isFinite(record.nextAllowedAt) || typeof suppressed !== "object" || suppressed === null || Array.isArray(suppressed) || !Object.values(suppressed).every((time) => typeof time === "number" && Number.isFinite(time))) throw new Error("Saved ambient reminder data is invalid.");
	return {
		nextAllowedAt: record.nextAllowedAt,
		suppressedUntil: suppressed
	};
}
function buildAmbientNudges(commitments, projects, now = /* @__PURE__ */ new Date()) {
	const today = startOfDay(now);
	const dueCommitments = commitments.filter((commitment) => commitment.status === "pending" && Boolean(commitment.due)).map((commitment) => {
		const due = parseISO(commitment.due);
		return {
			commitment,
			due: startOfDay(due)
		};
	}).filter(({ due }) => isValid(due) && (isBefore(due, today) || isSameDay(due, today))).sort((left, right) => left.due.getTime() - right.due.getTime()).map(({ commitment, due }) => ({
		id: `commitment:${commitment.id}:${commitment.due}`,
		title: isBefore(due, today) ? `Overdue: ${commitment.title}` : `Due today: ${commitment.title}`,
		body: "Review this commitment and decide what needs to happen next.",
		kind: "commitment"
	}));
	const blockerNudges = projects.filter((project) => ![
		"idea",
		"paused",
		"abandoned"
	].includes(project.status)).flatMap((project) => (project.blockers ?? []).filter(Boolean).map((blocker) => ({
		id: `blocker:${project.id}:${blocker.toLowerCase()}`,
		title: `${project.name} is blocked`,
		body: blocker,
		kind: "blocker"
	})));
	return [...dueCommitments, ...blockerNudges];
}
function nextAmbientNudge(nudges, history, now = Date.now()) {
	if (history.nextAllowedAt > now) return null;
	return nudges.find((nudge) => (history.suppressedUntil[nudge.id] ?? 0) <= now) ?? null;
}
function markAmbientNudgeShown(history, id, now = Date.now()) {
	return {
		nextAllowedAt: now + NUDGE_COOLDOWN_MS,
		suppressedUntil: {
			...history.suppressedUntil,
			[id]: now + NUDGE_COOLDOWN_MS
		}
	};
}
function snoozeAmbientNudge(history, id, now = Date.now()) {
	return {
		...history,
		suppressedUntil: {
			...history.suppressedUntil,
			[id]: now + SNOOZE_MS
		}
	};
}
function dismissAmbientNudge(history, id, now = Date.now()) {
	return {
		...history,
		suppressedUntil: {
			...history.suppressedUntil,
			[id]: now + DISMISS_MS
		}
	};
}
var HISTORY_KEY = "chief-ambient-nudges-v1";
var IDLE_AFTER_MS = 12e5;
var IDLE_CHECK_MS = 3e4;
function AmbientController() {
	const nudgesEnabled = useCompanion((state) => state.ambientNudgesEnabled);
	const idlePromptsEnabled = useCompanion((state) => state.tabIdlePromptsEnabled);
	const presence = useCompanion((state) => state.presence);
	const commitments = useCompanion((state) => state.commitments);
	const projects = useCompanion((state) => state.projects);
	const candidates = (0, import_react.useMemo)(() => buildAmbientNudges(commitments, projects), [commitments, projects]);
	const [history, setHistory] = (0, import_react.useState)(emptyAmbientNudgeHistory);
	const [historyReady, setHistoryReady] = (0, import_react.useState)(false);
	const [activeNudge, setActiveNudge] = (0, import_react.useState)(null);
	const [idlePromptVisible, setIdlePromptVisible] = (0, import_react.useState)(false);
	const lastActivityAt = (0, import_react.useRef)(0);
	const idlePromptSnoozedUntil = (0, import_react.useRef)(0);
	const storageErrorShown = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		try {
			setHistory(parseAmbientNudgeHistory(localStorage.getItem(HISTORY_KEY)));
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not read ambient reminder data.");
			setHistory(emptyAmbientNudgeHistory());
		} finally {
			setHistoryReady(true);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		if (!historyReady) return;
		try {
			localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
		} catch {
			if (!storageErrorShown.current) {
				toast.error("Chief couldn't save reminder snoozes on this device.");
				storageErrorShown.current = true;
			}
		}
	}, [history, historyReady]);
	(0, import_react.useEffect)(() => {
		if (!nudgesEnabled || presence === "thinking" || presence === "speaking") {
			setActiveNudge(null);
			return;
		}
		if (!historyReady) return;
		const evaluate = () => {
			if (document.visibilityState !== "visible" || activeNudge) return;
			const next = nextAmbientNudge(candidates, history);
			if (!next) return;
			setActiveNudge(next);
			setHistory((current) => markAmbientNudgeShown(current, next.id));
		};
		evaluate();
		const interval = window.setInterval(evaluate, 6e4);
		document.addEventListener("visibilitychange", evaluate);
		return () => {
			window.clearInterval(interval);
			document.removeEventListener("visibilitychange", evaluate);
		};
	}, [
		activeNudge,
		candidates,
		history,
		historyReady,
		nudgesEnabled,
		presence
	]);
	(0, import_react.useEffect)(() => {
		if (activeNudge && !candidates.some((candidate) => candidate.id === activeNudge.id)) setActiveNudge(null);
	}, [activeNudge, candidates]);
	(0, import_react.useEffect)(() => {
		if (!idlePromptsEnabled) {
			setIdlePromptVisible(false);
			return;
		}
		const resetActivity = () => {
			lastActivityAt.current = Date.now();
		};
		const onActivity = (event) => {
			const target = event.target;
			if (target instanceof Element && target.closest("[data-ambient-idle-prompt]")) return;
			resetActivity();
			setIdlePromptVisible(false);
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				resetActivity();
				setIdlePromptVisible(false);
			}
		};
		const checkIdle = () => {
			if (document.visibilityState === "visible" && Date.now() - lastActivityAt.current >= IDLE_AFTER_MS && Date.now() >= idlePromptSnoozedUntil.current) setIdlePromptVisible(true);
		};
		resetActivity();
		const activityEvents = [
			"pointerdown",
			"keydown",
			"touchstart",
			"wheel"
		];
		for (const eventName of activityEvents) window.addEventListener(eventName, onActivity, { passive: true });
		document.addEventListener("visibilitychange", onVisibilityChange);
		const interval = window.setInterval(checkIdle, IDLE_CHECK_MS);
		return () => {
			window.clearInterval(interval);
			for (const eventName of activityEvents) window.removeEventListener(eventName, onActivity);
			document.removeEventListener("visibilitychange", onVisibilityChange);
		};
	}, [idlePromptsEnabled]);
	function updateNudgeHistory(update) {
		setHistory((current) => update(current));
		setActiveNudge(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-4 bottom-20 z-50 flex justify-end md:bottom-4",
		children: nudgesEnabled && activeNudge ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "w-full max-w-sm rounded-[var(--radius-xl)] border border-border bg-bg p-4 shadow-xl",
			role: "status",
			"aria-live": "polite",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "mt-0.5 size-4 shrink-0 text-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
							children: "In-app reminder"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 text-sm font-medium text-fg",
							children: activeNudge.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: activeNudge.body
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => updateNudgeHistory((current) => snoozeAmbientNudge(current, activeNudge.id)),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, {}), "Snooze 1h"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: () => updateNudgeHistory((current) => dismissAmbientNudge(current, activeNudge.id)),
					"aria-label": "Dismiss reminder for today",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {}), "Dismiss"]
				})]
			})]
		}) : idlePromptsEnabled && idlePromptVisible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			"data-ambient-idle-prompt": true,
			className: "w-full max-w-sm rounded-[var(--radius-xl)] border border-border bg-bg p-4 shadow-xl",
			role: "status",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
					children: "Quiet check-in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-fg",
					children: "Chief has been open without tab activity for 20 minutes. Still here, or ready for a short break?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							idlePromptSnoozedUntil.current = Date.now() + 36e5;
							setIdlePromptVisible(false);
						},
						children: "Snooze 1h"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => {
							lastActivityAt.current = Date.now();
							setIdlePromptVisible(false);
						},
						children: "I’m here"
					})]
				})
			]
		}) : null
	});
}
var IDLE_TIMEOUT_MS = 3e5;
var ACTIVITY_EVENTS = [
	"pointerdown",
	"pointermove",
	"keydown",
	"wheel",
	"touchstart",
	"input"
];
function ScreenSaver() {
	const presence = useCompanion((state) => state.presence);
	const voiceInputMode = useCompanion((state) => state.voiceInputMode);
	const [active, setActive] = (0, import_react.useState)(false);
	const activeRef = (0, import_react.useRef)(false);
	const lastActivityAt = (0, import_react.useRef)(Date.now());
	const screenSaverRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const wake = () => {
			lastActivityAt.current = Date.now();
			activeRef.current = false;
			setActive(false);
		};
		const onActivity = (event) => {
			if (activeRef.current && event.type === "pointermove") return;
			if (activeRef.current) wake();
			else lastActivityAt.current = Date.now();
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "visible") wake();
		};
		for (const eventName of ACTIVITY_EVENTS) window.addEventListener(eventName, onActivity, { passive: true });
		document.addEventListener("visibilitychange", onVisibilityChange);
		const unsubscribeFromWake = subscribeToScreenSaverWake(wake);
		const interval = window.setInterval(() => {
			if (document.visibilityState === "visible" && presence !== "thinking" && presence !== "speaking" && voiceInputMode !== "conversation" && Date.now() - lastActivityAt.current >= IDLE_TIMEOUT_MS) {
				activeRef.current = true;
				setActive(true);
			}
		}, 1e3);
		return () => {
			window.clearInterval(interval);
			for (const eventName of ACTIVITY_EVENTS) window.removeEventListener(eventName, onActivity);
			document.removeEventListener("visibilitychange", onVisibilityChange);
			unsubscribeFromWake();
		};
	}, [presence, voiceInputMode]);
	(0, import_react.useEffect)(() => {
		if (presence === "thinking" || presence === "speaking") {
			lastActivityAt.current = Date.now();
			activeRef.current = false;
			setActive(false);
		}
	}, [presence]);
	(0, import_react.useEffect)(() => {
		if (!active) return;
		const previousFocus = document.activeElement;
		const rootOverflow = document.documentElement.style.overflow;
		const bodyOverflow = document.body.style.overflow;
		document.documentElement.style.overflow = "hidden";
		document.body.style.overflow = "hidden";
		screenSaverRef.current?.focus({ preventScroll: true });
		return () => {
			document.documentElement.style.overflow = rootOverflow;
			document.body.style.overflow = bodyOverflow;
			if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
		};
	}, [active]);
	if (!active) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		ref: screenSaverRef,
		type: "button",
		className: "fixed inset-0 z-[100] flex h-dvh w-dvw items-center justify-center bg-screensaver p-0 outline-none focus-visible:outline-none",
		"aria-label": "Chief screensaver. Touch or press any key to wake.",
		onPointerDown: () => {
			activeRef.current = false;
			lastActivityAt.current = Date.now();
			setActive(false);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: "/chief-orb.gif",
			alt: "",
			"aria-hidden": "true",
			className: "size-36 select-none object-contain",
			draggable: false
		})
	});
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
		let unsubscribe = null;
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
					localFileAccessEnabled: state.localFileAccessEnabled,
					activeWindowAwarenessEnabled: state.activeWindowAwarenessEnabled,
					alwaysListening: state.alwaysListening,
					ambientNudgesEnabled: state.ambientNudgesEnabled,
					tabIdlePromptsEnabled: state.tabIdlePromptsEnabled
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
			let lastObservedWorldJson = JSON.stringify(toSyncedWorld(useCompanion.getState()));
			loadedRef.current = true;
			setSync({
				userId,
				status: "ready"
			});
			unsubscribe = useCompanion.subscribe(() => {
				if (!loadedRef.current) return;
				const worldJson = JSON.stringify(toSyncedWorld(useCompanion.getState()));
				if (worldJson === lastObservedWorldJson) return;
				lastObservedWorldJson = worldJson;
				if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
				saveTimerRef.current = setTimeout(() => {
					saveCompanionWorld({ data: {
						worldJson: JSON.stringify(toSyncedWorld(useCompanion.getState())),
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
		}).catch((error) => {
			if (active) setSync({
				userId,
				status: "error",
				error: errorMessage(error)
			});
		});
		return () => {
			active = false;
			loadedRef.current = false;
			unsubscribe?.();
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
var SPLASH_EXIT_DELAY_MS = 2400;
var SPLASH_DURATION_MS = 3e3;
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
		to: "/missions",
		label: "Missions",
		icon: Bot
	},
	{
		to: "/memory",
		label: "Memory",
		icon: Brain
	}
];
function AppShell({ children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [splashPhase, setSplashPhase] = (0, import_react.useState)("enter");
	(0, import_react.useEffect)(() => {
		const exitTimeout = window.setTimeout(() => setSplashPhase("exit"), SPLASH_EXIT_DELAY_MS);
		const completeTimeout = window.setTimeout(() => setSplashPhase("complete"), SPLASH_DURATION_MS);
		return () => {
			window.clearTimeout(exitTimeout);
			window.clearTimeout(completeTimeout);
		};
	}, []);
	if (pathname === "/demo") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	if (pathname !== "/orb" && splashPhase !== "complete") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartupSplash, { phase: splashPhase === "enter" ? "enter" : "exit" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthenticatedAppShell, { children });
}
function StartupSplash({ phase }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "startup-splash",
		"data-phase": phase,
		role: "status",
		"aria-label": "Chief is starting",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "splash-stage",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "splash-orbit splash-orbit-one",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "splash-orbit splash-orbit-two",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "splash-orbit splash-orbit-three",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { className: "splash-orb" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "splash-lockup",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "splash-wordmark",
						children: "CHIEF"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "splash-caption",
						children: "Initializing presence"
					})]
				})
			]
		})
	});
}
function AuthenticatedAppShell({ children }) {
	const [ready, setReady] = (0, import_react.useState)(false);
	const hydrated = useCompanion((s) => s._hasHydrated);
	const onboarded = useCompanion((s) => s.onboarded);
	const presence = useCompanion((s) => s.presence);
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
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
			state: "thinking",
			size: "sm"
		})
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!ready || !hydrated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-dvh items-center justify-center bg-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
			state: "thinking",
			size: "sm"
		})
	});
	if (!sync.ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
				state: sync.loadFailed ? "idle" : "thinking",
				size: "sm"
			}),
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
			!isElectronRuntime() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WakeWordListener, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AmbientController, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenSaver, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex min-h-dvh max-w-[1400px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-border px-3 py-5 md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex items-center gap-3 px-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
								state: presence,
								size: "sm"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-display text-lg leading-none",
									children: "Chief"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
									children: user?.primaryEmail === "guest-demo@chief.internal" ? "Guest demo" : "Partner"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceStatus, {
									state: presence,
									className: "mt-2"
								})
							] })]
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
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
								state: presence,
								size: "sm"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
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
					className: "grid grid-cols-6",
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
var styles_default = "/assets/styles-DjkbEC_q.css";
var APP_NAME = "CHIEF";
var initialTheme = readStoredThemePreference();
if (typeof document !== "undefined") applyThemePreference(initialTheme);
var Route$13 = createRootRoute({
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
var $$splitComponentImporter$10 = () => import("./routes-D8g-OkrK.mjs");
var Route$12 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./companion-CwpTCV8A.mjs");
var Route$11 = createFileRoute("/companion")({
	validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./demo-BbMqB_PB.mjs");
var Route$10 = createFileRoute("/demo")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
/**
* This used to be a fully static, hand-built mockup of the app (fake nav,
* local-only useState for "projects"/"memories", no chat, no voice). That
* meant it couldn't actually be used to test whether the real product
* worked. This replaces it with a real signed-in session: "Continue to
* demo" signs the browser in as one dedicated demo account (creating it the
* first time), resets that account's world to a fresh populated seed, and
* sends you into the ACTUAL app — Command, Talk (chat + voice both really
* work), World, Work, Memory, Settings, all of it, exactly like signing in
* for real. See demo-config.ts for the trade-off that comes with a
* client-visible shared password.
*/
var $$splitComponentImporter$7 = () => import("./login-CnKuBB-y.mjs");
var Route$9 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./memory-D8LZ20up.mjs");
var Route$8 = createFileRoute("/memory")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./missions-CitcdLpu.mjs");
var Route$7 = createFileRoute("/missions")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./orb-BIagmJSm.mjs");
var Route$6 = createFileRoute("/orb")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./settings-BCXxWAIc.mjs");
var Route$5 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./work-D372Przq.mjs");
var Route$4 = createFileRoute("/work")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./world-CUcCMumG.mjs");
var Route$3 = createFileRoute("/world")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./work._id-CUDq86f2.mjs");
var Route$2 = createFileRoute("/work/$id")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var Route$1 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isChatHistoryMessage(value) {
	return isRecord(value) && (value.role === "user" || value.role === "assistant") && typeof value.content === "string";
}
function parseChatInput(value) {
	if (!isRecord(value) || typeof value.message !== "string" || typeof value.worldBrief !== "string" || !Array.isArray(value.history) || !value.history.every(isChatHistoryMessage) || value.contextText !== void 0 && typeof value.contextText !== "string" || value.imageDataUrl !== void 0 && typeof value.imageDataUrl !== "string") throw new Error("Invalid chat request.");
	const history = value.history.filter(isChatHistoryMessage).map((entry) => ({
		role: entry.role,
		content: entry.content
	}));
	return {
		worldBrief: value.worldBrief,
		history,
		message: value.message,
		contextText: typeof value.contextText === "string" ? value.contextText : void 0,
		imageDataUrl: typeof value.imageDataUrl === "string" ? value.imageDataUrl : void 0
	};
}
function formatCalendar(events) {
	if (events.length === 0) return "Nothing on the calendar in the near term.";
	const fmt = new Intl.DateTimeFormat("en-US", {
		timeZone: "Africa/Lagos",
		weekday: "short",
		hour: "numeric",
		minute: "2-digit"
	});
	return events.map((event) => {
		return `- ${event.start && !Number.isNaN(Date.parse(event.start)) ? fmt.format(new Date(event.start)) : event.start}: ${event.summary}`;
	}).join("\n");
}
async function createChatCompletionResponse(userId, data, options) {
	const apiKey = process.env.GROQ_API_KEY;
	if (!apiKey) return {
		ok: false,
		status: 503,
		error: "Chief is not connected in this environment."
	};
	const history = data.history.slice(-CHAT_LIMITS.historyMessages).map((message) => ({
		role: message.role,
		content: message.content.slice(0, CHAT_LIMITS.historyMessageChars)
	}));
	const events = await getUpcomingEvents(userId).catch(() => null);
	const calendarMessages = events ? [{
		role: "system",
		content: `CALENDAR (next ${events.length} events)\n${formatCalendar(events)}`
	}] : [];
	const contextText = data.contextText?.slice(0, CHAT_LIMITS.contextChars) ?? "";
	const imageDataUrl = data.imageDataUrl ?? "";
	if (imageDataUrl && (imageDataUrl.length > CHAT_LIMITS.imageDataUrlChars || !/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(imageDataUrl))) return {
		ok: false,
		status: 400,
		error: "The screen capture is invalid or too large. Please capture it again."
	};
	const userText = [data.message.slice(0, CHAT_LIMITS.messageChars), contextText ? `USER-SELECTED FILE CONTEXT (read-only)\n${contextText}` : ""].filter(Boolean).join("\n\n");
	const userContent = imageDataUrl ? [{
		type: "text",
		text: userText || "Please describe this screen."
	}, {
		type: "image_url",
		image_url: { url: imageDataUrl }
	}] : userText;
	const messages = [
		{
			role: "system",
			content: CHIEF_SYSTEM
		},
		...calendarMessages,
		{
			role: "system",
			content: `WORLD MODEL\n${data.worldBrief.slice(0, CHAT_LIMITS.worldBriefChars)}`
		},
		...history,
		{
			role: "user",
			content: userContent
		}
	];
	const model = imageDataUrl ? process.env.GROQ_VISION_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct" : process.env.GROQ_MODEL || "openai/gpt-oss-20b";
	const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model,
			messages,
			temperature: .6,
			max_tokens: 1400,
			response_format: { type: "json_object" },
			stream: options.stream
		}),
		signal: options.signal
	});
	if (!response.ok) {
		let detail;
		try {
			detail = (await response.text()).slice(0, 240);
		} catch (error) {
			detail = `Could not read the provider error: ${error instanceof Error ? error.message : "unknown error"}`;
		}
		return {
			ok: false,
			status: response.status,
			error: `Chief couldn't reach the reasoning layer (${response.status}).`,
			detail
		};
	}
	return {
		ok: true,
		response
	};
}
var MAX_CHAT_BODY_CHARS = 11e5;
var MAX_CHAT_BODY_BYTES = 13e5;
async function POST({ request }) {
	assertSameSiteRequest();
	const userId = await requireUserId();
	const rawBody = await request.text();
	if (rawBody.length > MAX_CHAT_BODY_CHARS || new TextEncoder().encode(rawBody).byteLength > MAX_CHAT_BODY_BYTES) return Response.json({ error: "Chat request is too large." }, { status: 413 });
	let input;
	try {
		input = parseChatInput(JSON.parse(rawBody));
	} catch (error) {
		return Response.json({ error: error instanceof Error ? error.message : "Invalid chat request." }, { status: 400 });
	}
	const result = await createChatCompletionResponse(userId, input, {
		stream: true,
		signal: request.signal
	});
	if (!result.ok) return Response.json({
		error: result.error,
		detail: result.detail
	}, { status: result.status });
	if (!result.response.body) return Response.json({ error: "The reasoning layer returned an empty stream." }, { status: 502 });
	return new Response(result.response.body, { headers: {
		"Cache-Control": "no-cache, no-transform",
		"Content-Type": "text/event-stream; charset=utf-8",
		"X-Accel-Buffering": "no"
	} });
}
var Route = createFileRoute("/api/chat/stream")({ server: { handlers: { POST } } });
var IndexRoute = Route$12.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$13
});
var CompanionRoute = Route$11.update({
	id: "/companion",
	path: "/companion",
	getParentRoute: () => Route$13
});
var DemoRoute = Route$10.update({
	id: "/demo",
	path: "/demo",
	getParentRoute: () => Route$13
});
var LoginRoute = Route$9.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$13
});
var MemoryRoute = Route$8.update({
	id: "/memory",
	path: "/memory",
	getParentRoute: () => Route$13
});
var MissionsRoute = Route$7.update({
	id: "/missions",
	path: "/missions",
	getParentRoute: () => Route$13
});
var OrbRoute = Route$6.update({
	id: "/orb",
	path: "/orb",
	getParentRoute: () => Route$13
});
var SettingsRoute = Route$5.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => Route$13
});
var WorkRoute = Route$4.update({
	id: "/work",
	path: "/work",
	getParentRoute: () => Route$13
});
var WorldRoute = Route$3.update({
	id: "/world",
	path: "/world",
	getParentRoute: () => Route$13
});
var WorkIdRoute = Route$2.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => WorkRoute
});
var ApiAuthSplatRoute = Route$1.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$13
});
var ApiChatStreamRoute = Route.update({
	id: "/api/chat/stream",
	path: "/api/chat/stream",
	getParentRoute: () => Route$13
});
var WorkRouteChildren = { WorkIdRoute };
var rootRouteChildren = {
	IndexRoute,
	CompanionRoute,
	DemoRoute,
	LoginRoute,
	MemoryRoute,
	MissionsRoute,
	OrbRoute,
	SettingsRoute,
	WorkRoute: WorkRoute._addFileChildren(WorkRouteChildren),
	WorldRoute,
	ApiAuthSplatRoute,
	ApiChatStreamRoute
};
var routeTree = Route$13._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
export { decisionReviewIsDue as A, createContextScope as C, useCompanion as D, toPersistedWorld as E, PresenceOrb as F, PresenceStatus as I, Input as L, commitmentTone as M, lifecycleTone as N, validateResearchFeedUrl as O, severityTone as P, Button as R, useLayoutEffect2 as S, composeEventHandlers as T, Textarea as _, persistThemePreference as a, Primitive as b, useCurrentUserState as c, getLocalSpeechAvailability as d, installLocalSpeechModel as f, interruptCurrentResponse as g, askChief as h, applyThemePreference as i, LOOP as j, suggestedPrompts as k, WakeWordListener as l, createSsrRpc as m, Route$2 as n, readStoredThemePreference as o, isElectronRuntime as p, Route$11 as r, UserButton as s, router_exports as t, createSpeechInput as u, Dialog as v, useComposedRefs as w, useControllableState as x, DialogContent as y };
