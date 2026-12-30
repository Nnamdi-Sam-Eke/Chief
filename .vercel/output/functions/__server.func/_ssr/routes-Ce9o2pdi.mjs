import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as format, r as formatDistanceToNow, s as differenceInCalendarDays, t as parseISO } from "../_libs/date-fns.mjs";
import { C as Play, G as Check, P as Fingerprint, V as Coffee, W as Circle, X as ArrowRight, c as Timer, d as Sparkles, i as Waves, n as X, o as TriangleAlert, p as ShieldAlert, q as Bot, u as Square, v as Scale, w as Pause, z as Cpu } from "../_libs/lucide-react.mjs";
import { $ as useCompanion, H as lifecycleTone, J as severityTone, X as suggestedPrompts, l as PresenceOrb, n as Button, s as LOOP, u as PresenceStatus, z as isElectronRuntime } from "./router-BTXWSBjY.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Badge } from "./badge-DAaCwdBL.mjs";
import { t as Progress } from "./progress-D5erUPNa.mjs";
import { i as getModelRouterStatus, n as getCalendarBriefing } from "./google-oauth-DE-hoF1m.mjs";
import { a as cn } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Ce9o2pdi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isFocusSession(value) {
	if (!isRecord(value) || value.phase !== "focus" && value.phase !== "break" || value.status !== "running" && value.status !== "paused" && value.status !== "complete" || typeof value.durationMinutes !== "number" || !Number.isInteger(value.durationMinutes) || value.durationMinutes < 1 || value.durationMinutes > 120) return false;
	if (value.status === "running") return typeof value.endsAt === "number" && Number.isFinite(value.endsAt);
	if (value.status === "paused") return typeof value.remainingMs === "number" && Number.isFinite(value.remainingMs) && value.remainingMs >= 0;
	return value.completedAt === void 0 || typeof value.completedAt === "number" && Number.isFinite(value.completedAt);
}
function parseFocusSession(value) {
	if (!value) return null;
	let parsed;
	try {
		parsed = JSON.parse(value);
	} catch {
		throw new Error("Saved focus session is not valid JSON.");
	}
	if (!isFocusSession(parsed)) throw new Error("Saved focus session data is invalid.");
	return parsed;
}
function startFocusSession(phase, durationMinutes, now = Date.now()) {
	if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 120) throw new RangeError("Focus session duration must be between 1 and 120 minutes.");
	return {
		phase,
		status: "running",
		durationMinutes,
		endsAt: now + durationMinutes * 6e4
	};
}
function focusSessionRemainingMs(session, now = Date.now()) {
	if (session.status === "complete") return 0;
	if (session.status === "paused") return session.remainingMs ?? 0;
	return Math.max(0, (session.endsAt ?? now) - now);
}
function settleFocusSession(session, now = Date.now()) {
	if (session.status !== "running" || focusSessionRemainingMs(session, now) > 0) return session;
	return {
		phase: session.phase,
		status: "complete",
		durationMinutes: session.durationMinutes,
		completedAt: now
	};
}
function pauseFocusSession(session, now = Date.now()) {
	if (session.status !== "running") return session;
	return {
		phase: session.phase,
		status: "paused",
		durationMinutes: session.durationMinutes,
		remainingMs: focusSessionRemainingMs(session, now)
	};
}
function resumeFocusSession(session, now = Date.now()) {
	if (session.status !== "paused") return session;
	return {
		phase: session.phase,
		status: "running",
		durationMinutes: session.durationMinutes,
		endsAt: now + (session.remainingMs ?? 0)
	};
}
function formatFocusTime(milliseconds) {
	const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1e3);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = totalSeconds % 60;
	return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
var STORAGE_KEY = "chief-focus-session-v1";
function FocusSessionCard() {
	const [session, setSession] = import_react.useState(null);
	const [ready, setReady] = import_react.useState(false);
	const [now, setNow] = import_react.useState(Date.now());
	const [durationMinutes, setDurationMinutes] = import_react.useState(25);
	const storageErrorShown = import_react.useRef(false);
	import_react.useEffect(() => {
		try {
			const restored = parseFocusSession(localStorage.getItem(STORAGE_KEY));
			setSession(restored ? settleFocusSession(restored) : null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not restore the focus session.");
		} finally {
			setReady(true);
		}
	}, []);
	import_react.useEffect(() => {
		if (!ready) return;
		try {
			if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
			else localStorage.removeItem(STORAGE_KEY);
		} catch {
			if (!storageErrorShown.current) {
				toast.error("Chief couldn't save the focus timer on this device.");
				storageErrorShown.current = true;
			}
		}
	}, [ready, session]);
	import_react.useEffect(() => {
		if (session?.status !== "running") return;
		const timer = window.setInterval(() => {
			const tick = Date.now();
			setNow(tick);
			setSession((current) => current ? settleFocusSession(current, tick) : null);
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [session?.status]);
	const remaining = session ? focusSessionRemainingMs(session, now) : 0;
	const complete = session?.status === "complete";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-start gap-3",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "rounded-[var(--radius-md)] bg-surface-2 p-2 text-muted",
					children: session?.phase === "break" ? /* @__PURE__ */ import_jsx_runtime.jsx(Coffee, { className: "size-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Timer, { className: "size-4" })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
							children: "Focus session"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "mt-1 font-display text-xl text-fg",
							children: !session ? "Choose a focus block" : complete ? session.phase === "focus" ? "Focus block complete" : "Break complete" : session.phase === "focus" ? "Stay with the current task" : "Take a short reset"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-sm text-muted",
							children: !session ? "A timer you start yourself. It keeps running if you move to another page." : complete ? session.phase === "focus" ? "Take a five-minute break, or finish here." : "Ready to start another focus block?" : session.status === "paused" ? "Paused. Resume when you’re ready." : session.phase === "focus" ? "The timer stays on this device; no activity is monitored." : "Break timer is running."
						})
					]
				}),
				session && !complete && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "font-mono text-lg tabular-nums text-fg",
					"aria-label": "Time remaining",
					children: formatFocusTime(remaining)
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "mt-4 flex flex-wrap items-center gap-2",
			children: !session ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [[25, 50].map((minutes) => /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				variant: durationMinutes === minutes ? "default" : "outline",
				onClick: () => setDurationMinutes(minutes),
				children: [minutes, " min"]
			}, minutes)), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				onClick: () => setSession(startFocusSession("focus", durationMinutes)),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, {}), "Start"]
			})] }) : complete ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
				session.phase === "focus" && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					onClick: () => setSession(startFocusSession("break", 5)),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Coffee, {}), "Start 5-minute break"]
				}),
				session.phase === "break" && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					onClick: () => setSession(startFocusSession("focus", 25)),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, {}), "Start 25-minute focus"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setSession(null),
					children: "Done"
				})
			] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [session.status === "running" ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => setSession((current) => current && pauseFocusSession(current)),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pause, {}), "Pause"]
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				onClick: () => setSession((current) => current && resumeFocusSession(current)),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, {}), "Resume"]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				variant: "ghost",
				onClick: () => setSession(null),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, {}), "End session"]
			})] })
		})]
	});
}
/**
* Loose, heuristic match only — this never needs to be exact. If the
* focus text doesn't obviously name the foreground app, treat them as
* unrelated rather than trying to parse either string more precisely.
*/
function focusMentionsApp(focusText, appName) {
	const normalizedFocus = focusText.toLowerCase();
	const normalizedApp = appName.toLowerCase();
	return normalizedFocus.includes(normalizedApp) || normalizedApp.includes(normalizedFocus);
}
var STUCK_MINUTES_THRESHOLD = 45;
function detectAmbientContext({ currentFocus, presence, blockerCount, insightCount, activeProjectCount, activeWindow }) {
	const focusText = currentFocus?.trim() || "the current brief";
	if (activeWindow?.appName && activeWindow.minutesInApp >= STUCK_MINUTES_THRESHOLD && currentFocus?.trim() && !focusMentionsApp(currentFocus.trim(), activeWindow.appName) && activeWindow) return {
		mode: "focused",
		guidance: `You've been in ${activeWindow.appName} for about ${activeWindow.minutesInApp} minutes while the stated focus is ${focusText}.`,
		recommendedAction: "Worth a quick check: still on track, or has the actual priority quietly shifted?"
	};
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
var POLL_MS = 2e4;
/**
* Desktop-only ambient signal, gated by the activeWindowAwarenessEnabled
* setting (default off). Polls window.chief.getActiveWindowContext() and
* tracks how long the foreground app has been the SAME app, purely in
* React state for this session — nothing here is written to the
* CompanionWorld, persisted to localStorage, or synced to the server. That
* is deliberate: this is a live "what's Chief noticing right now" signal
* for ambient-context.ts to react to, not a log of app usage. Returns null
* whenever the signal isn't available (disabled, not in Electron, or no
* reading yet).
*/
function useActiveWindowSignal(enabled) {
	const [signal, setSignal] = import_react.useState(null);
	const sinceRef = import_react.useRef(null);
	import_react.useEffect(() => {
		if (!enabled || !isElectronRuntime()) {
			setSignal(null);
			sinceRef.current = null;
			return;
		}
		let cancelled = false;
		async function poll() {
			try {
				const context = await window.chief?.getActiveWindowContext();
				if (cancelled) return;
				if (!context) {
					setSignal(null);
					sinceRef.current = null;
					return;
				}
				const now = Date.now();
				if (!sinceRef.current || sinceRef.current.appName !== context.appName) sinceRef.current = {
					appName: context.appName,
					since: now
				};
				const minutesInApp = Math.max(0, Math.round((now - sinceRef.current.since) / 6e4));
				setSignal({
					appName: context.appName,
					minutesInApp,
					idleSeconds: context.idleSeconds
				});
			} catch {}
		}
		poll();
		const interval = setInterval(() => void poll(), POLL_MS);
		return () => {
			cancelled = true;
			clearInterval(interval);
		};
	}, [enabled]);
	return signal;
}
/** Staggered entrance delay for a Command-page section — see .pop-in in styles.css. */
function popStyle(stepMs) {
	return { "--pop-delay": `${stepMs}ms` };
}
/** Animates a number counting up to `value` on mount/change — skips straight to the final value for prefers-reduced-motion. */
function CountUp({ value, suffix = "" }) {
	const [display, setDisplay] = import_react.useState(0);
	import_react.useEffect(() => {
		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
			setDisplay(value);
			return;
		}
		let raf;
		const start = performance.now();
		const duration = 700;
		function tick(now) {
			const t = Math.min(1, (now - start) / duration);
			setDisplay(Math.round(value * t));
			if (t < 1) raf = requestAnimationFrame(tick);
		}
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [value]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [display, suffix] });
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
	const [calendarEvents, setCalendarEvents] = import_react.useState([]);
	const [calendarConnected, setCalendarConnected] = import_react.useState(false);
	const [calendarError, setCalendarError] = import_react.useState(null);
	const [calendarLoading, setCalendarLoading] = import_react.useState(true);
	const [providers, setProviders] = import_react.useState([]);
	const [exitingInsightIds, setExitingInsightIds] = import_react.useState(/* @__PURE__ */ new Set());
	const exitInsight = import_react.useCallback((id, commit) => {
		setExitingInsightIds((prev) => new Set(prev).add(id));
		setTimeout(() => {
			commit();
			setExitingInsightIds((prev) => {
				const next = new Set(prev);
				next.delete(id);
				return next;
			});
		}, 260);
	}, []);
	const name = world.profile.name.split(" ")[0] || "there";
	const insights = Array.isArray(world.insights) ? world.insights.filter((i) => !i.dismissed) : [];
	const pending = Array.isArray(world.commitments) ? world.commitments.filter((c) => c.status === "pending") : [];
	const activeProjects = Array.isArray(world.projects) ? world.projects.filter((p) => ![
		"abandoned",
		"paused",
		"idea"
	].includes(p.status)) : [];
	const activeTasks = activeProjects.flatMap((project) => project.tasks.filter((task) => task.status !== "done").map((task) => ({
		project,
		task
	}))).sort((a, b) => {
		if (!a.task.due) return b.task.due ? 1 : 0;
		if (!b.task.due) return -1;
		return a.task.due.localeCompare(b.task.due);
	}).slice(0, 5);
	const todayKey = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const dailyBrief = world.dailyBrief?.date === todayKey ? world.dailyBrief : buildDailyBrief(world);
	const prompts = suggestedPrompts(world);
	const topGoal = [...Array.isArray(world.goals) ? world.goals : []].filter((g) => g.status === "active").sort((a, b) => a.priority - b.priority)[0];
	const ambientSummary = summarizeAmbientState({
		currentFocus: world.profile.currentFocus,
		presence: world.presence,
		projects: activeProjects,
		insights
	});
	const activeWindow = useActiveWindowSignal(world.activeWindowAwarenessEnabled);
	const liveContext = detectAmbientContext({
		currentFocus: world.profile.currentFocus,
		presence: world.presence,
		blockerCount: activeProjects.reduce((total, project) => total + (project.blockers?.length ?? 0), 0),
		insightCount: insights.length,
		activeProjectCount: activeProjects.length,
		activeWindow
	});
	const take = insights[0]?.body ?? (Array.isArray(world.projects) && world.projects.length ? "The world model is live. Start with the highest-leverage next action, not the most pleasant one." : "The board is empty. Tell me what you’re building.");
	const refreshCalendar = import_react.useCallback(async () => {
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
	import_react.useEffect(() => {
		refreshCalendar();
	}, [refreshCalendar]);
	import_react.useEffect(() => {
		let active = true;
		getModelRouterStatus().then((res) => {
			if (active) setProviders(res.providers);
		}).catch(() => {
			if (active) setProviders([]);
		});
		return () => {
			active = false;
		};
	}, []);
	const configuredProviders = providers.filter((p) => p.configured).length;
	const runningMissionsCount = world.missions.filter((m) => m.status === "running").length;
	const pendingPilotCount = (world.pilotActions ?? []).filter((a) => a.status === "pending").length;
	const voiceLockActive = world.speakerLock.enabled && world.speakerLock.vector.length === 16;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "pop-in flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
				style: popStyle(0),
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs tracking-[0.28em] text-muted uppercase",
							children: hourGreeting()
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
							className: "mt-2 font-display text-4xl leading-[1.05] text-fg sm:text-5xl",
							children: [name, "."]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base",
							children: world.profile.currentFocus ? `Current focus: ${world.profile.currentFocus}` : "Here’s where things actually stand."
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
						state: world.presence,
						showHudRings: true
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "max-w-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mb-2 flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
								children: "Chief"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(PresenceStatus, { state: world.presence })]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-sm leading-snug text-fg",
							children: take
						})]
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pop-in",
				style: popStyle(100),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(DailyBriefPanel, { brief: dailyBrief })
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pop-in",
				style: popStyle(150),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(LoopRail, {})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "pop-in grid gap-4 lg:grid-cols-[1.45fr_0.9fr]",
				style: popStyle(300),
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
								children: "Ambient state"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "mt-2 font-display text-2xl text-fg",
								children: "What Chief sees"
							})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
								tone: insights.some((i) => i.severity === "urgent") ? "danger" : "ok",
								className: insights.some((i) => i.severity === "urgent") ? "badge-pulse" : void 0,
								children: ambientSummary.statusLabel
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 text-sm leading-relaxed text-muted",
							children: ambientSummary.statusText
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mt-5 grid gap-3 sm:grid-cols-3",
							children: ambientSummary.signals.map((signal) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-[var(--radius-md)] bg-surface-2 p-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
									children: signal.label
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-2 text-sm text-fg",
									children: signal.value
								})]
							}, signal.label))
						}),
						world.activeWindowAwarenessEnabled && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-3 rounded-[var(--radius-md)] bg-surface-2 p-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
									children: "Foreground app · this device only"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-2 text-sm text-fg",
									children: activeWindow ? activeWindow.appName ?? "App name unavailable on this platform" : "Waiting for a reading"
								}),
								activeWindow && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-1 text-xs text-muted",
									children: [
										"In foreground ",
										activeWindow.minutesInApp,
										" min · idle",
										" ",
										Math.floor(activeWindow.idleSeconds / 60),
										" min"
									]
								})
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
							children: "Detected mode"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "mt-2 font-display text-xl text-fg",
							children: liveContext.mode
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 text-sm leading-relaxed text-muted",
							children: liveContext.guidance
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mt-4 rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm text-fg",
							children: liveContext.recommendedAction
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							className: "press mt-5 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 py-2 text-sm font-medium text-primary-fg",
							onClick: () => {
								const focus = ambientSummary.focusText === "Set a primary focus" && activeProjects[0] ? activeProjects[0].name : ambientSummary.focusText;
								world.setFocus(focus);
							},
							children: "Keep this focus"
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "pop-in",
				style: popStyle(520),
				children: /* @__PURE__ */ import_jsx_runtime.jsx(FocusSessionCard, {})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "pop-in rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				style: popStyle(560),
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
						children: "Live systems telemetry"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "mt-1 font-display text-2xl text-fg",
						children: "Active subsystems"
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
						tone: configuredProviders > 0 ? "ok" : "warn",
						children: providers.length > 0 ? `${configuredProviders}/${providers.length} routes ready` : "Checking routes"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/settings",
							className: "lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Cpu, { className: "size-3.5 text-sky-300" }), "Model route"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-2 text-sm font-medium capitalize text-fg",
									children: world.modelRouting.provider
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-0.5 text-xs text-muted",
									children: world.modelRouting.allowLocalFallback ? "Ollama fallback on" : "Cloud route only"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/missions",
							className: "lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Bot, { className: "size-3.5 text-sky-300" }), "Parallel missions"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-2 text-sm font-medium text-fg tabular-nums",
									children: [runningMissionsCount, " running"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-0.5 text-xs text-muted tabular-nums",
									children: [world.missions.length, " saved in workspace"]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/pilot",
							className: "lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: cn("size-3.5", pendingPilotCount > 0 ? "text-warn" : "text-ok") }), "Pilot queue"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-2 text-sm font-medium text-fg tabular-nums",
									children: [pendingPilotCount, " pending"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-0.5 text-xs text-muted",
									children: [
										"Confirm ",
										world.pilotSettings.confirmThreshold,
										"+ risk"
									]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/companion",
							className: "lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
									children: [voiceLockActive ? /* @__PURE__ */ import_jsx_runtime.jsx(Fingerprint, { className: "size-3.5 text-sky-300" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Waves, { className: "size-3.5 text-sky-300" }), "Voice & lock"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-2 text-sm font-medium text-fg",
									children: voiceLockActive ? "Voiceprint locked" : world.alwaysListening ? "Wake-word active" : "Standby"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-0.5 text-xs text-muted",
									children: world.fullDuplexEnabled ? "Full-duplex barge-in on" : "Push-to-interrupt"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "pop-in grid gap-4 lg:grid-cols-3",
				style: popStyle(600),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Panel, {
						title: "Today",
						hint: "Commitments and next actions",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mb-5 border-b border-border pb-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
										children: "Calendar · next up"
									}), calendarConnected && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										className: "press text-xs text-muted hover:text-fg",
										onClick: () => void refreshCalendar(),
										disabled: calendarLoading,
										children: "Refresh"
									})]
								}), calendarLoading ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-2 text-sm text-muted",
									children: "Checking your calendar…"
								}) : calendarError ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										role: "alert",
										className: "text-sm text-muted",
										children: calendarError
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										className: "press mt-2 text-xs text-fg underline underline-offset-4",
										onClick: () => void refreshCalendar(),
										children: "Try again"
									})]
								}) : !calendarConnected ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "mt-2 text-sm text-muted",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
											to: "/settings",
											className: "text-fg underline underline-offset-4",
											children: "Connect Google Calendar"
										}),
										" ",
										"for a read-only view of what’s coming up."
									]
								}) : calendarEvents.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-2 text-sm text-muted",
									children: "Nothing upcoming. Your schedule is clear."
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
									className: "mt-2 space-y-2",
									children: calendarEvents.slice(0, 3).map((event, index) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
										className: "flex gap-3",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "w-24 shrink-0 text-xs text-subtle",
											children: formatEventTime(event.start)
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "min-w-0 text-sm text-fg",
											children: event.summary
										})]
									}, `${event.start}-${event.summary}-${index}`))
								})]
							}),
							pending.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Empty, { children: "No open commitments." }) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "space-y-3",
								children: pending.slice(0, 5).map((c) => {
									const due = safeDate(c.due);
									return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
										className: "flex items-start justify-between gap-3",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-sm text-fg",
											children: c.title
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "mt-0.5 text-xs text-subtle",
											children: due ? formatDistanceToNow(due, { addSuffix: true }) : "No due date"
										})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
											tone: "warn",
											children: "open"
										})]
									}, c.id);
								})
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-5 border-t border-border pt-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
										children: "Tasks · next up"
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
										to: "/work",
										className: "text-xs text-muted hover:text-fg",
										children: "All work"
									})]
								}), activeTasks.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-2 text-sm text-muted",
									children: "No open project tasks."
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
									className: "mt-2 space-y-2",
									children: activeTasks.map(({ project, task }) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
										className: "flex items-start gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											className: "press mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-subtle hover:text-fg",
											"aria-label": `Mark ${task.title} complete`,
											title: "Mark complete",
											onClick: () => world.upsertProject({
												...project,
												lastTouched: (/* @__PURE__ */ new Date()).toISOString(),
												tasks: project.tasks.map((item) => item.id === task.id ? {
													...item,
													status: "done"
												} : item)
											}),
											children: /* @__PURE__ */ import_jsx_runtime.jsx(Circle, { className: "size-4" })
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
												to: "/work/$id",
												params: { id: project.id },
												className: "block text-sm text-fg hover:underline",
												children: task.title
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
												className: "mt-0.5 text-xs text-subtle",
												children: [
													project.name,
													task.due ? ` · due ${formatEventTime(task.due)}` : "",
													task.status === "blocked" ? " · blocked" : ""
												]
											})]
										})]
									}, `${project.id}-${task.id}`))
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/memory",
								className: "mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg",
								children: ["Memory vault ", /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "size-3.5" })]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Panel, {
						title: "Attention",
						hint: "Conflicts, drift, deadlines",
						children: insights.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Empty, { children: "Quiet. No contradictions detected." }) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "space-y-3",
							children: insights.slice(0, 4).map((i) => {
								const exiting = exitingInsightIds.has(i.id);
								return /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
									className: cn("flex gap-2", exiting && "insight-exit"),
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
													tone: severityTone(i.severity),
													className: i.severity === "urgent" ? "badge-pulse" : void 0,
													children: i.severity
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "truncate text-sm text-fg",
													children: i.title
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "mt-1 text-xs leading-relaxed text-muted",
												children: i.body
											})]
										}),
										i.pendingKind ? /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											className: "press inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:text-fg",
											"aria-label": "Approve",
											title: "Go ahead",
											disabled: exiting,
											onClick: () => exitInsight(i.id, () => world.approveInsight(i.id)),
											children: /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "size-3.5" })
										}) : null,
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											className: "press inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:text-fg",
											"aria-label": "Dismiss",
											disabled: exiting,
											onClick: () => exitInsight(i.id, () => world.dismissInsight(i.id)),
											children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-3.5" })
										})
									]
								}, i.id);
							})
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Panel, {
						title: "Priority",
						hint: topGoal ? topGoal.title : "No active goal",
						children: topGoal ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm leading-relaxed text-muted",
								children: topGoal.why
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-4 flex items-center justify-between text-xs text-subtle",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["P", topGoal.priority] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(CountUp, {
										value: topGoal.progress,
										suffix: "%"
									})
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Progress, {
								value: topGoal.progress,
								className: "mt-2"
							}),
							topGoal.deadline && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-3 text-xs text-subtle",
								children: ["Horizon ", format(parseISO(topGoal.deadline), "d MMM")]
							})
						] }) : /* @__PURE__ */ import_jsx_runtime.jsx(Empty, { children: "Set a goal and I’ll rank the board against it." })
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "pop-in",
				style: popStyle(750),
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mb-4 flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl text-fg",
						children: "Active work"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-sm text-muted",
						children: "Ranked by whether it actually serves the current goal."
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/work",
						className: "text-sm text-muted hover:text-fg",
						children: "All work"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
					children: [activeProjects.slice(0, 6).map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/work/$id",
						params: { id: p.id },
						className: "lift-on-hover rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)] transition-[box-shadow] duration-[var(--motion-quick)] hover:shadow-[var(--shadow-border-hover)]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
									className: "text-sm font-medium text-fg",
									children: p.name
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
									tone: lifecycleTone(p.status),
									children: p.status
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-2 line-clamp-2 text-xs leading-relaxed text-muted",
								children: p.nextAction
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-4 flex items-center justify-between text-xs text-subtle",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "tabular-nums",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(CountUp, {
										value: p.progress,
										suffix: "%"
									})
								}), p.blockers[0] && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "truncate text-warn",
									children: "Blocked"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Progress, {
								value: p.progress,
								className: "mt-2"
							})
						]
					}, p.id)), activeProjects.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx(Empty, { children: "No active projects yet." })]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "pop-in rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
				style: popStyle(900),
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "Talk to Chief"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-sm text-muted",
						children: "Ask for a briefing, a challenge, or a draft."
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/companion",
						className: "inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-primary px-4 text-sm font-medium text-primary-fg",
						children: ["Open companion", /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "size-4" })]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mt-5 flex flex-wrap gap-2",
					children: prompts.map((q) => /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "loop-rail rounded-[var(--radius-xl)] bg-surface px-2 py-3 shadow-[var(--shadow-border)]",
		children: LOOP.map((stage, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex min-w-0 items-center",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: cn("px-3 py-1 text-[0.65rem] tracking-[0.16em] uppercase", i === 0 ? "text-fg" : "text-subtle"),
				children: stage
			}), i < LOOP.length - 1 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-subtle",
				children: "→"
			})]
		}, stage))
	});
}
var BRIEF_LINE_ICON = {
	commitment: TriangleAlert,
	blocker: TriangleAlert,
	insight: Sparkles,
	"next-action": ArrowRight,
	portfolio: Scale
};
/**
* Built once a day by the diagnostics cron (daily-brief.ts), not re-derived
* client-side — this just renders whatever world.dailyBrief holds, so it
* matches exactly what the push notification already told you.
*/
function DailyBriefPanel({ brief }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
				children: "Today's brief"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "mt-2 font-display text-xl text-fg",
				children: brief.headline
			})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
				tone: "ok",
				children: brief.date
			})]
		}), brief.lines.length > 1 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
			className: "mt-4 space-y-2.5",
			children: brief.lines.slice(1).map((line, index) => {
				const Icon = BRIEF_LINE_ICON[line.kind];
				const content = /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "mt-0.5 size-3.5 shrink-0 text-subtle" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "text-sm text-fg",
					children: line.text
				})] });
				return /* @__PURE__ */ import_jsx_runtime.jsx("li", {
					className: "flex items-start gap-2",
					children: line.href ? /* @__PURE__ */ import_jsx_runtime.jsx("a", {
						href: line.href,
						className: "flex items-start gap-2 hover:text-fg",
						children: content
					}) : content
				}, `${line.kind}-${index}`);
			})
		}) : null]
	});
}
function Panel({ title, hint, children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "text-sm font-medium text-fg",
				children: title
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-1 text-xs text-subtle",
				children: hint
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-4",
				children
			})
		]
	});
}
function Empty({ children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("p", {
		className: "text-sm text-muted",
		children
	});
}
var SplitComponent = CommandPage;
export { SplitComponent as component };
