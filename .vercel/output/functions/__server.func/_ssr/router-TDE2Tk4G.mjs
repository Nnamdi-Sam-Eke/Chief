import { o as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D3KUYPsf.mjs";
import { Jt as literal, Xt as number, Zt as object, en as string, tn as union } from "../_libs/@better-auth/core+[...].mjs";
import { $t as require_react, C as useNavigate, S as Navigate, T as require_jsx_runtime, _ as Outlet, b as createRootRoute, d as require_react_dom, f as Scripts, g as createRouter, m as useRouterState, p as HeadContent, v as lazyRouteComponent, w as useRouter, x as Link, y as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as LoaderCircle, B as Compass, D as Minimize2, H as Clock3, J as Bell, K as Brain, O as Mic, P as Fingerprint, S as Plus, T as Monitor, X as ArrowRight, Y as BellRing, i as Waves, j as LayoutGrid, k as MessageSquare, l as Terminal, m as Settings, n as X, o as TriangleAlert, p as ShieldAlert, q as Bot, r as Waypoints, u as Square, x as Power, z as Cpu } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { a as cn, i as blankWorld, o as sampleWorld, s as uid } from "./demo-config-COBZjCE-.mjs";
import { n as persist, r as create, t as createJSONStorage } from "../_libs/zustand.mjs";
import { a as isValid, c as startOfDay, i as format, n as isBefore, o as isSameDay, s as differenceInCalendarDays, t as parseISO } from "../_libs/date-fns.mjs";
import { t as permissionAtLeast } from "./policy-DgJGvEvK.mjs";
import { a as PILOT_ACTION_KINDS, o as RESPONSE_STYLES, r as MODEL_PROVIDERS } from "./types-DOZnX5bG.mjs";
import { r as normalizeMissions } from "./mission-validation-BTORDEc5.mjs";
import { t as ReactRemoveScroll } from "../_libs/react-remove-scroll+[...].mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { i as getBearerToken, o as signOut, t as authClient } from "./client-CcMniV4z.mjs";
import { a as TSS_SERVER_FUNCTION, i as createServerFn, n as getServerFnById } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CstnknqA.mjs";
import { t as auth } from "./server-C7tgT5kz.mjs";
import { t as getUpcomingEvents } from "./google-calendar.server-CU8U36Kn.mjs";
import { t as executeRoutedChatCompletion } from "./model-router.server-BAuxJiT9.mjs";
import { t as assertSameSiteRequest } from "./isolation.server-5uOFKu-r.mjs";
import { t as requireUserId } from "./verify.server-MeWbWBlh.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-TDE2Tk4G.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
function AppErrorComponent({ error }) {
	const message = error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "An unexpected error occurred. Try reloading the page.";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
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
	import_react.useEffect(() => {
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
var Button = import_react.forwardRef(({ className, variant, size, type = "button", ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
	ref,
	type,
	className: cn(buttonVariants({
		variant,
		size
	}), className),
	...props
}));
Button.displayName = "Button";
var Input = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx("input", {
	ref,
	className: cn("flex h-11 w-full rounded-[var(--radius-md)] bg-surface-2 px-3 text-sm text-fg shadow-[var(--shadow-border)] placeholder:text-subtle", "transition-[box-shadow] duration-[var(--motion-quick)]", "focus-visible:outline-none focus-visible:shadow-[0_0_0_1px_var(--color-border-strong),0_0_0_4px_color-mix(in_oklab,var(--color-primary)_22%,transparent)]", "disabled:opacity-40", className),
	...props
}));
Input.displayName = "Input";
var state = {
	micLevel: 0,
	outputLevel: 0,
	bands: /* @__PURE__ */ new Float32Array(16),
	lastMicAt: 0,
	lastOutputAt: 0
};
function pushMicFrame(level, bands) {
	state.micLevel = Math.max(0, Math.min(1, level));
	state.lastMicAt = performance.now();
	if (bands && bands.length >= 16) for (let i = 0; i < 16; i += 1) state.bands[i] = Math.max(0, Math.min(1, bands[i]));
}
function pushOutputPulse(level) {
	state.outputLevel = Math.max(0, Math.min(1, level));
	state.lastOutputAt = performance.now();
}
function sampleAudioLevel(mode) {
	const now = performance.now();
	const micFresh = now - state.lastMicAt < 250;
	const outputFresh = now - state.lastOutputAt < 300;
	if (mode === "listening" && micFresh) return state.micLevel;
	if (mode === "speaking") {
		if (outputFresh) return Math.max(.28, state.outputLevel);
		const t = now * .001;
		const wave = .42 + .28 * Math.sin(t * 7.4) + .16 * Math.sin(t * 15.1 + 1.1) + .12 * Math.sin(t * 23.3 + 2.4);
		return Math.max(.15, Math.min(1, wave));
	}
	if (mode === "thinking") {
		const t = now * .001;
		return .22 + .14 * Math.sin(t * 3.1) + .06 * Math.sin(t * 6.7);
	}
	return micFresh ? state.micLevel * .35 : .06 + .03 * Math.sin(now * .0015);
}
var VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;
var FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform float u_level;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_accent;
uniform float u_speed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (v_uv - 0.5) * 2.25;
  float r = length(uv);
  float angle = atan(uv.y, uv.x);
  float t = u_time * u_speed;

  // Radial plasma displacement driven by live audio level
  float wobble = fbm(vec2(cos(angle) * 1.4 + t * 0.45, sin(angle) * 1.4 - t * 0.35));
  float pulse = 0.72 + u_level * 0.14 + (wobble - 0.5) * (0.09 + u_level * 0.16);

  // Outer atmospheric halo
  float halo = exp(-max(0.0, r - pulse * 0.78) * 3.8) * (0.38 + u_level * 0.32);

  // Inner neural filaments using warped FBM
  vec2 q = uv * (1.8 - u_level * 0.25);
  float f1 = fbm(q + vec2(t * 0.35, -t * 0.28));
  float f2 = fbm(q * 1.6 - vec2(t * 0.22, t * 0.42) + f1 * 1.8);
  float web = pow(abs(sin(f2 * 10.0 + angle * 2.0 - t * 1.3)), 6.0);

  // Rotating orbital scan arcs
  float ring1 = smoothstep(0.025, 0.0, abs(r - (pulse + 0.08))) * smoothstep(0.1, 0.9, sin(angle * 3.0 + t * 1.8));
  float ring2 = smoothstep(0.018, 0.0, abs(r - (pulse + 0.17))) * smoothstep(0.35, 1.0, sin(angle * 2.0 - t * 1.1));

  // Core sphere mask
  float sphere = smoothstep(pulse + 0.02, pulse - 0.03, r);
  float fresnel = pow(clamp(r / max(pulse, 0.001), 0.0, 1.0), 2.4);
  float coreGlow = exp(-r * r * 2.2) * (0.7 + u_level * 0.4);

  vec3 innerColor = mix(u_colorA, u_colorB, f2);
  innerColor += u_accent * web * (0.55 + u_level * 0.65);
  innerColor += u_accent * fresnel * 0.65;
  innerColor += vec3(0.95, 0.98, 1.0) * coreGlow * 0.35;

  vec3 col = innerColor * sphere;
  col += mix(u_colorB, u_accent, 0.5) * halo;
  col += u_accent * (ring1 * 0.75 + ring2 * 0.5);

  float alpha = clamp(sphere + halo * 0.9 + ring1 + ring2, 0.0, 1.0);
  // True premultiplied alpha so transparent Electron windows never render halos or white squares
  col = clamp(col, vec3(0.0), vec3(alpha));
  outColor = vec4(col, alpha);
}`;
var STATE_PALETTE = {
	idle: {
		a: [
			.07,
			.18,
			.38
		],
		b: [
			.16,
			.48,
			.88
		],
		accent: [
			.46,
			.78,
			1
		],
		speed: .48
	},
	listening: {
		a: [
			.04,
			.32,
			.42
		],
		b: [
			.08,
			.74,
			.92
		],
		accent: [
			.58,
			.96,
			1
		],
		speed: .95
	},
	thinking: {
		a: [
			.19,
			.12,
			.44
		],
		b: [
			.46,
			.34,
			.95
		],
		accent: [
			.76,
			.68,
			1
		],
		speed: 1.45
	},
	speaking: {
		a: [
			.06,
			.36,
			.56
		],
		b: [
			.18,
			.82,
			.98
		],
		accent: [
			.82,
			.98,
			1
		],
		speed: 1.25
	},
	mission: {
		a: [
			.04,
			.28,
			.26
		],
		b: [
			.09,
			.72,
			.58
		],
		accent: [
			.48,
			.98,
			.82
		],
		speed: 1.15
	},
	alert: {
		a: [
			.36,
			.18,
			.04
		],
		b: [
			.88,
			.54,
			.12
		],
		accent: [
			1,
			.84,
			.42
		],
		speed: 1.35
	}
};
function compileShader(gl, type, source) {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}
function drawFallbackCanvas(ctx, w, h, t, level, state) {
	ctx.clearRect(0, 0, w, h);
	const cx = w / 2;
	const cy = h / 2;
	const r = Math.min(w, h) * .31 * (1 + level * .16);
	const p = STATE_PALETTE[state];
	const rgb = (c, a) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`;
	const halo = ctx.createRadialGradient(cx, cy, r * .25, cx, cy, r * 1.45);
	halo.addColorStop(0, rgb(p.accent, .85));
	halo.addColorStop(.45, rgb(p.b, .55));
	halo.addColorStop(.75, rgb(p.a, .2));
	halo.addColorStop(1, rgb(p.a, 0));
	ctx.fillStyle = halo;
	ctx.beginPath();
	ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
	ctx.fill();
	ctx.save();
	ctx.translate(cx, cy);
	ctx.rotate(t * p.speed * .8);
	ctx.strokeStyle = rgb(p.accent, .72);
	ctx.lineWidth = Math.max(1.2, w * .012);
	ctx.beginPath();
	ctx.arc(0, 0, r * 1.12, 0, Math.PI * .8);
	ctx.stroke();
	ctx.rotate(-t * p.speed * 1.45);
	ctx.strokeStyle = rgb(p.b, .5);
	ctx.beginPath();
	ctx.arc(0, 0, r * 1.24, Math.PI * .3, Math.PI * 1.1);
	ctx.stroke();
	ctx.restore();
}
function NeuralOrb({ state = "idle", mode, size = "md", showHudRings = false, audioReactive = true, className }) {
	const effectiveMode = mode ?? state;
	const canvasRef = import_react.useRef(null);
	const modeRef = import_react.useRef(effectiveMode);
	const audioReactiveRef = import_react.useRef(audioReactive);
	modeRef.current = effectiveMode;
	audioReactiveRef.current = audioReactive;
	import_react.useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const rect = canvas.getBoundingClientRect();
		const width = Math.max(48, Math.round((rect.width || 96) * dpr));
		const height = Math.max(48, Math.round((rect.height || 96) * dpr));
		canvas.width = width;
		canvas.height = height;
		let gl = null;
		try {
			gl = canvas.getContext("webgl2", {
				alpha: true,
				premultipliedAlpha: true,
				antialias: true,
				preserveDrawingBuffer: false
			});
		} catch {
			gl = null;
		}
		const startFallback = () => {
			const ctx = canvas.getContext("2d");
			if (!ctx) return () => {};
			let fallbackRaf = 0;
			const start = performance.now();
			const renderFallback = (now) => {
				const current = modeRef.current;
				const audioState = current === "mission" || current === "alert" ? "idle" : current;
				const t = (now - start) * .001;
				const autonomousLevel = current === "alert" ? .24 + Math.sin(t * 2.8) * .14 + Math.sin(t * 5.2) * .05 : .14 + Math.sin(t * 1.15) * .08 + Math.sin(t * 2.35 + .8) * .04;
				const level = reduced ? .08 : audioReactiveRef.current ? sampleAudioLevel(audioState) : autonomousLevel;
				drawFallbackCanvas(ctx, width, height, t, level, current);
				if (!reduced) fallbackRaf = requestAnimationFrame(renderFallback);
			};
			fallbackRaf = requestAnimationFrame(renderFallback);
			return () => cancelAnimationFrame(fallbackRaf);
		};
		if (!gl) return startFallback();
		const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
		const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
		if (!vert || !frag) return;
		const program = gl.createProgram();
		if (!program) return;
		gl.attachShader(program, vert);
		gl.attachShader(program, frag);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			1
		]), gl.STATIC_DRAW);
		const posLoc = gl.getAttribLocation(program, "a_pos");
		gl.enableVertexAttribArray(posLoc);
		gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
		const uTime = gl.getUniformLocation(program, "u_time");
		const uLevel = gl.getUniformLocation(program, "u_level");
		const uColorA = gl.getUniformLocation(program, "u_colorA");
		const uColorB = gl.getUniformLocation(program, "u_colorB");
		const uAccent = gl.getUniformLocation(program, "u_accent");
		const uSpeed = gl.getUniformLocation(program, "u_speed");
		gl.useProgram(program);
		gl.viewport(0, 0, width, height);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		let raf = 0;
		let smoothedLevel = .08;
		let stopFallback = null;
		const start = performance.now();
		const onContextLost = (event) => {
			event.preventDefault();
			cancelAnimationFrame(raf);
			stopFallback = startFallback();
		};
		canvas.addEventListener("webglcontextlost", onContextLost);
		const frame = (now) => {
			const current = modeRef.current;
			const audioState = current === "mission" || current === "alert" ? "idle" : current;
			const palette = STATE_PALETTE[current];
			const t = (now - start) * .001;
			const autonomousLevel = current === "alert" ? .26 + Math.sin(t * 2.9) * .14 + Math.cos(t * 4.4) * .06 : .16 + Math.sin(t * 1.05) * .09 + Math.cos(t * 2.15 + .6) * .05;
			const targetLevel = reduced ? .08 : audioReactiveRef.current ? sampleAudioLevel(audioState) : autonomousLevel;
			smoothedLevel += (targetLevel - smoothedLevel) * .16;
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.uniform1f(uTime, t);
			gl.uniform1f(uLevel, smoothedLevel);
			gl.uniform3f(uColorA, palette.a[0], palette.a[1], palette.a[2]);
			gl.uniform3f(uColorB, palette.b[0], palette.b[1], palette.b[2]);
			gl.uniform3f(uAccent, palette.accent[0], palette.accent[1], palette.accent[2]);
			gl.uniform1f(uSpeed, reduced ? .15 : audioReactiveRef.current ? palette.speed : Math.max(palette.speed, .78));
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			if (!reduced) raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			stopFallback?.();
			canvas.removeEventListener("webglcontextlost", onContextLost);
			gl.deleteBuffer(buf);
			gl.deleteProgram(program);
			gl.deleteShader(vert);
			gl.deleteShader(frag);
		};
	}, [size]);
	const sizeClass = size === "sm" ? "size-12" : size === "lg" ? "size-20" : size === "hud" ? "size-48 sm:size-60" : "size-[4.75rem]";
	const rings = showHudRings || size === "hud";
	const ringColor = effectiveMode === "mission" ? "text-emerald-300/45" : effectiveMode === "alert" ? "text-amber-300/55" : effectiveMode === "thinking" ? "text-violet-300/45" : "text-sky-300/40";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: cn("relative inline-flex shrink-0 items-center justify-center", sizeClass, className),
		"data-state": effectiveMode,
		role: "img",
		"aria-label": `Chief neural orb (${effectiveMode})`,
		children: [rings && /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			viewBox: "0 0 200 200",
			className: cn("pointer-events-none absolute inset-[-14%] size-[128%] transition-colors duration-300", ringColor),
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "100",
					cy: "100",
					r: "92",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "0.7",
					strokeDasharray: "3 7",
					className: "origin-center animate-[spin_28s_linear_infinite]"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "100",
					cy: "100",
					r: "83",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "1.2",
					strokeDasharray: "48 24 14 28",
					className: "origin-center opacity-70 animate-[spin_16s_linear_infinite_reverse]"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
					cx: "100",
					cy: "100",
					r: "74",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "0.6",
					strokeDasharray: "2 10",
					className: "origin-center opacity-50 animate-[spin_22s_linear_infinite]"
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
			ref: canvasRef,
			className: "relative size-full"
		})]
	});
}
var labels = {
	idle: "Idle",
	listening: "Listening",
	thinking: "Thinking",
	speaking: "Speaking"
};
function PresenceOrb({ state = "idle", mode, size = "md", showHudRings = false, audioReactive = true, className }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(NeuralOrb, {
		state,
		mode,
		size,
		showHudRings,
		audioReactive,
		className
	});
}
function PresenceStatus({ state, className }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
		className: cn("presence-status", className),
		"data-state": state,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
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
var RISK_ORDER = [
	"low",
	"medium",
	"high"
];
var PILOT_KIND_META = {
	"world.create_task": {
		label: "Create task",
		defaultRisk: "low",
		description: "Adds a task to one of your active projects."
	},
	"world.update_project_status": {
		label: "Update project",
		defaultRisk: "low",
		description: "Updates a project's status or next action."
	},
	"world.capture_note": {
		label: "Save memory",
		defaultRisk: "low",
		description: "Records a durable fact or note in Memory."
	},
	"world.schedule_decision_review": {
		label: "Schedule review",
		defaultRisk: "low",
		description: "Sets a review date on an existing decision."
	},
	"draft.prepare_email": {
		label: "Draft email",
		defaultRisk: "medium",
		description: "Creates an email draft in Memory → Drafts (never auto-sends)."
	},
	"mission.launch": {
		label: "Launch mission",
		defaultRisk: "medium",
		description: "Starts a parallel specialist mission on the Mission Desk."
	},
	"browser.open_url": {
		label: "Open URL",
		defaultRisk: "medium",
		description: "Opens a verified http(s) link after confirmation."
	},
	"system.copy_snippet": {
		label: "Copy snippet",
		defaultRisk: "low",
		description: "Copies a prepared text or command snippet to your clipboard."
	},
	"desktop.launch_app": {
		label: "Desktop command",
		defaultRisk: "high",
		description: "Requests an Electron desktop shell action or prepares a local launcher command."
	}
};
function riskRequiresConfirmation(risk, threshold) {
	return RISK_ORDER.indexOf(risk) >= RISK_ORDER.indexOf(threshold);
}
/** Validates external URLs strictly to http(s) so javascript:/data:/file: can never execute. */
function validateSafeHttpUrl(raw) {
	try {
		const parsed = new URL(raw.trim());
		if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
		return parsed.toString();
	} catch {
		return null;
	}
}
function createPilotAction(input) {
	const meta = PILOT_KIND_META[input.kind];
	const sanitizedParams = {};
	if (input.params) {
		for (const [k, v] of Object.entries(input.params)) if (typeof v === "string") sanitizedParams[k] = v.slice(0, 2e3);
	}
	return {
		id: uid("pilot"),
		kind: input.kind,
		title: input.title.trim().slice(0, 140),
		summary: input.summary.trim().slice(0, 400),
		risk: meta.defaultRisk,
		params: sanitizedParams,
		status: "pending",
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		source: input.source ?? "pilot"
	};
}
async function executePilotAction(action, store) {
	const p = action.params;
	switch (action.kind) {
		case "world.create_task": {
			const taskTitle = (p.title || action.title).trim();
			const project = store.projects.find((item) => item.id === p.projectId) ?? store.projects.find((item) => p.projectName ? item.name.toLowerCase().includes(p.projectName.toLowerCase()) : false) ?? store.projects[0];
			if (!project) return {
				ok: false,
				message: "No project available to attach this task to."
			};
			store.upsertProject({
				...project,
				tasks: [...project.tasks, {
					id: uid("task"),
					title: taskTitle,
					status: "todo"
				}],
				lastTouched: (/* @__PURE__ */ new Date()).toISOString()
			});
			return {
				ok: true,
				message: `Added task "${taskTitle}" to ${project.name}.`
			};
		}
		case "world.update_project_status": {
			const project = store.projects.find((item) => item.id === p.projectId) ?? store.projects[0];
			if (!project) return {
				ok: false,
				message: "Project not found."
			};
			store.upsertProject({
				...project,
				nextAction: p.nextAction?.trim() || project.nextAction,
				status: p.status || project.status,
				lastTouched: (/* @__PURE__ */ new Date()).toISOString()
			});
			return {
				ok: true,
				message: `Updated ${project.name}.`
			};
		}
		case "world.capture_note": {
			const content = (p.content || action.summary || action.title).trim();
			store.addMemory({
				kind: "semantic",
				content,
				source: "pilot",
				confidence: "fact",
				tags: ["pilot"]
			});
			return {
				ok: true,
				message: "Saved note to Memory."
			};
		}
		case "world.schedule_decision_review": {
			const decision = store.decisions.find((d) => d.id === p.decisionId) ?? store.decisions[0];
			if (!decision) return {
				ok: false,
				message: "Decision not found."
			};
			const reviewAt = p.reviewAt || new Date(Date.now() + 6048e5).toISOString().slice(0, 10);
			store.upsertDecision({
				...decision,
				reviewAt,
				status: "revisit"
			});
			return {
				ok: true,
				message: `Scheduled review on ${reviewAt}.`
			};
		}
		case "draft.prepare_email": {
			const to = (p.to || "").trim();
			const subject = (p.subject || action.title).trim();
			const body = (p.body || action.summary).trim();
			store.ingestReply(`Pilot action: prepare email draft`, `Prepared an email draft to ${to || "unspecified recipient"} in Memory → Drafts.`, { emailDrafts: [{
				to,
				subject,
				body
			}] });
			return {
				ok: true,
				message: "Email draft created in Memory → Drafts (review before sending)."
			};
		}
		case "mission.launch": return {
			ok: true,
			message: `Ready to launch mission: "${(p.objective || action.title).trim()}". Open Mission Desk to monitor progress.`
		};
		case "browser.open_url": {
			const safeUrl = validateSafeHttpUrl(p.url || "");
			if (!safeUrl) return {
				ok: false,
				message: "Blocked unsafe URL. Only http(s) links are allowed."
			};
			const a = document.createElement("a");
			a.href = safeUrl;
			a.target = "_blank";
			a.rel = "noopener noreferrer";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			return {
				ok: true,
				message: `Opened ${safeUrl}`
			};
		}
		case "system.copy_snippet": {
			const text = (p.snippet || p.content || action.summary).trim();
			if (!navigator.clipboard) return {
				ok: false,
				message: "Clipboard API unavailable in this browser."
			};
			await navigator.clipboard.writeText(text);
			return {
				ok: true,
				message: "Copied snippet to clipboard."
			};
		}
		case "desktop.launch_app": {
			const target = (p.target || p.app || action.title).trim();
			if (window.chief && p.url) {
				const safeUrl = validateSafeHttpUrl(p.url);
				if (safeUrl) {
					window.chief.openExternal(safeUrl);
					return {
						ok: true,
						message: `Opened ${safeUrl} via desktop shell.`
					};
				}
			}
			if (window.chief?.launchApp && target) {
				const launch = await window.chief.launchApp(target);
				if (launch.ok) return {
					ok: true,
					message: launch.message || `Launched ${target}.`
				};
				return {
					ok: false,
					message: launch.error || `"${target}" isn't in your desktop allowlist. Update Desktop Hands in Settings.`
				};
			}
			if (navigator.clipboard) await navigator.clipboard.writeText(target).catch(() => void 0);
			return {
				ok: true,
				message: window.chief ? `Prepared desktop action "${target}".` : `Browser sandbox cannot launch OS apps directly — copied "${target}" to clipboard.`
			};
		}
		default: return {
			ok: false,
			message: "Unsupported Pilot action kind."
		};
	}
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
		pilotActions: [...world.pilotActions ?? []],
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
	for (const proposed of payload.pilotActions ?? []) {
		if (!proposed?.kind || !PILOT_ACTION_KINDS.includes(proposed.kind) || !proposed.title?.trim()) continue;
		const action = createPilotAction({
			kind: proposed.kind,
			title: proposed.title,
			summary: proposed.summary || proposed.title,
			params: proposed.params,
			source: "chat"
		});
		next.pilotActions.unshift(action);
	}
	if (next.memories.length > 80) next.memories = next.memories.slice(-80);
	if (next.insights.length > 24) next.insights = next.insights.slice(0, 24);
	if (next.drafts.length > 12) next.drafts = next.drafts.slice(0, 12);
	if (next.pilotActions.length > 40) next.pilotActions = next.pilotActions.slice(0, 40);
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
	const { ambientModeEnabled: _ambientModeEnabled, launchOnStartup: _launchOnStartup, screenContextEnabled: _screenContextEnabled, localFileAccessEnabled: _localFileAccessEnabled, activeWindowAwarenessEnabled: _activeWindowAwarenessEnabled, alwaysListening: _alwaysListening, ambientNudgesEnabled: _ambientNudgesEnabled, tabIdlePromptsEnabled: _tabIdlePromptsEnabled, speakerLock: _speakerLock, fullDuplexEnabled: _fullDuplexEnabled, ...syncedWorld } = world;
	return syncedWorld;
}
/**
* Strip zustand actions/hydration flags off the store, leaving CompanionWorld
* data. Local storage persists this directly; server sync filters device-only
* settings from it in toSyncedWorld().
*/
function toPersistedWorld(s) {
	const { _hasHydrated: _h, presence: _pr, voiceInputMode: _vim, setHasHydrated: _a, setPresence: _sp, setVoiceInputMode: _svim, completeOnboarding: _b, resetWorld: _c, importWorld: _d, setProfile: _e, setPolicy: _f, setVoiceEnabled: _g, setAlwaysListening: _al, setAmbientSettings: _am, setResearchWatches: _research, upsertMission: _upsertMission, addMessage: _i, undoMutation: _undoMutation, ingestReply: _j, dismissInsight: _k, approveInsight: _k2, refreshInsights: _l, upsertProject: _m, upsertGoal: _n, upsertIdea: _o, upsertDecision: _p, upsertCommitment: _q, addMemory: _r, remove: _s, capture: _t, touchProject: _u, setFocus: _v, setModelRouting: _smr, setPilotSettings: _sps, proposePilotAction: _ppa, resolvePilotAction: _rpa, clearPilotHistory: _cph, setSpeakerLock: _ssl, setFullDuplexEnabled: _sfd, ...world } = s;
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
		dailyBrief: value.dailyBrief,
		modelRouting: {
			provider: value.modelRouting?.provider && MODEL_PROVIDERS.includes(value.modelRouting.provider) ? value.modelRouting.provider : base.modelRouting.provider,
			allowLocalFallback: typeof value.modelRouting?.allowLocalFallback === "boolean" ? value.modelRouting.allowLocalFallback : base.modelRouting.allowLocalFallback
		},
		pilotActions: Array.isArray(value.pilotActions) ? value.pilotActions.slice(0, 40) : [],
		pilotSettings: {
			enabled: typeof value.pilotSettings?.enabled === "boolean" ? value.pilotSettings.enabled : base.pilotSettings.enabled,
			confirmThreshold: value.pilotSettings?.confirmThreshold === "low" || value.pilotSettings?.confirmThreshold === "medium" || value.pilotSettings?.confirmThreshold === "high" ? value.pilotSettings.confirmThreshold : base.pilotSettings.confirmThreshold
		},
		speakerLock: {
			enabled: Boolean(value.speakerLock?.enabled),
			threshold: typeof value.speakerLock?.threshold === "number" && value.speakerLock.threshold >= .5 && value.speakerLock.threshold <= .98 ? value.speakerLock.threshold : .8,
			enrolledSamples: typeof value.speakerLock?.enrolledSamples === "number" ? value.speakerLock.enrolledSamples : 0,
			vector: Array.isArray(value.speakerLock?.vector) ? value.speakerLock.vector.filter((n) => typeof n === "number") : [],
			enrolledAt: value.speakerLock?.enrolledAt
		},
		fullDuplexEnabled: Boolean(value.fullDuplexEnabled)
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
		const existingPilotIds = new Set((s.pilotActions ?? []).map((a) => a.id));
		const newPilotActionIds = (world.pilotActions ?? []).filter((a) => !existingPilotIds.has(a.id)).map((a) => a.id);
		const assistant = {
			id: uid("msg"),
			role: "assistant",
			content: reply,
			created: (/* @__PURE__ */ new Date()).toISOString(),
			mutations: applied,
			draft,
			...newPilotActionIds.length > 0 ? { pilotActionIds: newPilotActionIds } : {}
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
	} })),
	setModelRouting: (patch) => set((s) => ({ modelRouting: {
		...s.modelRouting,
		...patch
	} })),
	setPilotSettings: (patch) => set((s) => ({ pilotSettings: {
		...s.pilotSettings,
		...patch
	} })),
	proposePilotAction: (action) => set((s) => ({ pilotActions: [action, ...s.pilotActions ?? []].slice(0, 40) })),
	resolvePilotAction: (id, status, result) => set((s) => ({ pilotActions: (s.pilotActions ?? []).map((item) => item.id === id ? {
		...item,
		status,
		result,
		resolvedAt: (/* @__PURE__ */ new Date()).toISOString()
	} : item) })),
	clearPilotHistory: () => set((s) => ({ pilotActions: (s.pilotActions ?? []).filter((item) => item.status === "pending") })),
	setSpeakerLock: (patch) => set((s) => ({ speakerLock: {
		...s.speakerLock,
		...patch
	} })),
	setFullDuplexEnabled: (v) => set({ fullDuplexEnabled: v })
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
	const [step, setStep] = import_react.useState(0);
	const [name, setName] = import_react.useState("");
	if (step === 0) return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bg px-6",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "grain pointer-events-none absolute inset-0 opacity-60" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative flex w-full max-w-lg flex-col items-center text-center",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
					size: "lg",
					className: "rise mb-8"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "rise text-xs tracking-[0.28em] text-muted uppercase",
					style: { animationDelay: "80ms" },
					children: "Operating partner"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "rise mt-4 font-display text-5xl leading-none text-fg sm:text-6xl",
					style: { animationDelay: "140ms" },
					children: "Chief"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "rise mt-5 max-w-md text-base leading-relaxed text-muted",
					style: { animationDelay: "220ms" },
					children: "Not a chatbot. A persistent partner that observes, remembers, reasons, and — when you allow it — acts."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
					className: "rise mt-10 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[0.7rem] tracking-[0.18em] text-subtle uppercase",
					style: { animationDelay: "320ms" },
					children: LOOP.map((stage, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "flex items-center gap-4",
						children: [i > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "hidden text-border-strong sm:inline",
							children: "/"
						}), stage]
					}, stage))
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					className: "rise mt-12 min-w-44",
					onClick: () => setStep(1),
					style: { animationDelay: "420ms" },
					children: ["Continue", /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, {})]
				})
			]
		})]
	});
	if (step === 1) return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "flex min-h-dvh flex-col items-center justify-center bg-bg px-6",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "w-full max-w-md",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "Identity"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-3 font-display text-4xl leading-tight text-fg",
					children: "What should I call you?"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-3 text-sm leading-relaxed text-muted",
					children: "I’ll use this across briefings, commitments, and the world model."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					className: "mt-8 space-y-6",
					onSubmit: (e) => {
						e.preventDefault();
						if (name.trim()) setStep(2);
					},
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						autoFocus: true,
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "Your name",
						"aria-label": "Your name"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						type: "submit",
						disabled: !name.trim(),
						className: "w-full",
						children: ["Next", /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, {})]
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "flex min-h-dvh flex-col items-center justify-center bg-bg px-6 py-12",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "w-full max-w-lg",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "World model"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-3 font-display text-4xl leading-tight text-fg",
					children: "How should we begin?"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-3 text-sm leading-relaxed text-muted",
					children: "Explore a clearly fictional sample workspace, or start empty and let Chief learn about your own priorities."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-8 grid gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Choice, {
						title: "Explore a sample workspace",
						body: "See how projects, goals, decisions, and commitments connect. All sample details are fictional.",
						onClick: () => complete(name, "sample"),
						featured: true
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Choice, {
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
	return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		type: "button",
		onClick,
		className: cn("rounded-[var(--radius-xl)] p-5 text-left shadow-[var(--shadow-border)] transition-[box-shadow,background-color] duration-[var(--motion-quick)] hover:shadow-[var(--shadow-border-hover)]", featured ? "bg-surface-2" : "bg-surface"),
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "font-medium text-fg",
			children: title
		}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "mt-2 text-sm leading-relaxed text-muted",
			children: body
		})]
	});
}
var __defProp$19 = Object.defineProperty;
var __name$19 = (target, value) => __defProp$19(target, "name", {
	value,
	configurable: true
});
function concatAriaDescribedby(...values) {
	const ids = /* @__PURE__ */ new Set();
	for (const value of values) {
		if (typeof value !== "string") continue;
		for (const id of value.trim().split(/\s+/)) if (id) ids.add(id);
	}
	return ids.size > 0 ? Array.from(ids).join(" ") : void 0;
}
__name$19(concatAriaDescribedby, "concatAriaDescribedby");
var canUseDOM = !!(typeof window !== "undefined" && window.document && window.document.createElement);
var __defProp$18 = Object.defineProperty;
var __name$18 = (target, value) => __defProp$18(target, "name", {
	value,
	configurable: true
});
function composeEventHandlers(originalEventHandler, ourEventHandler, { checkForDefaultPrevented = true } = {}) {
	return /* @__PURE__ */ __name$18(function handleEvent(event) {
		originalEventHandler?.(event);
		if (checkForDefaultPrevented === false || !event || !event.defaultPrevented) return ourEventHandler?.(event);
	}, "handleEvent");
}
__name$18(composeEventHandlers, "composeEventHandlers");
function isDocument(node) {
	return node.nodeType === Node.DOCUMENT_NODE;
}
__name$18(isDocument, "isDocument");
function getOwnerWindow(element) {
	if (!canUseDOM) throw new Error("Cannot access window outside of the DOM");
	return getOwnerDocument(element).defaultView ?? window;
}
__name$18(getOwnerWindow, "getOwnerWindow");
function getOwnerDocument(element) {
	if (!canUseDOM) throw new Error("Cannot access document outside of the DOM");
	if (element && isDocument(element)) return element;
	return element?.ownerDocument ?? document;
}
__name$18(getOwnerDocument, "getOwnerDocument");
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
__name$18(getActiveElement, "getActiveElement");
function isDocumentOrShadowRoot(node) {
	return node.nodeType === Node.DOCUMENT_NODE || node.nodeType === Node.DOCUMENT_FRAGMENT_NODE && "activeElement" in node;
}
__name$18(isDocumentOrShadowRoot, "isDocumentOrShadowRoot");
function getRootActiveElement(node) {
	const ownerDocument = getOwnerDocument(node);
	const rootNode = node.getRootNode();
	if (isDocumentOrShadowRoot(rootNode)) return rootNode.activeElement ?? ownerDocument.activeElement;
	return ownerDocument.activeElement;
}
__name$18(getRootActiveElement, "getRootActiveElement");
function isFrame(element) {
	return element.tagName === "IFRAME";
}
__name$18(isFrame, "isFrame");
function getTabbableCandidates(container, { acceptNode, position } = {}) {
	const nodes = [];
	const document2 = getOwnerDocument(container);
	const isUntabbableRadio = createUntabbableRadioCheck();
	const walker = document2.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, { acceptNode: /* @__PURE__ */ __name$18((node) => {
		if (node === position) return NodeFilter.FILTER_ACCEPT;
		return acceptNode ? acceptNode(node) : isTabbableCandidate(node) && !isUntabbableRadio(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	}, "acceptNode") });
	while (walker.nextNode()) nodes.push(walker.currentNode);
	return nodes;
}
__name$18(getTabbableCandidates, "getTabbableCandidates");
function getNextTabbableCandidates(candidates, element) {
	const nextCandidates = candidates.slice(candidates.findIndex((candidate) => candidate === element) + 1);
	if (!element || !isRadioInputElement(element)) return nextCandidates;
	return nextCandidates.filter((candidate) => !isRadioInputElement(candidate) || candidate.checked || !isInSameRadioGroup(candidate, element));
}
__name$18(getNextTabbableCandidates, "getNextTabbableCandidates");
function createUntabbableRadioCheck() {
	const skippedRadios = /* @__PURE__ */ new Set();
	const visitedRadios = /* @__PURE__ */ new Set();
	return /* @__PURE__ */ __name$18(function isUntabbableRadio(element) {
		if (isRadioInputElement(element) && !visitedRadios.has(element)) {
			const radioGroup = getRadioGroup(element);
			const checkedRadio = radioGroup.find((radio) => radio.checked && isTabbableCandidate(radio) && isVisible(radio) && !radio.closest("[inert]"));
			for (const radio of radioGroup) {
				visitedRadios.add(radio);
				if (checkedRadio && radio !== checkedRadio) skippedRadios.add(radio);
			}
		}
		return skippedRadios.has(element);
	}, "isUntabbableRadio");
}
__name$18(createUntabbableRadioCheck, "createUntabbableRadioCheck");
function isInSameRadioGroup(element, otherElement) {
	if (!isRadioInputElement(element) || !isRadioInputElement(otherElement)) return false;
	if (element === otherElement) return true;
	return element.name !== "" && element.name === otherElement.name && element.form === otherElement.form && element.getRootNode() === otherElement.getRootNode();
}
__name$18(isInSameRadioGroup, "isInSameRadioGroup");
function getRadioGroup(radio) {
	if (!radio.name) return [radio];
	const rootNode = radio.getRootNode();
	return Array.from(rootNode.querySelectorAll("input[type=\"radio\"]")).filter((otherRadio) => isInSameRadioGroup(otherRadio, radio));
}
__name$18(getRadioGroup, "getRadioGroup");
function isNode(target) {
	return target != null && typeof target.nodeType === "number";
}
__name$18(isNode, "isNode");
function isShadowRoot(node) {
	return node.nodeType === Node.DOCUMENT_FRAGMENT_NODE && "host" in node;
}
__name$18(isShadowRoot, "isShadowRoot");
function isDOMElement(node) {
	return node.nodeType === Node.ELEMENT_NODE;
}
__name$18(isDOMElement, "isDOMElement");
function isHTMLElement(element) {
	return "offsetParent" in element;
}
__name$18(isHTMLElement, "isHTMLElement");
function isSVGElement(element) {
	return "ownerSVGElement" in element;
}
__name$18(isSVGElement, "isSVGElement");
function isHTMLOrSVGElement(element) {
	return "offsetParent" in element || "ownerSVGElement" in element;
}
__name$18(isHTMLOrSVGElement, "isHTMLOrSVGElement");
function isFormElement(element) {
	return element?.tagName === "FORM";
}
__name$18(isFormElement, "isFormElement");
function addFormResetListener(form, onReset) {
	const ownerWindow = getOwnerWindow(form);
	let pendingReset = null;
	const handleReset = /* @__PURE__ */ __name$18((event) => {
		pendingReset?.settle();
		const eventPath = event.composedPath();
		const lastTarget = eventPath[eventPath.length - 1];
		const discard = /* @__PURE__ */ __name$18(() => {
			pendingReset = null;
			lastTarget?.removeEventListener("reset", handlePathEnd);
			ownerWindow.clearTimeout(timerId);
		}, "discard");
		const settle = /* @__PURE__ */ __name$18(() => {
			discard();
			if (!event.defaultPrevented) onReset(event);
		}, "settle");
		const handlePathEnd = /* @__PURE__ */ __name$18((endEvent) => {
			if (endEvent === event) settle();
		}, "handlePathEnd");
		lastTarget?.addEventListener("reset", handlePathEnd);
		const timerId = ownerWindow.setTimeout(settle);
		pendingReset = {
			settle,
			discard
		};
	}, "handleReset");
	form.addEventListener("reset", handleReset);
	return () => {
		form.removeEventListener("reset", handleReset);
		pendingReset?.discard();
	};
}
__name$18(addFormResetListener, "addFormResetListener");
function isInputElement(element) {
	return element.tagName === "INPUT";
}
__name$18(isInputElement, "isInputElement");
function isRadioInputElement(element) {
	return element.tagName === "INPUT" && element.type === "radio";
}
__name$18(isRadioInputElement, "isRadioInputElement");
function isFieldsetDisabled(element) {
	return getFieldsets(element).some((fieldset) => fieldset.disabled);
}
__name$18(isFieldsetDisabled, "isFieldsetDisabled");
function getFieldsets(element) {
	const fieldsets = [];
	let fieldset = element?.closest("fieldset");
	while (fieldset) {
		if (!Array.from(fieldset.children).find((child) => child.tagName === "LEGEND")?.contains(element)) fieldsets.push(fieldset);
		fieldset = fieldset.parentElement?.closest("fieldset");
	}
	return fieldsets;
}
__name$18(getFieldsets, "getFieldsets");
function isTabbableCandidate(element) {
	const isHiddenInput = isInputElement(element) && element.type === "hidden";
	if (element.disabled || element.matches(":disabled") || element.hidden || isHiddenInput) return false;
	return element.tabIndex >= 0;
}
__name$18(isTabbableCandidate, "isTabbableCandidate");
function getTabbableEdges(container) {
	const candidates = getTabbableCandidates(container);
	return [findVisible(candidates, container), findVisible(candidates.reverse(), container)];
}
__name$18(getTabbableEdges, "getTabbableEdges");
function findVisible(elements, container) {
	const canUseCheckVisibility = typeof container.checkVisibility === "function" && container.checkVisibility({ checkVisibilityCSS: true });
	for (const element of elements) if (!(canUseCheckVisibility ? !element.checkVisibility({ checkVisibilityCSS: true }) : isHidden(element, { upTo: container }))) return element;
}
__name$18(findVisible, "findVisible");
function isVisible(element) {
	return element.checkVisibility?.({ checkVisibilityCSS: true }) ?? !isHidden(element, {});
}
__name$18(isVisible, "isVisible");
function isHidden(node, { upTo }) {
	const ownerWindow = getOwnerWindow(node);
	if (ownerWindow.getComputedStyle(node).visibility === "hidden") return true;
	while (node) {
		if (upTo !== void 0 && node === upTo) return false;
		if (ownerWindow.getComputedStyle(node).display === "none") return true;
		node = node.parentElement;
	}
	return false;
}
__name$18(isHidden, "isHidden");
function getRadixDataAttributes(component, part) {
	return { [`data-radix-${component + "-" + part}`]: "" };
}
__name$18(getRadixDataAttributes, "getRadixDataAttributes");
function queryRadixElement(component, part, element) {
	if (!element) return null;
	return element.querySelector(`[data-radix-${component}-${part}]`);
}
__name$18(queryRadixElement, "queryRadixElement");
function closestRadixElement(component, part, element) {
	if (!element) return null;
	return element.closest(`[data-radix-${component}-${part}]`);
}
__name$18(closestRadixElement, "closestRadixElement");
var __defProp$17 = Object.defineProperty;
var __name$17 = (target, value) => __defProp$17(target, "name", {
	value,
	configurable: true
});
function setRef$1(ref, value) {
	if (typeof ref === "function") return ref(value);
	else if (ref !== null && ref !== void 0) ref.current = value;
}
__name$17(setRef$1, "setRef");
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
__name$17(composeRefs, "composeRefs");
function useComposedRefs(...refs) {
	return import_react.useCallback(composeRefs(...refs), refs);
}
__name$17(useComposedRefs, "useComposedRefs");
var __defProp$16 = Object.defineProperty;
var __name$16 = (target, value) => __defProp$16(target, "name", {
	value,
	configurable: true
});
// @__NO_SIDE_EFFECTS__
function createContext2(rootComponentName, defaultContext) {
	const Context = import_react.createContext(defaultContext);
	Context.displayName = rootComponentName + "Context";
	const Provider = /* @__PURE__ */ __name$16((props) => {
		const { children, ...context } = props;
		const value = import_react.useMemo(() => context, Object.values(context));
		return /* @__PURE__ */ import_jsx_runtime.jsx(Context.Provider, {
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
	__name$16(useContext2, "useContext");
	return [Provider, useContext2];
}
__name$16(createContext2, "createContext");
// @__NO_SIDE_EFFECTS__
function createContextScope(scopeName, createContextScopeDeps = []) {
	let defaultContexts = [];
	function createContext3(rootComponentName, defaultContext) {
		const BaseContext = import_react.createContext(defaultContext);
		BaseContext.displayName = rootComponentName + "Context";
		const index = defaultContexts.length;
		defaultContexts = [...defaultContexts, defaultContext];
		const Provider = /* @__PURE__ */ __name$16((props) => {
			const { scope, children, ...context } = props;
			const Context = scope?.[scopeName]?.[index] || BaseContext;
			const value = import_react.useMemo(() => context, Object.values(context));
			return /* @__PURE__ */ import_jsx_runtime.jsx(Context.Provider, {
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
		__name$16(useContext2, "useContext");
		return [Provider, useContext2];
	}
	__name$16(createContext3, "createContext");
	const createScope = /* @__PURE__ */ __name$16(() => {
		const scopeContexts = defaultContexts.map((defaultContext) => {
			return import_react.createContext(defaultContext);
		});
		return /* @__PURE__ */ __name$16(function useScope(scope) {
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
__name$16(createContextScope, "createContextScope");
function composeContextScopes(...scopes) {
	const baseScope = scopes[0];
	if (scopes.length === 1) return baseScope;
	const createScope = /* @__PURE__ */ __name$16(() => {
		const scopeHooks = scopes.map((createScope2) => ({
			useScope: createScope2(),
			scopeName: createScope2.scopeName
		}));
		return /* @__PURE__ */ __name$16(function useComposedScopes(overrideScopes) {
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
__name$16(composeContextScopes, "composeContextScopes");
var useLayoutEffect2 = canUseDOM ? import_react.useLayoutEffect : () => {};
var __defProp$15 = Object.defineProperty;
var __name$15 = (target, value) => __defProp$15(target, "name", {
	value,
	configurable: true
});
var useReactId = import_react[" useId ".trim().toString()];
var count = 0;
function useIdModern(deterministicId) {
	const id = useReactId();
	return deterministicId || `radix-${id}`;
}
__name$15(useIdModern, "useIdModern");
function useIdLegacy(deterministicId) {
	const [id, setId] = import_react.useState(void 0);
	useLayoutEffect2(() => {
		if (!deterministicId) setId((reactId) => reactId ?? String(count++));
	}, [deterministicId]);
	return deterministicId || (id ? `radix-${id}` : "");
}
__name$15(useIdLegacy, "useIdLegacy");
var useId = typeof useReactId === "function" ? useIdModern : useIdLegacy;
var __defProp$14 = Object.defineProperty;
var __name$14 = (target, value) => __defProp$14(target, "name", {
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
__name$14(useEffectEvent, "useEffectEvent");
var __defProp$13 = Object.defineProperty;
var __name$13 = (target, value) => __defProp$13(target, "name", {
	value,
	configurable: true
});
var useInsertionEffect = import_react[" useInsertionEffect ".trim().toString()] || useLayoutEffect2;
function useControllableState({ prop, defaultProp, onChange = /* @__PURE__ */ __name$13(() => {}, "onChange"), caller }) {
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
__name$13(useControllableState, "useControllableState");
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
__name$13(useUncontrolledState, "useUncontrolledState");
function isFunction$1(value) {
	return typeof value === "function";
}
__name$13(isFunction$1, "isFunction");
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
__name$13(useControllableStateReducer, "useControllableStateReducer");
var __defProp$12 = Object.defineProperty;
var __name$12 = (target, value) => __defProp$12(target, "name", {
	value,
	configurable: true
});
function isFunction(value) {
	return !(!value || "[object Function]" !== {}.toString.call(value));
}
__name$12(isFunction, "isFunction");
function isPromiseLike(value) {
	return typeof value === "object" && value !== null && "then" in value;
}
__name$12(isPromiseLike, "isPromiseLike");
var __defProp$11 = Object.defineProperty;
var __name$11 = (target, value) => __defProp$11(target, "name", {
	value,
	configurable: true
});
var use$1 = import_react[" use ".trim().toString()];
var REACT_LAZY_TYPE = Symbol.for("react.lazy");
function isLazyComponent(element) {
	return element != null && typeof element === "object" && "$$typeof" in element && element.$$typeof === REACT_LAZY_TYPE && "_payload" in element && isPromiseLike(element._payload);
}
__name$11(isLazyComponent, "isLazyComponent");
function whenMouse(handler) {
	return (event) => event.pointerType === "mouse" ? handler(event) : void 0;
}
__name$11(whenMouse, "whenMouse");
function useUnwrappedLazy(value) {
	let unwrapped = value;
	while (isLazyComponent(unwrapped) && typeof use$1 === "function") unwrapped = use$1(unwrapped._payload);
	return unwrapped;
}
__name$11(useUnwrappedLazy, "useUnwrappedLazy");
var __defProp$10 = Object.defineProperty;
var __name$10 = (target, value) => __defProp$10(target, "name", {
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
__name$10(createSlot, "createSlot");
var SLOTTABLE_IDENTIFIER = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function createSlottable(ownerName) {
	const Slottable2 = /* @__PURE__ */ __name$10((props) => "child" in props ? props.children(props.child) : props.children, "Slottable");
	Slottable2.displayName = `${ownerName}.Slottable`;
	Slottable2.__radixId = SLOTTABLE_IDENTIFIER;
	return Slottable2;
}
__name$10(createSlottable, "createSlottable");
var getSlottableElementFromSlottable = /* @__PURE__ */ __name$10((slottable, child) => {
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
		else if (propName === "aria-describedby") overrideProps[propName] = concatAriaDescribedby(childPropValue, slotPropValue);
	}
	return {
		...slotProps,
		...overrideProps
	};
}
__name$10(mergeProps, "mergeProps");
function getElementRef$1(element) {
	let getter = Object.getOwnPropertyDescriptor(element.props, "ref")?.get;
	let mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
	if (mayWarn) return element.ref;
	getter = Object.getOwnPropertyDescriptor(element, "ref")?.get;
	mayWarn = getter && "isReactWarning" in getter && getter.isReactWarning;
	if (mayWarn) return element.props.ref;
	return element.props.ref || element.ref;
}
__name$10(getElementRef$1, "getElementRef");
function isSlottable(child) {
	return import_react.isValidElement(child) && typeof child.type === "function" && "__radixId" in child.type && child.type.__radixId === SLOTTABLE_IDENTIFIER;
}
__name$10(isSlottable, "isSlottable");
var createSlotError = /* @__PURE__ */ __name$10((ownerName) => {
	return `${ownerName} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`;
}, "createSlotError");
var createSlottableError = /* @__PURE__ */ __name$10((ownerName) => {
	return `${ownerName} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`;
}, "createSlottableError");
var __defProp$9 = Object.defineProperty;
var __name$9 = (target, value) => __defProp$9(target, "name", {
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
		return /* @__PURE__ */ import_jsx_runtime.jsx(Comp, {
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
__name$9(dispatchDiscreteCustomEvent, "dispatchDiscreteCustomEvent");
var __defProp$8 = Object.defineProperty;
var __name$8 = (target, value) => __defProp$8(target, "name", {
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
__name$8(useCallbackRef, "useCallbackRef");
var __defProp$7 = Object.defineProperty;
var __name$7 = (target, value) => __defProp$7(target, "name", {
	value,
	configurable: true
});
var [createDismissableLayerProviderContext, createDismissableLayerScope] = /* @__PURE__ */ createContextScope("DismissableLayer");
var [DismissableLayerProviderContextProvider, useDismissableLayerProviderContext] = createDismissableLayerProviderContext("DismissableLayerProvider", { onInertElementsAdded: /* @__PURE__ */ __name$7(() => void 0, "onInertElementsAdded") });
var CONTEXT_UPDATE = "dismissableLayer.update";
var POINTER_DOWN_OUTSIDE = "dismissableLayer.pointerDownOutside";
var FOCUS_OUTSIDE = "dismissableLayer.focusOutside";
var originalBodyPointerEvents;
var DismissableLayerContext = import_react.createContext({
	layers: /* @__PURE__ */ new Set(),
	layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
	branches: /* @__PURE__ */ new Set(),
	inertCallbacks: /* @__PURE__ */ new Map(),
	dismissableSurfaces: /* @__PURE__ */ new Set(),
	parentLayerRefs: /* @__PURE__ */ new WeakMap()
});
var ParentLayerContext = import_react.createContext(null);
var bodyPointerEventsObserver = null;
var DismissableLayer = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$7(function DismissableLayer2(props, forwardedRef) {
	const { disableOutsidePointerEvents = false, deferPointerDownOutside = false, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, onDismiss, __scopeDismissableLayer, ...layerProps } = props;
	const context = import_react.useContext(DismissableLayerContext);
	const parentLayerRef = import_react.useContext(ParentLayerContext);
	const [node, setNode] = import_react.useState(null);
	const nodeRef = import_react.useRef(null);
	const ownerDocument = canUseDOM ? getOwnerDocument(node) : void 0;
	const [, force] = import_react.useState({});
	const composedRefs = useComposedRefs(forwardedRef, setNode, nodeRef);
	const layers = Array.from(context.layers);
	const highestLayerWithOutsidePointerEventsDisabledIndex = Math.max(-1, ...Array.from(context.layersWithOutsidePointerEventsDisabled, (layer) => layers.indexOf(layer)));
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
		shouldHandlePointerDownOutside: import_react.useCallback((event) => {
			if (!isNode(event.composedPath()[0] ?? event.target)) return false;
			const isPointerDownOnBranch = [...context.branches].some((branch) => isEventWithinElement(event, branch));
			return isPointerEventsEnabled && !isPointerDownOnBranch;
		}, [context.branches, isPointerEventsEnabled])
	});
	const isMountingRef = import_react.useRef(true);
	import_react.useEffect(() => {
		isMountingRef.current = true;
		const timerId = window.setTimeout(() => {
			isMountingRef.current = false;
		}, 0);
		return () => window.clearTimeout(timerId);
	}, []);
	const focusOutside = useFocusOutside((event) => {
		if (isDeferredPointerDownOutsideRef.current) return;
		const target = event.target;
		if ([...context.branches].some((branch) => branch.contains(target))) return;
		if (isMountingRef.current && isInsideAncestorLayer(context.parentLayerRefs, parentLayerRef, target)) return;
		onFocusOutside?.(event);
		onInteractOutside?.(event);
		if (!event.defaultPrevented) onDismiss?.();
	}, ownerDocument);
	const handleKeyDown = useCallbackRef((event) => {
		if (event.key !== "Escape") return;
		if (event.isComposing || event.keyCode === 229) return;
		const activeLayers = Array.from(context.layers);
		if (!(node != null && activeLayers[activeLayers.length - 1] === node)) return;
		onEscapeKeyDown?.(event);
		if (!event.defaultPrevented && onDismiss) {
			event.preventDefault();
			onDismiss();
		}
	});
	import_react.useEffect(() => {
		if (!node || !ownerDocument) return;
		ownerDocument.addEventListener("keydown", handleKeyDown, { capture: true });
		return () => ownerDocument.removeEventListener("keydown", handleKeyDown, { capture: true });
	}, [
		ownerDocument,
		node,
		handleKeyDown
	]);
	const { onInertElementsAdded } = useDismissableLayerProviderContext("DismissableLayer", __scopeDismissableLayer);
	import_react.useEffect(() => {
		if (!node || !ownerDocument) return;
		if (disableOutsidePointerEvents) {
			if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
				originalBodyPointerEvents = ownerDocument.body.style.pointerEvents;
				ownerDocument.body.style.pointerEvents = "none";
				bodyPointerEventsObserver = observeBodyPointerEvents(ownerDocument, context);
			}
			context.layersWithOutsidePointerEventsDisabled.add(node);
			context.inertCallbacks.set(node, onInertElementsAdded);
		}
		addLayer(context, node, parentLayerRef);
		dispatchUpdate();
		return () => {
			if (disableOutsidePointerEvents) {
				context.layersWithOutsidePointerEventsDisabled.delete(node);
				context.inertCallbacks.delete(node);
				if (context.layersWithOutsidePointerEventsDisabled.size === 0) {
					ownerDocument.body.style.pointerEvents = originalBodyPointerEvents;
					bodyPointerEventsObserver?.disconnect();
					bodyPointerEventsObserver = null;
				}
			}
		};
	}, [
		node,
		ownerDocument,
		disableOutsidePointerEvents,
		context,
		parentLayerRef,
		onInertElementsAdded
	]);
	import_react.useEffect(() => {
		return () => {
			if (!node) return;
			context.layers.delete(node);
			context.layersWithOutsidePointerEventsDisabled.delete(node);
			context.parentLayerRefs.delete(node);
			context.inertCallbacks.delete(node);
			dispatchUpdate();
		};
	}, [node, context]);
	import_react.useEffect(() => {
		const handleUpdate = /* @__PURE__ */ __name$7(() => force({}), "handleUpdate");
		document.addEventListener(CONTEXT_UPDATE, handleUpdate);
		return () => {
			document.removeEventListener(CONTEXT_UPDATE, handleUpdate);
		};
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx(ParentLayerContext.Provider, {
		value: nodeRef,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.div, {
			...layerProps,
			ref: composedRefs,
			style: {
				pointerEvents: isBodyPointerEventsDisabled ? isPointerEventsEnabled ? "auto" : "none" : void 0,
				...props.style
			},
			onFocusCapture: composeEventHandlers(props.onFocusCapture, focusOutside.onFocusCapture),
			onBlurCapture: composeEventHandlers(props.onBlurCapture, focusOutside.onBlurCapture),
			onPointerDownCapture: composeEventHandlers(props.onPointerDownCapture, pointerDownOutside.onPointerDownCapture)
		})
	});
}, "DismissableLayer"));
function addLayer(context, layer, parentLayerRef) {
	if (parentLayerRef) context.parentLayerRefs.set(layer, parentLayerRef);
	if (context.layers.has(layer)) return;
	const layers = [...context.layers];
	const firstNestedLayerIndex = layers.findIndex((otherLayer) => isNestedLayer(context.parentLayerRefs, otherLayer, layer));
	if (firstNestedLayerIndex === -1) {
		context.layers.add(layer);
		return;
	}
	layers.splice(firstNestedLayerIndex, 0, layer);
	context.layers.clear();
	for (const orderedLayer of layers) context.layers.add(orderedLayer);
}
__name$7(addLayer, "addLayer");
function isInsideAncestorLayer(parentLayerRefs, parentLayerRef, target) {
	let ancestorLayer = parentLayerRef?.current;
	while (ancestorLayer) {
		if (ancestorLayer.contains(target)) return true;
		ancestorLayer = parentLayerRefs.get(ancestorLayer)?.current;
	}
	return false;
}
__name$7(isInsideAncestorLayer, "isInsideAncestorLayer");
function isNestedLayer(parentLayerRefs, layer, ancestorLayer) {
	let parentLayer = parentLayerRefs.get(layer)?.current;
	while (parentLayer) {
		if (parentLayer === ancestorLayer) return true;
		parentLayer = parentLayerRefs.get(parentLayer)?.current;
	}
	return false;
}
__name$7(isNestedLayer, "isNestedLayer");
var NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS = /* @__PURE__ */ __name$7(() => {}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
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
__name$7(useDismissableLayerSurface, "useDismissableLayerSurface");
var IS_TRUE = /* @__PURE__ */ __name$7(() => true, "IS_TRUE");
function usePointerDownOutside(onPointerDownOutside, args) {
	const { ownerDocument: ownerDocumentProp, deferPointerDownOutside = false, isDeferredPointerDownOutsideRef, dismissableSurfaces, shouldHandlePointerDownOutside = IS_TRUE } = args;
	const handlePointerDownOutside = useCallbackRef(onPointerDownOutside);
	const isPointerInsideReactTreeRef = import_react.useRef(false);
	const isPointerDownOutsideRef = import_react.useRef(false);
	const interceptedOutsideInteractionEventsRef = import_react.useRef(/* @__PURE__ */ new Map());
	const handleClickRef = import_react.useRef((_event) => {});
	import_react.useEffect(() => {
		const ownerDocument = ownerDocumentProp ?? getOwnerDocument(null);
		let isListening = true;
		let outsidePointerId = null;
		const timers = /* @__PURE__ */ new Set();
		function resetOutsideInteraction() {
			outsidePointerId = null;
			isPointerDownOutsideRef.current = false;
			isDeferredPointerDownOutsideRef.current = false;
			interceptedOutsideInteractionEventsRef.current.clear();
		}
		__name$7(resetOutsideInteraction, "resetOutsideInteraction");
		function isOutsideInteractionIntercepted() {
			return Array.from(interceptedOutsideInteractionEventsRef.current.values()).some(Boolean);
		}
		__name$7(isOutsideInteractionIntercepted, "isOutsideInteractionIntercepted");
		function handleInteractionCapture(event) {
			if (!isPointerDownOutsideRef.current) return;
			if (![...dismissableSurfaces].some((surface) => isEventWithinElement(event, surface))) interceptedOutsideInteractionEventsRef.current.set(event.type, true);
			if (event.type === "click") {
				const timerId2 = window.setTimeout(() => {
					timers.delete(timerId2);
					if (isPointerDownOutsideRef.current) handleClickRef.current(event);
				}, 0);
				timers.add(timerId2);
			}
		}
		__name$7(handleInteractionCapture, "handleInteractionCapture");
		function handleInteractionBubble(event) {
			if (isPointerDownOutsideRef.current) interceptedOutsideInteractionEventsRef.current.set(event.type, false);
		}
		__name$7(handleInteractionBubble, "handleInteractionBubble");
		const handlePointerDown = /* @__PURE__ */ __name$7((event) => {
			if ((event.composedPath()[0] ?? event.target) && !isPointerInsideReactTreeRef.current) {
				let handleAndDispatchPointerDownOutsideEvent2 = function() {
					ownerDocument.removeEventListener("click", handleClickRef.current);
					const wasOutsideInteractionIntercepted = deferPointerDownOutside && isOutsideInteractionIntercepted();
					resetOutsideInteraction();
					if (!wasOutsideInteractionIntercepted) handleAndDispatchCustomEvent(POINTER_DOWN_OUTSIDE, handlePointerDownOutside, eventDetail, { discrete: true });
				};
				__name$7(handleAndDispatchPointerDownOutsideEvent2, "handleAndDispatchPointerDownOutsideEvent");
				if (!shouldHandlePointerDownOutside(event)) {
					ownerDocument.removeEventListener("click", handleClickRef.current);
					resetOutsideInteraction();
					isPointerInsideReactTreeRef.current = false;
					return;
				}
				const eventDetail = { originalEvent: event };
				const shouldDefer = event.pointerType === "touch" || event.button === 0 && (deferPointerDownOutside || event.pointerType === "pen");
				outsidePointerId = event.pointerId;
				isPointerDownOutsideRef.current = true;
				isDeferredPointerDownOutsideRef.current = shouldDefer;
				interceptedOutsideInteractionEventsRef.current.clear();
				if (!shouldDefer) handleAndDispatchPointerDownOutsideEvent2();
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
		const handlePointerCancel = /* @__PURE__ */ __name$7((event) => {
			if (!isPointerDownOutsideRef.current || event.pointerId !== outsidePointerId) return;
			ownerDocument.removeEventListener("click", handleClickRef.current);
			resetOutsideInteraction();
		}, "handlePointerCancel");
		ownerDocument.addEventListener("pointercancel", handlePointerCancel, true);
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
			ownerDocument.removeEventListener("pointercancel", handlePointerCancel, true);
			ownerDocument.removeEventListener("click", handleClickRef.current);
			for (const eventName of outsideInteractionEvents) {
				ownerDocument.removeEventListener(eventName, handleInteractionCapture, true);
				ownerDocument.removeEventListener(eventName, handleInteractionBubble);
			}
		};
	}, [
		ownerDocumentProp,
		handlePointerDownOutside,
		deferPointerDownOutside,
		isDeferredPointerDownOutsideRef,
		dismissableSurfaces,
		shouldHandlePointerDownOutside
	]);
	return { onPointerDownCapture: /* @__PURE__ */ __name$7(() => isPointerInsideReactTreeRef.current = true, "onPointerDownCapture") };
}
__name$7(usePointerDownOutside, "usePointerDownOutside");
function useFocusOutside(onFocusOutside, ownerDocumentProp) {
	const handleFocusOutside = useCallbackRef(onFocusOutside);
	const isFocusInsideReactTreeRef = import_react.useRef(false);
	const lastFocusedBeforeWindowBlurRef = import_react.useRef(null);
	import_react.useEffect(() => {
		const ownerDocument = ownerDocumentProp ?? getOwnerDocument(null);
		const ownerWindow = getOwnerWindow(ownerDocument);
		let clearLastFocusedTimer;
		const handleFocus = /* @__PURE__ */ __name$7((event) => {
			if (event.target && !isFocusInsideReactTreeRef.current && event.target !== lastFocusedBeforeWindowBlurRef.current) handleAndDispatchCustomEvent(FOCUS_OUTSIDE, handleFocusOutside, { originalEvent: event }, { discrete: false });
		}, "handleFocus");
		ownerDocument.addEventListener("focusin", handleFocus);
		const handleWindowBlur = /* @__PURE__ */ __name$7(() => {
			if (clearLastFocusedTimer !== void 0) {
				ownerWindow.clearTimeout(clearLastFocusedTimer);
				clearLastFocusedTimer = void 0;
			}
			lastFocusedBeforeWindowBlurRef.current = ownerDocument.activeElement;
		}, "handleWindowBlur");
		const handleWindowFocus = /* @__PURE__ */ __name$7(() => {
			if (clearLastFocusedTimer !== void 0) ownerWindow.clearTimeout(clearLastFocusedTimer);
			clearLastFocusedTimer = ownerWindow.setTimeout(() => {
				lastFocusedBeforeWindowBlurRef.current = null;
				clearLastFocusedTimer = void 0;
			}, 0);
		}, "handleWindowFocus");
		ownerWindow.addEventListener("blur", handleWindowBlur);
		ownerWindow.addEventListener("focus", handleWindowFocus);
		return () => {
			ownerDocument.removeEventListener("focusin", handleFocus);
			ownerWindow.removeEventListener("blur", handleWindowBlur);
			ownerWindow.removeEventListener("focus", handleWindowFocus);
			if (clearLastFocusedTimer !== void 0) ownerWindow.clearTimeout(clearLastFocusedTimer);
			lastFocusedBeforeWindowBlurRef.current = null;
		};
	}, [ownerDocumentProp, handleFocusOutside]);
	return {
		onFocusCapture: /* @__PURE__ */ __name$7(() => isFocusInsideReactTreeRef.current = true, "onFocusCapture"),
		onBlurCapture: /* @__PURE__ */ __name$7(() => isFocusInsideReactTreeRef.current = false, "onBlurCapture")
	};
}
__name$7(useFocusOutside, "useFocusOutside");
function isEventWithinElement(event, element) {
	const path = event.composedPath();
	if (path.length > 0) return path.includes(element);
	return isNode(event.target) && element.contains(event.target);
}
__name$7(isEventWithinElement, "isEventWithinElement");
function dispatchUpdate() {
	const event = new CustomEvent(CONTEXT_UPDATE);
	document.dispatchEvent(event);
}
__name$7(dispatchUpdate, "dispatchUpdate");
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
__name$7(handleAndDispatchCustomEvent, "handleAndDispatchCustomEvent");
function observeBodyPointerEvents(ownerDocument, context) {
	const body = ownerDocument.body;
	const observer = new MutationObserver((mutations) => {
		const addedNodes = /* @__PURE__ */ new Set();
		for (const mutation of mutations) for (const addedNode of mutation.addedNodes) if (isAnyElement(addedNode) && isStylableElement(addedNode) && (addedNode.style.pointerEvents === "" || addedNode.style.pointerEvents === "inherit")) addedNodes.add(addedNode);
		if (addedNodes.size === 0) return;
		const disabledLayers = [...context.layers].filter((layer) => context.layersWithOutsidePointerEventsDisabled.has(layer));
		const topLayer = disabledLayers[disabledLayers.length - 1];
		(topLayer ? context.inertCallbacks.get(topLayer) : void 0)?.(addedNodes);
	});
	observer.observe(body, { childList: true });
	return observer;
}
__name$7(observeBodyPointerEvents, "observeBodyPointerEvents");
function isAnyElement(node) {
	const view = node.ownerDocument?.defaultView;
	return view ? node instanceof view.Element : node instanceof Element;
}
__name$7(isAnyElement, "isAnyElement");
function isStylableElement(node) {
	return "style" in node && node.style != null && typeof node.style === "object";
}
__name$7(isStylableElement, "isStylableElement");
var __defProp$6 = Object.defineProperty;
var __name$6 = (target, value) => __defProp$6(target, "name", {
	value,
	configurable: true
});
function arrayRemove(array, item) {
	const copy = [...array];
	const index = copy.indexOf(item);
	if (index !== -1) copy.splice(index, 1);
	return copy;
}
__name$6(arrayRemove, "arrayRemove");
function arrayInsert(array, item, index) {
	return [
		...array.slice(0, index),
		item,
		...array.slice(index)
	];
}
__name$6(arrayInsert, "arrayInsert");
function wrapArray(array, index) {
	if (!Number.isInteger(index) || index < 0) return [...array];
	return array.map((_, r) => array[(index + r) % array.length]);
}
__name$6(wrapArray, "wrapArray");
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
var ParentFocusScopeContext = import_react.createContext(null);
ParentFocusScopeContext.displayName = "ParentFocusScopeContext";
var TabBoundaryContext = import_react.createContext(null);
TabBoundaryContext.displayName = "FocusScopeTabBoundaryContext";
var FocusScope = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$5(function FocusScope2(props, forwardedRef) {
	const { loop = false, trapped = false, branches, onMountAutoFocus: onMountAutoFocusProp, onUnmountAutoFocus: onUnmountAutoFocusProp, ...scopeProps } = props;
	const [container, setContainer] = import_react.useState(null);
	const onMountAutoFocus = useCallbackRef(onMountAutoFocusProp);
	const onUnmountAutoFocus = useCallbackRef(onUnmountAutoFocusProp);
	const lastFocusedElementRef = import_react.useRef(null);
	const unmountTimerRef = import_react.useRef(void 0);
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
	const parentTabBoundary = import_react.useContext(TabBoundaryContext);
	const parentMountState = import_react.useContext(ParentFocusScopeContext);
	const mountState = import_react.useRef({
		isMounted: false,
		pendingNestedMounts: /* @__PURE__ */ new Set()
	}).current;
	import_react.useEffect(() => {
		if (!trapped || !container) return;
		let isRestoringFocus = false;
		function restoreFocus() {
			if (isRestoringFocus) return;
			isRestoringFocus = true;
			try {
				focus(lastFocusedElementRef.current, { select: true });
			} finally {
				isRestoringFocus = false;
			}
		}
		__name$5(restoreFocus, "restoreFocus");
		const eventsHandledInRoot = /* @__PURE__ */ new WeakSet();
		function handleFocusIn(event) {
			eventsHandledInRoot.add(event);
			if (focusScope.paused || !container) return;
			const target = event.target;
			if (isTargetInScope(target)) lastFocusedElementRef.current = target;
			else restoreFocus();
		}
		__name$5(handleFocusIn, "handleFocusIn");
		function handleFocusOut(event) {
			if (focusScope.paused || !container) return;
			const relatedTarget = event.relatedTarget;
			if (relatedTarget === null) return;
			if (!isTargetInScope(relatedTarget)) restoreFocus();
		}
		__name$5(handleFocusOut, "handleFocusOut");
		function handleMutations(mutations) {
			if (!container) return;
			if (getRootActiveElement(container) !== getOwnerDocument(container).body) return;
			if (isTargetInScope(lastFocusedElementRef.current)) return;
			for (const mutation of mutations) if (mutation.removedNodes.length > 0) {
				focus(container);
				return;
			}
		}
		__name$5(handleMutations, "handleMutations");
		function handleDocumentFocusIn(event) {
			if (!eventsHandledInRoot.has(event)) handleFocusIn(event);
		}
		__name$5(handleDocumentFocusIn, "handleDocumentFocusIn");
		const rootNode = getRootNode(container);
		const ownerDocument = getOwnerDocument(container);
		rootNode.addEventListener("focusin", handleFocusIn);
		rootNode.addEventListener("focusout", handleFocusOut);
		if (rootNode !== ownerDocument) ownerDocument.addEventListener("focusin", handleDocumentFocusIn);
		const mutationObserver = new MutationObserver(handleMutations);
		mutationObserver.observe(container, {
			childList: true,
			subtree: true
		});
		return () => {
			rootNode.removeEventListener("focusin", handleFocusIn);
			rootNode.removeEventListener("focusout", handleFocusOut);
			ownerDocument.removeEventListener("focusin", handleDocumentFocusIn);
			mutationObserver.disconnect();
		};
	}, [
		trapped,
		container,
		focusScope.paused,
		isTargetInScope
	]);
	import_react.useEffect(() => {
		let unmount;
		function mount(parentMount) {
			const focusedElementBeforeMount = parentMount ? parentMount.focusedElementBeforeMount : getRootActiveElement(container ?? getOwnerDocument(container));
			if (container) unmount = mountFocusScope(container, focusedElementBeforeMount, Boolean(parentMount));
			mountState.isMounted = true;
			for (const mountNestedScope of mountState.pendingNestedMounts) mountNestedScope({ focusedElementBeforeMount });
			mountState.pendingNestedMounts.clear();
		}
		__name$5(mount, "mount");
		function mountFocusScope(container2, focusedElementBeforeMount, isMountingWithParent) {
			window.clearTimeout(unmountTimerRef.current);
			unmountTimerRef.current = void 0;
			focusScopesStack.add(focusScope);
			const focusedElement = getRootActiveElement(container2);
			const hasFocusedCandidate = container2.contains(focusedElementBeforeMount);
			const previouslyFocusedElement = container2.contains(focusedElement) ? focusedElementBeforeMount : focusedElement;
			if (!hasFocusedCandidate) {
				const mountEvent = new CustomEvent(AUTOFOCUS_ON_MOUNT, EVENT_OPTIONS);
				container2.addEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
				container2.dispatchEvent(mountEvent);
				if (!mountEvent.defaultPrevented) {
					focusFirst(removeLinks(getTabbableCandidates(container2)), { select: true });
					if (getRootActiveElement(container2) === focusedElement && !container2.contains(focusedElement)) focus(container2);
				}
			}
			const ownerDocument = getOwnerDocument(container2);
			const rootNode = getRootNode(container2);
			let stopWaitingForFocus;
			if (isMountingWithParent && !isTargetInScope(getRootActiveElement(container2))) {
				focusScopesStack.remove(focusScope);
				focusScope.pause();
				const activate = /* @__PURE__ */ __name$5(() => {
					stopWaitingForFocus?.();
					focusScope.resume();
					focusScopesStack.add(focusScope);
				}, "activate");
				const handleFocusOut = /* @__PURE__ */ __name$5((event) => {
					if (isTargetInScope(event.relatedTarget)) activate();
				}, "handleFocusOut");
				const handleFocusIn = /* @__PURE__ */ __name$5((event) => {
					if (isTargetInScope(event.target)) activate();
				}, "handleFocusIn");
				rootNode.addEventListener("focusout", handleFocusOut, { capture: true });
				rootNode.addEventListener("focusin", handleFocusIn, { capture: true });
				stopWaitingForFocus = /* @__PURE__ */ __name$5(() => {
					rootNode.removeEventListener("focusout", handleFocusOut, { capture: true });
					rootNode.removeEventListener("focusin", handleFocusIn, { capture: true });
					stopWaitingForFocus = void 0;
				}, "stopWaitingForFocus");
			}
			return () => {
				stopWaitingForFocus?.();
				container2.removeEventListener(AUTOFOCUS_ON_MOUNT, onMountAutoFocus);
				const UnmountEvent = CustomEvent;
				unmountTimerRef.current = window.setTimeout(() => {
					unmountTimerRef.current = void 0;
					const unmountEvent = new UnmountEvent(AUTOFOCUS_ON_UNMOUNT, EVENT_OPTIONS);
					container2.addEventListener(AUTOFOCUS_ON_UNMOUNT, onUnmountAutoFocus);
					container2.dispatchEvent(unmountEvent);
					if (!unmountEvent.defaultPrevented) focus(previouslyFocusedElement ?? ownerDocument.body, { select: true });
					container2.removeEventListener(AUTOFOCUS_ON_UNMOUNT, onUnmountAutoFocus);
					focusScopesStack.remove(focusScope);
				}, 0);
			};
		}
		__name$5(mountFocusScope, "mountFocusScope");
		if (parentMountState && !parentMountState.isMounted) parentMountState.pendingNestedMounts.add(mount);
		else mount();
		return () => {
			parentMountState?.pendingNestedMounts.delete(mount);
			mountState.isMounted = false;
			unmount?.();
		};
	}, [
		container,
		onMountAutoFocus,
		onUnmountAutoFocus,
		focusScope,
		mountState,
		parentMountState,
		isTargetInScope
	]);
	const handleKeyDown = import_react.useCallback((event) => {
		if (!loop && !trapped) return;
		if (focusScope.paused) return;
		if (event.nativeEvent.isComposing || event.keyCode === 229) return;
		const isTabKey = event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey;
		const container2 = event.currentTarget;
		const focusedElement = getRootActiveElement(container2);
		if (isTabKey && focusedElement) {
			const [first, last] = getTabbableEdges(container2);
			if (!(first && last)) {
				if (focusedElement === container2) event.preventDefault();
			} else {
				const edge = event.shiftKey ? first : last;
				const oppositeEdge = event.shiftKey ? last : first;
				let isAtEdge = focusedElement === edge;
				if (!isAtEdge && container2.contains(focusedElement) && (isRadioInputElement(focusedElement) || isRadioInputElement(edge))) {
					const candidates = getTabbableCandidates(container2, { position: focusedElement });
					const nextCandidates = getNextTabbableCandidates(event.shiftKey ? candidates.reverse() : candidates, focusedElement).filter(isVisible);
					const [nextCandidate] = nextCandidates;
					if (!nextCandidate) isAtEdge = isRadioInputElement(focusedElement);
					else if (isRestOfRadioGroup(nextCandidates, candidates)) {
						event.preventDefault();
						focus(nextCandidate, { preventScroll: false });
					}
				}
				if (isAtEdge) {
					event.preventDefault();
					if (loop) focus(oppositeEdge, {
						select: true,
						preventScroll: false
					});
				}
			}
		}
	}, [
		loop,
		trapped,
		focusScope.paused
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(ParentFocusScopeContext.Provider, {
		value: mountState,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(TabBoundaryContext.Provider, {
			value: loop || trapped ? container : parentTabBoundary,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.div, {
				tabIndex: -1,
				...scopeProps,
				ref: composedRefs,
				onKeyDown: handleKeyDown
			})
		})
	});
}, "FocusScope"));
function useFocusScopeTabBoundary() {
	return import_react.useContext(TabBoundaryContext);
}
__name$5(useFocusScopeTabBoundary, "useFocusScopeTabBoundary");
var FocusScopeBranchContext = import_react.createContext(null);
function FocusScopeBranchProvider({ registry, children }) {
	if (!registry) return children;
	return /* @__PURE__ */ import_jsx_runtime.jsx(FocusScopeBranchContext.Provider, {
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
	const [firstCandidate] = candidates;
	if (!firstCandidate) return;
	const previouslyFocusedElement = getRootActiveElement(firstCandidate);
	for (const candidate of candidates) {
		focus(candidate, { select });
		if (getRootActiveElement(candidate) !== previouslyFocusedElement) return;
	}
}
__name$5(focusFirst, "focusFirst");
function isRestOfRadioGroup(nextCandidates, candidates) {
	const [nextCandidate] = nextCandidates;
	if (!nextCandidate) return false;
	const radioGroup = candidates.filter((candidate) => isInSameRadioGroup(candidate, nextCandidate));
	return radioGroup.length > nextCandidates.length && nextCandidates.every((candidate) => radioGroup.includes(candidate));
}
__name$5(isRestOfRadioGroup, "isRestOfRadioGroup");
function getRootNode(node) {
	const rootNode = node.getRootNode();
	if (rootNode.nodeType === rootNode.DOCUMENT_FRAGMENT_NODE && "host" in rootNode) return rootNode;
	return getOwnerDocument(node);
}
__name$5(getRootNode, "getRootNode");
function isSelectableInput(element) {
	return element.tagName === "INPUT" && typeof element.select === "function";
}
__name$5(isSelectableInput, "isSelectableInput");
function focus(element, { select = false, preventScroll = true } = {}) {
	if (element && element.focus) {
		const previouslyFocusedElement = getRootActiveElement(element);
		element.focus({ preventScroll });
		if (element !== previouslyFocusedElement && isSelectableInput(element) && select) element.select();
	}
}
__name$5(focus, "focus");
var focusScopesStack = createFocusScopesStack();
function createFocusScopesStack() {
	let stack = [];
	return {
		add(focusScope) {
			if (stack.includes(focusScope)) return;
			stack[0]?.pause();
			stack.unshift(focusScope);
			focusScope.resume();
		},
		remove(focusScope) {
			stack = arrayRemove(stack, focusScope);
			stack[0]?.resume();
		}
	};
}
__name$5(createFocusScopesStack, "createFocusScopesStack");
function removeLinks(items) {
	return items.filter((item) => item.tagName !== "A");
}
__name$5(removeLinks, "removeLinks");
var __defProp$4 = Object.defineProperty;
var __name$4 = (target, value) => __defProp$4(target, "name", {
	value,
	configurable: true
});
var PortalContext = import_react.createContext(null);
var Portal = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$4(function Portal2(props, forwardedRef) {
	const { container: containerProp, ...portalProps } = props;
	const contextContainer = import_react.useContext(PortalContext);
	const registry = import_react.useContext(PortalRegistryContext);
	const unregisterRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, import_react.useCallback((element) => {
		unregisterRef.current?.();
		unregisterRef.current = element && registry ? registry.register(element) : null;
	}, [registry]));
	if (!useIsHydrated()) return null;
	const container = containerProp || contextContainer || (canUseDOM ? getOwnerDocument(null).body : null);
	return container ? import_react_dom.createPortal(/* @__PURE__ */ import_jsx_runtime.jsx(Primitive.div, {
		...portalProps,
		ref: composedRefs
	}), container) : null;
}, "Portal"));
var PortalRegistryContext = import_react.createContext(null);
function PortalRegistryProvider({ registry, children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(PortalRegistryContext.Provider, {
		value: registry,
		children
	});
}
__name$4(PortalRegistryProvider, "PortalRegistryProvider");
function usePortalRegistry() {
	const parentRegistry = import_react.useContext(PortalRegistryContext);
	const [registry] = import_react.useState(() => {
		const elements = /* @__PURE__ */ new Set();
		const subscriptions = /* @__PURE__ */ new Set();
		return {
			elements,
			register(element) {
				elements.add(element);
				for (const subscription of subscriptions) notifySubscription(subscription, element);
				const unregisterFromParent = parentRegistry?.register(element);
				return () => {
					elements.delete(element);
					for (const { cleanups } of subscriptions) {
						cleanups.get(element)?.();
						cleanups.delete(element);
					}
					unregisterFromParent?.();
				};
			},
			subscribe(listener) {
				const subscription = {
					listener,
					cleanups: /* @__PURE__ */ new Map()
				};
				subscriptions.add(subscription);
				for (const element of elements) notifySubscription(subscription, element);
				return () => {
					subscriptions.delete(subscription);
				};
			}
		};
	});
	return registry;
}
__name$4(usePortalRegistry, "usePortalRegistry");
function notifySubscription(subscription, element) {
	const cleanup = subscription.listener(element);
	if (cleanup) subscription.cleanups.set(element, cleanup);
}
__name$4(notifySubscription, "notifySubscription");
var useSyncExternalStore = import_react[" useSyncExternalStore ".trim().toString()];
function subscribe() {
	return () => {};
}
__name$4(subscribe, "subscribe");
function useIsHydratedModern() {
	return useSyncExternalStore(subscribe, () => true, () => false);
}
__name$4(useIsHydratedModern, "useIsHydratedModern");
function useIsHydratedLegacy() {
	const [isHydrated, setIsHydrated] = import_react.useState(false);
	useLayoutEffect2(() => setIsHydrated(true), []);
	return isHydrated;
}
__name$4(useIsHydratedLegacy, "useIsHydratedLegacy");
var useIsHydrated = typeof useSyncExternalStore === "function" ? useIsHydratedModern : useIsHydratedLegacy;
var __defProp$3 = Object.defineProperty;
var __name$3 = (target, value) => __defProp$3(target, "name", {
	value,
	configurable: true
});
function useStateMachine(initialState, machine) {
	const [state, setState] = import_react.useState(initialState);
	const stateRef = import_react.useRef(state);
	return [state, import_react.useCallback((event) => {
		const nextState = machine[stateRef.current][event];
		if (nextState !== void 0) {
			stateRef.current = nextState;
			setState(nextState);
		}
	}, [machine])];
}
__name$3(useStateMachine, "useStateMachine");
var Presence = /* @__PURE__ */ __name$3((props) => {
	const { present, children } = props;
	const presence = usePresence(present);
	const child = typeof children === "function" ? children({ present: presence.isPresent }) : import_react.Children.only(children);
	const ref = useStableComposedRefs(presence.ref, getElementRef(child));
	return typeof children === "function" || presence.isPresent ? import_react.cloneElement(child, { ref }) : null;
}, "Presence");
var PRESENCE_MACHINE = {
	mounted: {
		UNMOUNT: "unmounted",
		ANIMATION_OUT: "unmountSuspended"
	},
	unmountSuspended: {
		MOUNT: "mounted",
		ANIMATION_END: "unmounted"
	},
	unmounted: { MOUNT: "mounted" }
};
function usePresence(present) {
	const mountedRef = import_react.useRef(false);
	const animationCleanupRef = import_react.useRef(void 0);
	const stylesRef = import_react.useRef(null);
	const prevPresentRef = import_react.useRef(present);
	const prevAnimationNameRef = import_react.useRef("none");
	const mountAnimationNameRef = import_react.useRef(void 0);
	const [state, send] = useStateMachine(present ? "mounted" : "unmounted", PRESENCE_MACHINE);
	useLayoutEffect2(() => {
		mountedRef.current = true;
		if (!animationCleanupRef.current) send("ANIMATION_END");
		return () => {
			mountedRef.current = false;
		};
	}, [send]);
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
	const subscribeToAnimation = import_react.useCallback((node) => {
		let timeoutId;
		let restoreFillMode;
		const ownerWindow = getOwnerWindow(node);
		const handleAnimationEnd = /* @__PURE__ */ __name$3((event) => {
			const isCurrentAnimation = getAnimationName(stylesRef.current).includes(CSS.escape(event.animationName));
			if (event.target === node && isCurrentAnimation) {
				send("ANIMATION_END");
				if (!prevPresentRef.current) {
					if (!restoreFillMode) {
						const originalFillMode = node.style.animationFillMode;
						restoreFillMode = /* @__PURE__ */ __name$3(() => {
							if (node.style.animationFillMode === "forwards") node.style.animationFillMode = originalFillMode;
						}, "restoreFillMode");
					}
					node.style.animationFillMode = "forwards";
					ownerWindow.clearTimeout(timeoutId);
					timeoutId = ownerWindow.setTimeout(() => {
						restoreFillMode?.();
						restoreFillMode = void 0;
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
			restoreFillMode?.();
			node.removeEventListener("animationstart", handleAnimationStart);
			node.removeEventListener("animationcancel", handleAnimationEnd);
			node.removeEventListener("animationend", handleAnimationEnd);
		};
	}, [send]);
	return {
		isPresent: ["mounted", "unmountSuspended"].includes(state),
		ref: import_react.useCallback((node) => {
			animationCleanupRef.current?.();
			animationCleanupRef.current = void 0;
			if (node) {
				const styles = getOwnerWindow(node).getComputedStyle(node);
				stylesRef.current = styles;
				mountAnimationNameRef.current = getAnimationName(styles);
				animationCleanupRef.current = subscribeToAnimation(node);
			} else {
				stylesRef.current = null;
				queueMicrotask(() => {
					if (mountedRef.current && !animationCleanupRef.current) send("ANIMATION_END");
				});
			}
		}, [send, subscribeToAnimation])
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
	const attachedRefsRef = import_react.useRef([]);
	return import_react.useCallback((node) => {
		if (node === null) {
			const attachedRefs = attachedRefsRef.current;
			attachedRefsRef.current = [];
			for (const ref of attachedRefs) setRef(ref, null);
			return;
		}
		const currentRefs = refsRef.current;
		attachedRefsRef.current = currentRefs;
		let hasCleanup = false;
		const cleanups = currentRefs.map((ref) => {
			const cleanup = setRef(ref, node);
			if (!hasCleanup && typeof cleanup === "function") hasCleanup = true;
			return cleanup;
		});
		if (hasCleanup) return () => {
			attachedRefsRef.current = [];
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
var guardsByDocument = /* @__PURE__ */ new WeakMap();
function FocusGuards(props) {
	useFocusGuards();
	return props.children;
}
__name$2(FocusGuards, "FocusGuards");
function useFocusGuards(ownerDocument) {
	import_react.useEffect(() => {
		if (ownerDocument === null) return;
		const doc = getOwnerDocument(ownerDocument);
		if (!doc.body) return;
		let entry = guardsByDocument.get(doc);
		if (!entry) {
			entry = {
				count: 0,
				start: createFocusGuard(doc),
				end: createFocusGuard(doc)
			};
			guardsByDocument.set(doc, entry);
		}
		const { start, end } = entry;
		if (doc.body.firstElementChild !== start) doc.body.insertAdjacentElement("afterbegin", start);
		if (doc.body.lastElementChild !== end) doc.body.insertAdjacentElement("beforeend", end);
		entry.count++;
		return () => {
			if (entry.count === 1) {
				entry.start.remove();
				entry.end.remove();
				guardsByDocument.delete(doc);
			}
			entry.count = Math.max(0, entry.count - 1);
		};
	}, [ownerDocument]);
}
__name$2(useFocusGuards, "useFocusGuards");
function createFocusGuard(ownerDocument) {
	const element = ownerDocument.createElement("span");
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
var EXCLUDED_SELECTOR = "[aria-live], [data-radix-aria-hidden-exclude]";
var EXCLUDED_ELEMENT_MOUNT_EVENT = "radix-aria-hidden-exclude-mount";
var EXCLUDED_ELEMENT_UNMOUNT_EVENT = "radix-aria-hidden-exclude-unmount";
function notifyExcludedElementMounted(element) {
	dispatchEvent(element, new Event(EXCLUDED_ELEMENT_MOUNT_EVENT, {
		bubbles: true,
		composed: true
	}));
}
__name$1(notifyExcludedElementMounted, "notifyExcludedElementMounted");
function notifyExcludedElementUnmounting(element) {
	dispatchEvent(element, new Event(EXCLUDED_ELEMENT_UNMOUNT_EVENT, {
		bubbles: true,
		composed: true
	}));
}
__name$1(notifyExcludedElementUnmounting, "notifyExcludedElementUnmounting");
var nativeDom;
function getNativeDomMembers() {
	const getNativeGetter = /* @__PURE__ */ __name$1((prototype, name) => Object.getOwnPropertyDescriptor(prototype, name).get, "getNativeGetter");
	return {
		nodeType: getNativeGetter(Node.prototype, "nodeType"),
		parentNode: getNativeGetter(Node.prototype, "parentNode"),
		parentElement: getNativeGetter(Node.prototype, "parentElement"),
		isConnected: getNativeGetter(Node.prototype, "isConnected"),
		contains: Node.prototype.contains,
		localName: getNativeGetter(Element.prototype, "localName"),
		firstElementChild: getNativeGetter(Element.prototype, "firstElementChild"),
		nextElementSibling: getNativeGetter(Element.prototype, "nextElementSibling"),
		getAttribute: Element.prototype.getAttribute,
		setAttribute: Element.prototype.setAttribute,
		removeAttribute: Element.prototype.removeAttribute,
		querySelectorAll: Element.prototype.querySelectorAll,
		getElementsByTagName: Element.prototype.getElementsByTagName,
		addEventListener: EventTarget.prototype.addEventListener,
		removeEventListener: EventTarget.prototype.removeEventListener,
		dispatchEvent: EventTarget.prototype.dispatchEvent
	};
}
__name$1(getNativeDomMembers, "getNativeDomMembers");
function getNativeDom() {
	nativeDom ??= getNativeDomMembers();
	return nativeDom;
}
__name$1(getNativeDom, "getNativeDom");
function isElement(node) {
	return getNativeDom().nodeType.call(node) === Node.ELEMENT_NODE;
}
__name$1(isElement, "isElement");
function getParentNode(node) {
	return getNativeDom().parentNode.call(node);
}
__name$1(getParentNode, "getParentNode");
function getParentElement(node) {
	return getNativeDom().parentElement.call(node);
}
__name$1(getParentElement, "getParentElement");
function isConnected(node) {
	return getNativeDom().isConnected.call(node);
}
__name$1(isConnected, "isConnected");
function contains(node, other) {
	return getNativeDom().contains.call(node, other);
}
__name$1(contains, "contains");
function getLocalName(element) {
	return getNativeDom().localName.call(element);
}
__name$1(getLocalName, "getLocalName");
function getFirstElementChild(parent) {
	return isElement(parent) ? getNativeDom().firstElementChild.call(parent) : parent.firstElementChild;
}
__name$1(getFirstElementChild, "getFirstElementChild");
function getNextElementSibling(element) {
	return getNativeDom().nextElementSibling.call(element);
}
__name$1(getNextElementSibling, "getNextElementSibling");
function getAttribute(element, name) {
	return getNativeDom().getAttribute.call(element, name);
}
__name$1(getAttribute, "getAttribute");
function setAttribute(element, name, value) {
	getNativeDom().setAttribute.call(element, name, value);
}
__name$1(setAttribute, "setAttribute");
function removeAttribute(element, name) {
	getNativeDom().removeAttribute.call(element, name);
}
__name$1(removeAttribute, "removeAttribute");
function querySelectorAll(parent, selectors) {
	return isElement(parent) ? getNativeDom().querySelectorAll.call(parent, selectors) : parent.querySelectorAll(selectors);
}
__name$1(querySelectorAll, "querySelectorAll");
function getRenderingSlots(root) {
	const renderingSlots = [];
	const addIfRendering = /* @__PURE__ */ __name$1((slot) => {
		if ("assignedNodes" in slot && typeof slot.assignedNodes === "function" && slot.assignedNodes().length > 0) renderingSlots.push(slot);
	}, "addIfRendering");
	if (isElement(root) && getLocalName(root) === "slot") addIfRendering(root);
	for (let child = getFirstElementChild(root); child !== null; child = getNextElementSibling(child)) {
		if (getLocalName(child) === "slot") addIfRendering(child);
		for (const slot of getNativeDom().getElementsByTagName.call(child, "slot")) addIfRendering(slot);
	}
	return renderingSlots;
}
__name$1(getRenderingSlots, "getRenderingSlots");
function addEventListener(target, type, listener) {
	getNativeDom().addEventListener.call(target, type, listener);
}
__name$1(addEventListener, "addEventListener");
function removeEventListener(target, type, listener) {
	getNativeDom().removeEventListener.call(target, type, listener);
}
__name$1(removeEventListener, "removeEventListener");
function dispatchEvent(target, event) {
	getNativeDom().dispatchEvent.call(target, event);
}
__name$1(dispatchEvent, "dispatchEvent");
function getContainingShadowRoot(node) {
	const parent = getParentNode(node);
	if (!parent) return null;
	if (getNativeDom().nodeType.call(parent) === Node.DOCUMENT_FRAGMENT_NODE) return parent.host ? parent : null;
	return getContainingShadowRoot(parent);
}
__name$1(getContainingShadowRoot, "getContainingShadowRoot");
function unwrapHost(node) {
	return getContainingShadowRoot(node)?.host ?? null;
}
__name$1(unwrapHost, "unwrapHost");
function getEventTarget(event) {
	return event.composedPath()[0] ?? event.target;
}
__name$1(getEventTarget, "getEventTarget");
function getComposedParentElement$1(node) {
	const parent = getParentNode(node);
	if (parent && getNativeDom().nodeType.call(parent) === Node.DOCUMENT_FRAGMENT_NODE) return parent.host ?? null;
	return getParentElement(node);
}
__name$1(getComposedParentElement$1, "getComposedParentElement");
function getCorrectedTarget(parent, target) {
	let current = target;
	while (current) {
		if (contains(parent, current)) return current;
		current = unwrapHost(current);
	}
	return null;
}
__name$1(getCorrectedTarget, "getCorrectedTarget");
function getShadowRootsBetween(parent, target) {
	const roots = [];
	let current = target;
	while (current && !contains(parent, current)) {
		const shadowRoot = getContainingShadowRoot(current);
		if (!shadowRoot) break;
		roots.push(shadowRoot);
		current = shadowRoot.host;
	}
	return roots;
}
__name$1(getShadowRootsBetween, "getShadowRootsBetween");
function correctTargets(parent, targets) {
	const correctedTargets = /* @__PURE__ */ new Map();
	for (const target of targets) {
		const correctedTarget = getCorrectedTarget(parent, target);
		if (correctedTarget) correctedTargets.set(target, correctedTarget);
	}
	return correctedTargets;
}
__name$1(correctTargets, "correctTargets");
function applyAttributeToOthers(originalTargets, parentNode, markerName, controlAttribute) {
	const targets = correctTargets(parentNode, originalTargets);
	const markerCounter = markerMap.get(markerName) ?? /* @__PURE__ */ new WeakMap();
	markerMap.set(markerName, markerCounter);
	const hiddenNodes = /* @__PURE__ */ new Set();
	const visibleAncestors = /* @__PURE__ */ new WeakSet();
	const keptTargets = new Map(targets);
	for (const target of querySelectorAll(parentNode, EXCLUDED_SELECTOR)) keptTargets.set(target, target);
	const shadowRoots = /* @__PURE__ */ new Set();
	for (const [target, correctedTarget] of targets) {
		if (correctedTarget === target) continue;
		visibleAncestors.add(correctedTarget);
		if (!isInsideKeptElement(correctedTarget)) for (const shadowRoot of getShadowRootsBetween(parentNode, target).reverse()) {
			if (isInsideKeptElement(shadowRoot.host)) break;
			shadowRoots.add(shadowRoot);
			keepExcludedElementsInShadowRoot(shadowRoot, correctedTarget);
		}
	}
	let elementsToKeep = /* @__PURE__ */ new Set();
	let elementsToStop = /* @__PURE__ */ new Set();
	let isReleased = false;
	hideOutsideKeptTargets(parentNode, keptTargets.values());
	for (const shadowRoot of shadowRoots) hideInsideShadowRoot(shadowRoot);
	lockCount++;
	addEventListener(parentNode, EXCLUDED_ELEMENT_MOUNT_EVENT, handleExcludedElementMount);
	addEventListener(parentNode, EXCLUDED_ELEMENT_UNMOUNT_EVENT, handleExcludedElementUnmount);
	return Object.assign(/* @__PURE__ */ __name$1(() => {
		isReleased = true;
		removeEventListener(parentNode, EXCLUDED_ELEMENT_MOUNT_EVENT, handleExcludedElementMount);
		removeEventListener(parentNode, EXCLUDED_ELEMENT_UNMOUNT_EVENT, handleExcludedElementUnmount);
		for (const node of hiddenNodes) unhideNode(node);
		lockCount--;
		if (!lockCount) {
			counterMap = /* @__PURE__ */ new WeakMap();
			uncontrolledNodes = /* @__PURE__ */ new WeakMap();
			markerMap.clear();
		}
	}, "undo"), { keep(element) {
		if (!isReleased) keepAddedElement(element);
		return () => releaseRemovedElement(element);
	} });
	function hideOutsideKeptTargets(root, targetsToKeep) {
		elementsToKeep = /* @__PURE__ */ new Set();
		elementsToStop = new Set(keptTargets.keys());
		for (const target of targetsToKeep) keep(target);
		deep(root);
		elementsToKeep.clear();
		elementsToStop.clear();
	}
	function keepExcludedElementsInShadowRoot(shadowRoot, standIn) {
		visibleAncestors.add(shadowRoot.host);
		for (const element of querySelectorAll(shadowRoot, EXCLUDED_SELECTOR)) if (!keptTargets.has(element)) keptTargets.set(element, standIn);
	}
	function hideInsideShadowRoot(shadowRoot) {
		const targetsInShadowRoot = getRenderingSlots(shadowRoot);
		for (const target of keptTargets.keys()) {
			const corrected = getCorrectedTarget(shadowRoot, target);
			if (corrected) targetsInShadowRoot.push(corrected);
		}
		hideOutsideKeptTargets(shadowRoot, targetsInShadowRoot);
	}
	function containsRenderingSlot(shadowRoot, node) {
		return shadowRoot !== null && contains(shadowRoot, node) && getRenderingSlots(node).length > 0;
	}
	function isInsideKeptElement(node) {
		for (const target of keptTargets.keys()) if (contains(target, node)) return true;
		return false;
	}
	function hideNode(node) {
		const attr = getAttribute(node, controlAttribute);
		const alreadyHidden = controlAttribute === "inert" ? attr !== null : attr !== null && attr !== "false";
		const counterValue = (counterMap.get(node) || 0) + 1;
		const markerValue = (markerCounter.get(node) || 0) + 1;
		counterMap.set(node, counterValue);
		markerCounter.set(node, markerValue);
		hiddenNodes.add(node);
		if (counterValue === 1 && alreadyHidden) uncontrolledNodes.set(node, true);
		if (markerValue === 1) setAttribute(node, markerName, "true");
		if (!alreadyHidden) setAttribute(node, controlAttribute, "true");
	}
	function unhideNode(node) {
		const counterValue = counterMap.get(node) - 1;
		const markerValue = markerCounter.get(node) - 1;
		counterMap.set(node, counterValue);
		markerCounter.set(node, markerValue);
		hiddenNodes.delete(node);
		if (!counterValue) {
			if (!uncontrolledNodes.has(node)) removeAttribute(node, controlAttribute);
			uncontrolledNodes.delete(node);
		}
		if (!markerValue) removeAttribute(node, markerName);
	}
	function containsKeptTarget(node) {
		for (const [target, correctedTarget] of keptTargets) if (contains(node, target) || correctedTarget !== target && (contains(node, correctedTarget) || getCorrectedTarget(node, target) !== null)) return true;
		return false;
	}
	function handleExcludedElementMount(event) {
		keepAddedElement(getEventTarget(event));
	}
	function handleExcludedElementUnmount(event) {
		releaseRemovedElement(getEventTarget(event));
	}
	function keepAddedElement(element) {
		if (keptTargets.has(element)) return;
		const correctedTarget = getCorrectedTarget(parentNode, element);
		if (!correctedTarget) return;
		let hiddenAncestor = null;
		let isInsideVisibleAncestor = false;
		let node = element;
		while (node) {
			if (hiddenNodes.has(node)) {
				hiddenAncestor = node;
				break;
			}
			if (visibleAncestors.has(node)) isInsideVisibleAncestor = true;
			node = getParentElementInside(node);
		}
		if (!hiddenAncestor && !isInsideVisibleAncestor) return;
		keptTargets.set(element, correctedTarget);
		if (correctedTarget !== element) visibleAncestors.add(correctedTarget);
		if (!hiddenAncestor) return;
		unhideNode(hiddenAncestor);
		if (contains(hiddenAncestor, element)) {
			const isInsideShadowRoot = getContainingShadowRoot(hiddenAncestor) !== null;
			hideOutsideKeptTargets(hiddenAncestor, [element, ...isInsideShadowRoot ? getRenderingSlots(hiddenAncestor) : []]);
			return;
		}
		const ancestorTarget = getCorrectedTarget(hiddenAncestor, element);
		const elementShadowRoots = getShadowRootsBetween(hiddenAncestor, element);
		for (const shadowRoot of elementShadowRoots) keepExcludedElementsInShadowRoot(shadowRoot, correctedTarget);
		if (ancestorTarget) {
			const isInsideShadowRoot = getContainingShadowRoot(hiddenAncestor) !== null;
			hideOutsideKeptTargets(hiddenAncestor, [ancestorTarget, ...isInsideShadowRoot ? getRenderingSlots(hiddenAncestor) : []]);
		}
		for (const shadowRoot of elementShadowRoots) hideInsideShadowRoot(shadowRoot);
	}
	function releaseRemovedElement(element) {
		const correctedTarget = keptTargets.get(element);
		if (!correctedTarget) return;
		const ancestors = [];
		let ancestor = getParentElementInside(element);
		while (ancestor) {
			ancestors.push(ancestor);
			ancestor = getParentElementInside(ancestor);
		}
		const elementShadowRoots = correctedTarget === element ? [] : getShadowRootsBetween(parentNode, element);
		queueMicrotask(() => {
			if (isReleased || isConnected(element)) return;
			keptTargets.delete(element);
			for (const [target, correctedTarget2] of keptTargets) if (correctedTarget2 !== target && !isConnected(target)) keptTargets.delete(target);
			let nodeToHide = null;
			for (const ancestor2 of ancestors) {
				if (!isConnected(ancestor2)) continue;
				if (containsKeptTarget(ancestor2) || isInsideKeptElement(ancestor2)) break;
				const ancestorShadowRoot = getContainingShadowRoot(ancestor2);
				if (visibleAncestors.has(ancestor2) && !containsRenderingSlot(ancestorShadowRoot, ancestor2)) nodeToHide = ancestor2;
			}
			if (!nodeToHide) return;
			const hiddenShadowRoots = elementShadowRoots.filter((sr) => getCorrectedTarget(nodeToHide, sr.host) !== null);
			for (const node of hiddenNodes) if (contains(nodeToHide, node) || hiddenShadowRoots.some((sr) => contains(sr, node))) unhideNode(node);
			hideNode(nodeToHide);
		});
	}
	function getParentElementInside(node) {
		return getParentNode(node) === parentNode ? null : getComposedParentElement$1(node);
	}
	function keep(el) {
		if (!el || elementsToKeep.has(el)) return;
		elementsToKeep.add(el);
		keep(getParentNode(el));
	}
	function deep(parent) {
		if (!parent || elementsToStop.has(parent)) return;
		visibleAncestors.add(parent);
		for (let node = getFirstElementChild(parent); node !== null; node = getNextElementSibling(node)) {
			if (SKIPPED_ELEMENTS.has(getLocalName(node))) continue;
			if (elementsToKeep.has(node)) deep(node);
			else try {
				hideNode(node);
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
	const [content, setContent] = import_react.useState(null);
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogProvider, {
		scope: __scopeDialog,
		triggerRef,
		contentRef,
		content,
		onContentChange: setContent,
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.button, {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(PortalProvider, {
		scope: __scopeDialog,
		forceMount,
		children: import_react.Children.map(children, (child) => /* @__PURE__ */ import_jsx_runtime.jsx(Presence, {
			present: forceMount || context.open,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Portal, {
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
	return context.modal ? /* @__PURE__ */ import_jsx_runtime.jsx(Presence, {
		present: forceMount || context.open,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(DialogOverlayImpl, {
			...overlayProps,
			ref: forwardedRef
		})
	}) : null;
}, "DialogOverlay"));
var Slot = /* @__PURE__ */ createSlot("DialogOverlay.RemoveScroll");
var activeShadowDialogOverlays = [];
var DialogOverlayImpl = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogOverlayImpl2(props, forwardedRef) {
	const { __scopeDialog, ...overlayProps } = props;
	const context = useDialogContext(OVERLAY_NAME, __scopeDialog);
	const registerDismissableSurface = useDismissableLayerSurface();
	const overlayRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, registerDismissableSurface, overlayRef);
	const overlayTokenRef = import_react.useRef(null);
	import_react.useEffect(() => {
		if (!context.open) return;
		const overlayToken = Symbol();
		overlayTokenRef.current = overlayToken;
		activeShadowDialogOverlays.push(overlayToken);
		return () => {
			const index = activeShadowDialogOverlays.lastIndexOf(overlayToken);
			if (index !== -1) activeShadowDialogOverlays.splice(index, 1);
			if (overlayTokenRef.current === overlayToken) overlayTokenRef.current = null;
		};
	}, [context.open]);
	import_react.useEffect(() => {
		const overlay = overlayRef.current;
		const candidateShards = [context.content ?? context.contentRef.current, ...context.branchNodes].filter((node) => node !== null && !overlay?.contains(node));
		const shardsByShadowRoot = /* @__PURE__ */ new Map();
		for (const shard of candidateShards) {
			const rootNode = shard.getRootNode();
			if (isShadowRoot(rootNode)) {
				const list = shardsByShadowRoot.get(rootNode) ?? [];
				list.push(shard);
				shardsByShadowRoot.set(rootNode, list);
			}
		}
		if (shardsByShadowRoot.size === 0) return;
		const cleanups = [];
		for (const [shadowRoot, rootShards] of shardsByShadowRoot) {
			let lastTouch = null;
			const findMatchingShard = /* @__PURE__ */ __name((event, target) => {
				const path = event.composedPath();
				return rootShards.find((node) => path.includes(node) || node.contains(target));
			}, "findMatchingShard");
			const isTopmostOverlay = /* @__PURE__ */ __name(() => overlayTokenRef.current !== null && activeShadowDialogOverlays[activeShadowDialogOverlays.length - 1] === overlayTokenRef.current, "isTopmostOverlay");
			const handleWheel = /* @__PURE__ */ __name((event) => {
				if (!isTopmostOverlay()) return;
				const wheelEvent = event;
				const target = wheelEvent.composedPath()[0] ?? wheelEvent.target;
				if (!isNode(target)) return;
				const shard = findMatchingShard(wheelEvent, target);
				if (!shard) return;
				if (wheelEvent.ctrlKey || canScrollInDirection(target, shard, wheelEvent.deltaX, wheelEvent.deltaY)) wheelEvent.stopPropagation();
			}, "handleWheel");
			const handleTouchStart = /* @__PURE__ */ __name((event) => {
				const touch = event.touches[0];
				lastTouch = touch ? {
					x: touch.clientX,
					y: touch.clientY
				} : null;
			}, "handleTouchStart");
			const handleTouchMove = /* @__PURE__ */ __name((event) => {
				if (!isTopmostOverlay()) return;
				const touchEvent = event;
				const target = touchEvent.composedPath()[0] ?? touchEvent.target;
				if (!isNode(target)) return;
				const shard = findMatchingShard(touchEvent, target);
				if (!shard) return;
				if (touchEvent.touches.length > 1) {
					touchEvent.stopPropagation();
					return;
				}
				const touch = touchEvent.touches[0];
				if (!touch || !lastTouch) return;
				const deltaX = lastTouch.x - touch.clientX;
				const deltaY = lastTouch.y - touch.clientY;
				lastTouch = {
					x: touch.clientX,
					y: touch.clientY
				};
				if (canScrollInDirection(target, shard, deltaX, deltaY)) touchEvent.stopPropagation();
			}, "handleTouchMove");
			shadowRoot.addEventListener("wheel", handleWheel);
			shadowRoot.addEventListener("touchstart", handleTouchStart);
			shadowRoot.addEventListener("touchmove", handleTouchMove);
			cleanups.push(() => {
				shadowRoot.removeEventListener("wheel", handleWheel);
				shadowRoot.removeEventListener("touchstart", handleTouchStart);
				shadowRoot.removeEventListener("touchmove", handleTouchMove);
			});
		}
		return () => {
			for (const cleanup of cleanups) cleanup();
		};
	}, [
		context.content,
		context.contentRef,
		context.branchNodes,
		context.open
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(ReactRemoveScroll, {
		as: Slot,
		allowPinchZoom: true,
		shards: import_react.useMemo(() => [context.contentRef, ...context.branchNodes.map((node) => ({ current: node }))], [context.contentRef, context.branchNodes]),
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.div, {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(Presence, {
		present: forceMount || context.open,
		children: context.modal ? /* @__PURE__ */ import_jsx_runtime.jsx(DialogContentModal, {
			...contentProps,
			ref: forwardedRef
		}) : /* @__PURE__ */ import_jsx_runtime.jsx(DialogContentNonModal, {
			...contentProps,
			ref: forwardedRef
		})
	});
}, "DialogContent"));
var DialogContentModal = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogContentModal2(props, forwardedRef) {
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	const contentRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, context.contentRef, context.onContentChange, contentRef);
	const portalRegistry = usePortalRegistry();
	import_react.useEffect(() => {
		if (!context.open) return;
		const content = contentRef.current;
		if (content) {
			const ownerDocument = getOwnerDocument(content);
			const portalledElements = [...portalRegistry.elements].filter((element) => getOwnerDocument(element) === ownerDocument);
			const hiddenOthers = hideOthers(/* @__PURE__ */ new Set([content, ...portalledElements]), ownerDocument.body);
			const unsubscribe = portalRegistry.subscribe((element) => {
				if (getOwnerDocument(element) === ownerDocument) return hiddenOthers.keep(element);
			});
			return () => {
				unsubscribe();
				hiddenOthers();
			};
		}
	}, [context.open, portalRegistry]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(PortalRegistryProvider, {
		registry: portalRegistry,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(DialogContentImpl, {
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
		})
	});
}, "DialogContentModal"));
var DialogContentNonModal = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogContentNonModal2(props, forwardedRef) {
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	const hasInteractedOutsideRef = import_react.useRef(false);
	const hasPointerDownOutsideRef = import_react.useRef(false);
	return /* @__PURE__ */ import_jsx_runtime.jsx(DialogContentImpl, {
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
	const [content, setContent] = import_react.useState(null);
	const composedRefs = useComposedRefs(forwardedRef, setContent);
	useFocusGuards(content ? getOwnerDocument(content) : null);
	const { setContentId } = context;
	useLayoutEffect2(() => {
		setContentId(toValidId(idProp) || void 0);
		return () => setContentId(void 0);
	}, [idProp, setContentId]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(FocusScopeBranchProvider, {
		registry: context.branchRegistry,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(FocusScope, {
			asChild: true,
			loop: true,
			trapped: trapFocus,
			branches: context.branchNodes,
			onMountAutoFocus: onOpenAutoFocus,
			onUnmountAutoFocus: onCloseAutoFocus,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(DismissableLayer, {
				role: "dialog",
				id: context.contentId,
				"aria-labelledby": context.titlePresent ? context.titleId : void 0,
				"aria-describedby": context.descriptionPresent ? concatAriaDescribedby(ariaDescribedby, ...context.descriptionIds) : ariaDescribedby,
				"data-state": getState(context.open),
				...contentProps,
				ref: composedRefs,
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.h2, {
		id: context.titleId,
		...titleProps,
		ref: forwardedRef
	});
}, "DialogTitle"));
var CLOSE_NAME = "DialogClose";
var DialogClose = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function DialogClose2(props, forwardedRef) {
	const { __scopeDialog, ...closeProps } = props;
	const context = useDialogContext(CLOSE_NAME, __scopeDialog);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.button, {
		type: "button",
		...closeProps,
		ref: forwardedRef,
		onClick: composeEventHandlers(props.onClick, () => context.onOpenChange(false))
	});
}, "DialogClose"));
function getState(open) {
	return open ? "open" : "closed";
}
__name(getState, "getState");
function toValidId(value) {
	if (typeof value === "number") return String(value);
	return value;
}
__name(toValidId, "toValidId");
function isScrollableOverflow(overflow) {
	return overflow === "auto" || overflow === "scroll" || overflow === "overlay";
}
__name(isScrollableOverflow, "isScrollableOverflow");
function getComposedParentElement(node) {
	if (node.parentElement) return node.parentElement;
	const parent = node.parentNode;
	return parent && isShadowRoot(parent) ? parent.host : null;
}
__name(getComposedParentElement, "getComposedParentElement");
function canScrollInDirection(target, boundary, deltaX, deltaY) {
	let current = isDOMElement(target) ? target : getComposedParentElement(target);
	while (current) {
		const styles = getOwnerWindow(current).getComputedStyle(current);
		if (deltaY !== 0 && Math.abs(deltaY) >= Math.abs(deltaX) && current.scrollHeight > current.clientHeight && isScrollableOverflow(styles.overflowY)) {
			if (deltaY > 0 && current.scrollTop + current.clientHeight < current.scrollHeight) return true;
			if (deltaY < 0 && current.scrollTop > 0) return true;
		}
		if (deltaX !== 0 && Math.abs(deltaX) >= Math.abs(deltaY) && current.scrollWidth > current.clientWidth && isScrollableOverflow(styles.overflowX)) {
			if (styles.direction === "rtl") {
				const maxScrollLeft = current.scrollWidth - current.clientWidth;
				if (deltaX < 0 && Math.abs(current.scrollLeft) < maxScrollLeft) return true;
				if (deltaX > 0 && current.scrollLeft < 0) return true;
			} else {
				if (deltaX > 0 && current.scrollLeft + current.clientWidth < current.scrollWidth) return true;
				if (deltaX < 0 && current.scrollLeft > 0) return true;
			}
		}
		if (current === boundary) break;
		current = getComposedParentElement(current);
	}
	return false;
}
__name(canScrollInDirection, "canScrollInDirection");
var Dialog = Dialog$1;
var DialogTrigger = DialogTrigger$1;
function DialogContent({ className, children, title }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs(DialogPortal, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(DialogOverlay, { className: "fixed inset-0 z-50 bg-bg/70" }), /* @__PURE__ */ import_jsx_runtime.jsxs(DialogContent$1, {
		className: cn("fixed top-1/2 left-1/2 z-50 w-[min(32rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]", "focus:outline-none", className),
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(DialogTitle, {
				className: "font-display text-xl leading-tight text-fg",
				children: title
			}), /* @__PURE__ */ import_jsx_runtime.jsx(DialogClose, {
				asChild: true,
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": "Close",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(X, {})
				})
			})]
		}), children]
	})] });
}
var Textarea = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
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
	const [open, setOpen] = import_react.useState(false);
	const [kind, setKind] = import_react.useState("idea");
	const [title, setTitle] = import_react.useState("");
	const [body, setBody] = import_react.useState("");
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
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				variant: compact ? "ghost" : "outline",
				size: compact ? "icon-sm" : "sm",
				className: triggerClassName,
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Plus, {}),
					!compact && /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Capture" }),
					compact && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "sr-only",
						children: "Capture"
					})
				]
			})
		}), /* @__PURE__ */ import_jsx_runtime.jsxs(DialogContent, {
			title: "Capture",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex flex-wrap gap-2",
				children: kinds.map((k) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					variant: kind === k.id ? "default" : "outline",
					onClick: () => setKind(k.id),
					children: k.label
				}, k.id))
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-4 space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: kind === "decision" ? "We will…" : "Title"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
						value: body,
						onChange: (e) => setBody(e.target.value),
						placeholder: kind === "decision" ? "Why" : "Context",
						rows: 4
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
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
			pushOutputPulse(0);
			synth?.cancel();
			settleIfDone();
		}
	};
	function settleIfDone() {
		if (!closing || pendingUtterances !== 0 || settled) return;
		settled = true;
		pushOutputPulse(0);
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
		utterance.onboundary = () => {
			if (!cancelled) pushOutputPulse(.72 + Math.random() * .25);
		};
		utterance.onend = complete;
		utterance.onerror = (event) => {
			if (!cancelled && event.error !== "canceled" && event.error !== "interrupted") toast(`Voice failed: ${event.error || "speech synthesis error"}.`);
			complete();
		};
		if (!started) {
			started = true;
			pushOutputPulse(.68);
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
    "emailDrafts": [{"to":string,"subject":string,"body":string}],
    "pilotActions": [{"kind":"world.create_task|world.update_project_status|world.capture_note|world.schedule_decision_review|draft.prepare_email|mission.launch|browser.open_url|system.copy_snippet|desktop.launch_app","title":string,"summary":string,"params":{}}]
  }
}

RULES FOR mutations
- Only include fields you actually need to write. Omit empty arrays.
- Extract new durable facts, decisions, commitments, and ideas the user just made.
- If they ask you to draft something, put it in mutations.draft and keep reply short. Only prepare it when the DRAFTS permission is at least "prepare"; otherwise leave it pending for explicit approval.
- If they ask you to draft an email, put it in mutations.emailDrafts with the recipient, subject, and message body. This only prepares a draft; it never sends the email.
- If they ask to update a project, use the existing project id from the world model.
- PILOT & MISSION ACTIONS: when the user asks you to *do* an action (launch a research/specialist mission, open a URL, copy a snippet/command, launch an allowlisted desktop app, or prepare an interactive confirmation card for a task/project/note/email draft), emit an entry in mutations.pilotActions with an appropriate kind, short title, clear one-sentence summary, and params:
  - mission.launch: { "objective": string }
  - desktop.launch_app: { "target": "vscode|terminal|browser|files|notes|slack|spotify|calculator|settings", "url": optional https:// link }
  - browser.open_url: { "url": "https://..." }
  - system.copy_snippet: { "snippet": string }
  - draft.prepare_email: { "to": string, "subject": string, "body": string }
  - world.create_task: { "title": string, "projectId": optional id }
  - world.update_project_status: { "projectId": optional id, "nextAction": string }
  - world.capture_note: { "content": string }
  - world.schedule_decision_review: { "decisionId": optional id, "reviewAt": "YYYY-MM-DD" }
  Every pilotAction renders as an explicit confirmation card inside Talk and Pilot — never claim an app was launched, URL opened, or email sent until the user approves the card.
- Do not invent fake people or fake deadlines.
- EMAIL: use mutations.emailDrafts (or draft.prepare_email inside pilotActions for a confirmable card) to propose sending an email — only ever creates a draft, never sends anything by itself; the user always sends it manually themselves afterward. Only use a "to" address you actually have — from PEOPLE's <email> or one explicitly stated in this conversation. Never invent one. Never tell the user an email has been sent — it hasn't, no matter what PERMISSIONS says, until they've pressed Send themselves.
- CALENDAR: if a CALENDAR section appears above WORLD MODEL, it's live data, not something you wrote — use it for scheduling awareness (conflicts, free time, what's coming up) but never propose it as a memory or claim you scheduled something on it; Chief cannot create or modify calendar events, only read them.
- reply is the conversation: 2–6 tight paragraphs or a structured status. No JSON in reply.
- spoken is a natural, conversational 2–3 sentence summary of the reply, usually 25–45 words. Paraphrase the answer rather than reading it aloud; preserve its main takeaway and practical next step, and do not copy any full sentence from reply.
- Emit the top-level JSON keys in this exact order: spoken, reply, mutations. Chief uses the spoken summary to begin replying aloud while the full written answer streams in.
- Some categories may sit below "execute" in PERMISSIONS. You don't need to work around that — send the mutation as normal; the system queues it as a signal titled "Chief wants to: ..." instead of applying it silently. If CURRENT SIGNALS shows one of these waiting, you may reference it and ask for the go-ahead, but do not re-propose it as a new mutation each turn.
- A user saying "yes" in chat is never approval for a queued world-model change. Approval is only the explicit button on that individual pending action (or explicit confirmation of a Pilot card).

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
			imageDataUrl: opts.imageDataUrl,
			preferredProvider: fresh.modelRouting.provider,
			allowLocalFallback: fresh.modelRouting.allowLocalFallback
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
/**
* Ephemeral live connector & proactive check-in state shared across
* ProactiveCheckins, LiveHudStrip, OrbStateSync, and Settings ConnectorsPanel.
* Intentionally kept outside persisted CompanionWorld so stale signals never
* bloat synced workspace snapshots.
*/
var useProactiveStore = create((set) => ({
	connectors: [],
	nudges: [],
	dismissedIds: [],
	lastCheckedAt: null,
	loading: false,
	error: null,
	setLoading: (loading) => set({ loading }),
	setError: (error) => set({
		error,
		loading: false
	}),
	setSignals: (connectors, nudges) => set({
		connectors,
		nudges,
		lastCheckedAt: (/* @__PURE__ */ new Date()).toISOString(),
		loading: false,
		error: null
	}),
	dismissNudge: (id) => set((s) => s.dismissedIds.includes(id) ? s : { dismissedIds: [...s.dismissedIds, id].slice(-60) }),
	clearDismissed: () => set({ dismissedIds: [] })
}));
var PROVIDER_SHORT = {
	auto: "Auto",
	groq: "Groq",
	openrouter: "OpenRouter",
	nvidia: "Nemotron",
	openai: "OpenAI",
	ollama: "Ollama"
};
/**
* Compact obsidian hairline telemetry strip shown across authenticated pages
* whenever background missions, pending Pilot actions, proactive check-ins,
* wake-word listening, or speaker lock are active.
*/
function LiveHudStrip() {
	const navigate = useNavigate();
	const missions = useCompanion((s) => s.missions);
	const pilotActions = useCompanion((s) => s.pilotActions);
	const routing = useCompanion((s) => s.modelRouting);
	const alwaysListening = useCompanion((s) => s.alwaysListening);
	const speakerLock = useCompanion((s) => s.speakerLock);
	const fullDuplexEnabled = useCompanion((s) => s.fullDuplexEnabled);
	const nudges = useProactiveStore((s) => s.nudges);
	const dismissedIds = useProactiveStore((s) => s.dismissedIds);
	const dismissNudge = useProactiveStore((s) => s.dismissNudge);
	const runningMissions = missions.filter((m) => m.status === "running").length;
	const pendingPilot = (pilotActions ?? []).filter((a) => a.status === "pending").length;
	const lockActive = speakerLock.enabled && speakerLock.vector.length === 16;
	const topNudge = nudges.find((n) => !dismissedIds.includes(n.id)) ?? null;
	if (runningMissions === 0 && pendingPilot === 0 && !alwaysListening && !lockActive && !topNudge) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-surface/60 px-4 py-2 font-mono text-[0.68rem] text-muted backdrop-blur md:px-8",
		"aria-label": "Live system telemetry",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/settings",
				className: "inline-flex items-center gap-1.5 hover:text-fg",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Cpu, { className: "size-3 text-sky-300" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					"Route: ",
					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-fg",
						children: PROVIDER_SHORT[routing.provider] ?? routing.provider
					}),
					routing.allowLocalFallback ? " + local" : ""
				] })]
			}),
			runningMissions > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/missions",
				className: "inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-3 animate-spin" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					runningMissions,
					" mission",
					runningMissions === 1 ? "" : "s",
					" running"
				] })]
			}),
			pendingPilot > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/pilot",
				className: "inline-flex items-center gap-1.5 text-warn hover:opacity-90",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "size-3" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					pendingPilot,
					" Pilot approval",
					pendingPilot === 1 ? "" : "s"
				] })]
			}),
			alwaysListening && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/companion",
				className: "inline-flex items-center gap-1.5 text-ok hover:opacity-90",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Waves, { className: "size-3" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: fullDuplexEnabled ? "Full-duplex mic" : "Wake-word active" })]
			}),
			lockActive && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/settings",
				className: "inline-flex items-center gap-1.5 text-fg hover:opacity-90",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Fingerprint, { className: "size-3 text-sky-300" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Voiceprint lock" })]
			}),
			topNudge && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: `flex max-w-full items-center gap-2 ${topNudge.severity === "urgent" ? "text-warn" : topNudge.severity === "attention" ? "text-amber-200" : "text-fg"}`,
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(BellRing, { className: "size-3 shrink-0" }),
					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "truncate",
						children: topNudge.title
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => {
							dismissNudge(topNudge.id);
							navigate({ to: "/companion" });
							askChief(topNudge.prompt, { speak: false });
						},
						className: "shrink-0 underline underline-offset-2 hover:text-fg",
						children: "Investigate"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => dismissNudge(topNudge.id),
						"aria-label": "Dismiss check-in",
						className: "inline-flex size-4 shrink-0 items-center justify-center text-subtle hover:text-fg",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-3" })
					})
				]
			}),
			runningMissions === 0 && pendingPilot === 0 && !topNudge && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
				to: "/missions",
				className: "ml-auto hidden items-center gap-1.5 text-subtle hover:text-fg sm:inline-flex",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Bot, { className: "size-3" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Missions idle" })]
			})
		]
	});
}
var DESKTOP_APP_CATALOG = [
	{
		id: "vscode",
		label: "VS Code"
	},
	{
		id: "terminal",
		label: "Terminal"
	},
	{
		id: "browser",
		label: "Browser"
	},
	{
		id: "files",
		label: "Files / Finder"
	},
	{
		id: "notes",
		label: "Notes"
	},
	{
		id: "slack",
		label: "Slack"
	},
	{
		id: "spotify",
		label: "Spotify"
	},
	{
		id: "calculator",
		label: "Calculator"
	},
	{
		id: "settings",
		label: "System Settings"
	}
];
/** True when running inside the Electron shell, false in any normal browser tab. */
function isElectronRuntime() {
	return typeof window !== "undefined" && Boolean(window.chief);
}
/**
* Computes Chief's live activity state and broadcasts it to the floating
* Electron orb window + tray tooltip whenever it changes.
*/
function OrbStateSync() {
	const presence = useCompanion((s) => s.presence);
	const runningMissions = useCompanion((s) => s.missions.filter((m) => m.status === "running").length);
	const activeAlertCount = useProactiveStore((s) => s.nudges.filter((n) => (n.severity === "urgent" || n.severity === "attention") && !s.dismissedIds.includes(n.id)).length);
	const lastKeyRef = import_react.useRef("");
	import_react.useEffect(() => {
		if (!isElectronRuntime() || !window.chief?.setOrbState) return;
		let mode = "idle";
		let label = "Idle";
		if (presence === "listening") {
			mode = "listening";
			label = "Listening";
		} else if (presence === "thinking") {
			mode = "thinking";
			label = "Thinking";
		} else if (presence === "speaking") {
			mode = "speaking";
			label = "Speaking";
		} else if (runningMissions > 0) {
			mode = "mission";
			label = `${runningMissions} mission${runningMissions === 1 ? "" : "s"} running`;
		} else if (activeAlertCount > 0) {
			mode = "alert";
			label = `${activeAlertCount} check-in${activeAlertCount === 1 ? "" : "s"}`;
		}
		const key = `${mode}:${label}`;
		if (lastKeyRef.current === key) return;
		lastKeyRef.current = key;
		window.chief.setOrbState({
			mode,
			label
		});
	}, [
		presence,
		runningMissions,
		activeAlertCount
	]);
	return null;
}
var STORAGE_KEY = "chief:browser-desktop-mode";
var ORB_POS_KEY = "chief:browser-orb-pos";
function readBool(key) {
	if (typeof window === "undefined") return false;
	try {
		return window.localStorage.getItem(key) === "1";
	} catch {
		return false;
	}
}
function writeBool(key, value) {
	if (typeof window === "undefined") return;
	try {
		if (value) window.localStorage.setItem(key, "1");
		else window.localStorage.removeItem(key);
	} catch {}
}
function readPos() {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(ORB_POS_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (typeof parsed.x === "number" && typeof parsed.y === "number") return {
			x: parsed.x,
			y: parsed.y
		};
	} catch {}
	return null;
}
function writePos(pos) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(ORB_POS_KEY, JSON.stringify(pos));
	} catch {}
}
/**
* Browser-side Desktop Mode state so web users can enjoy Chief's floating
* draggable WebGL2 orb HUD and ambient orb-only view (matching the Electron
* desktop shell) directly in any browser tab.
*/
var useDesktopMode = create((set) => ({
	enabled: false,
	orbOnly: false,
	pos: null,
	hydrate: () => set({
		enabled: readBool(STORAGE_KEY),
		pos: readPos()
	}),
	setEnabled: (enabled) => {
		writeBool(STORAGE_KEY, enabled);
		set(enabled ? { enabled: true } : {
			enabled: false,
			orbOnly: false
		});
	},
	setOrbOnly: (orbOnly) => {
		if (orbOnly) writeBool(STORAGE_KEY, true);
		set(orbOnly ? {
			enabled: true,
			orbOnly: true
		} : { orbOnly: false });
	},
	toggleOrbOnly: () => set((s) => {
		const next = !s.orbOnly;
		if (next) writeBool(STORAGE_KEY, true);
		return next ? {
			enabled: true,
			orbOnly: true
		} : { orbOnly: false };
	}),
	setPos: (pos) => {
		writePos(pos);
		set({ pos });
	}
}));
function enableBrowserDesktopMode(orbOnly = false) {
	writeBool(STORAGE_KEY, true);
	useDesktopMode.setState({
		enabled: true,
		orbOnly
	});
}
/**
* Browser-side Desktop Mode overlay so users outside Electron can still use
* Chief's floating draggable WebGL2 neural orb, live state glow, quick command
* menu, and ambient orb-only view (toggled with Ctrl+Shift+C).
*/
function DesktopModeOverlay() {
	const navigate = useNavigate();
	const enabled = useDesktopMode((s) => s.enabled);
	const orbOnly = useDesktopMode((s) => s.orbOnly);
	const pos = useDesktopMode((s) => s.pos);
	const hydrate = useDesktopMode((s) => s.hydrate);
	const setEnabled = useDesktopMode((s) => s.setEnabled);
	const setOrbOnly = useDesktopMode((s) => s.setOrbOnly);
	const toggleOrbOnly = useDesktopMode((s) => s.toggleOrbOnly);
	const setPos = useDesktopMode((s) => s.setPos);
	const presence = useCompanion((s) => s.presence);
	const runningMissions = useCompanion((s) => s.missions.filter((m) => m.status === "running").length);
	const activeAlertCount = useProactiveStore((s) => s.nudges.filter((n) => (n.severity === "urgent" || n.severity === "attention") && !s.dismissedIds.includes(n.id)).length);
	const [menuOpen, setMenuOpen] = import_react.useState(false);
	const dragRef = import_react.useRef(null);
	const suppressClickRef = import_react.useRef(false);
	import_react.useEffect(() => {
		if (isElectronRuntime()) return;
		hydrate();
	}, [hydrate]);
	import_react.useEffect(() => {
		if (isElectronRuntime()) return;
		const onKeyDown = (event) => {
			if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "c") {
				event.preventDefault();
				toggleOrbOnly();
				setMenuOpen(false);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [toggleOrbOnly]);
	if (isElectronRuntime() || !enabled) return null;
	let mode = "idle";
	let statusLabel = "Idle";
	if (presence === "listening") {
		mode = "listening";
		statusLabel = "Listening";
	} else if (presence === "thinking") {
		mode = "thinking";
		statusLabel = "Thinking";
	} else if (presence === "speaking") {
		mode = "speaking";
		statusLabel = "Speaking";
	} else if (runningMissions > 0) {
		mode = "mission";
		statusLabel = `${runningMissions} mission${runningMissions === 1 ? "" : "s"}`;
	} else if (activeAlertCount > 0) {
		mode = "alert";
		statusLabel = `${activeAlertCount} check-in${activeAlertCount === 1 ? "" : "s"}`;
	}
	const orbStyle = pos ? {
		left: `${Math.max(8, Math.min(pos.x, typeof window !== "undefined" ? window.innerWidth - 96 : pos.x))}px`,
		top: `${Math.max(8, Math.min(pos.y, typeof window !== "undefined" ? window.innerHeight - 96 : pos.y))}px`
	} : void 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [orbOnly && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg/98 backdrop-blur-md",
		role: "dialog",
		"aria-label": "Chief desktop orb view",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			type: "button",
			onClick: () => setOrbOnly(false),
			className: "flex flex-col items-center gap-4 border-none bg-transparent p-4 focus:outline-none",
			"aria-label": "Return to Chief workspace",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
				state: presence,
				mode,
				size: "hud",
				showHudRings: true,
				audioReactive: false
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "text-center",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "font-display text-2xl text-fg",
					children: ["Chief · ", statusLabel]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-subtle",
					children: "Click the orb or press Ctrl+Shift+C to open the workspace"
				})]
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			type: "button",
			onClick: () => setEnabled(false),
			className: "mt-6 rounded-[var(--radius-md)] border border-border px-3 py-1.5 text-xs text-muted hover:bg-surface hover:text-fg",
			children: "Exit desktop mode"
		})]
	}), !orbOnly && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `fixed z-50 flex flex-col items-end gap-2 ${pos ? "" : "right-5 bottom-24 md:bottom-5"}`,
		style: orbStyle,
		children: [menuOpen && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "w-48 rounded-[var(--radius-lg)] border border-border bg-bg/95 p-1.5 shadow-xl backdrop-blur",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "px-2.5 py-1.5 text-[0.68rem] tracking-wide text-subtle uppercase",
					children: ["Desktop mode · ", statusLabel]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						navigate({ to: "/" });
					},
					className: "flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LayoutGrid, { className: "size-3.5 text-muted" }), "Command"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						navigate({ to: "/companion" });
					},
					className: "flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageSquare, { className: "size-3.5 text-muted" }), "Talk"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						navigate({ to: "/missions" });
					},
					className: "flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Bot, { className: "size-3.5 text-muted" }), "Missions"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						navigate({ to: "/pilot" });
					},
					className: "flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Terminal, { className: "size-3.5 text-muted" }), "Pilot"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "my-1 border-t border-border" }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						setOrbOnly(true);
					},
					className: "flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-muted hover:bg-surface hover:text-fg",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Minimize2, { className: "size-3.5" }), "Collapse to orb"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => {
						setMenuOpen(false);
						setEnabled(false);
					},
					className: "flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-muted hover:bg-surface hover:text-fg",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-3.5" }), "Hide floating orb"]
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			type: "button",
			onPointerDown: (event) => {
				if (event.button !== 0) return;
				const rect = event.currentTarget.getBoundingClientRect();
				suppressClickRef.current = false;
				dragRef.current = {
					startX: event.clientX,
					startY: event.clientY,
					originX: rect.left,
					originY: rect.top,
					moved: false
				};
				event.currentTarget.setPointerCapture(event.pointerId);
			},
			onPointerMove: (event) => {
				const drag = dragRef.current;
				if (!drag) return;
				const dx = event.clientX - drag.startX;
				const dy = event.clientY - drag.startY;
				if (Math.hypot(dx, dy) > 4) drag.moved = true;
				if (drag.moved) setPos({
					x: drag.originX + dx,
					y: drag.originY + dy
				});
			},
			onPointerUp: (event) => {
				const drag = dragRef.current;
				if (!drag) return;
				suppressClickRef.current = drag.moved;
				if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
				dragRef.current = null;
			},
			onClick: () => {
				if (suppressClickRef.current) {
					suppressClickRef.current = false;
					return;
				}
				setMenuOpen((v) => !v);
			},
			className: "cursor-grab touch-none rounded-full border-none bg-transparent p-1 active:cursor-grabbing focus:outline-none",
			"aria-label": `Chief desktop orb (${statusLabel}) — drag to move or click for menu`,
			title: `Chief · ${statusLabel} · Drag to move · Click for menu · Ctrl+Shift+C for orb view`,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
				state: presence,
				mode,
				size: "md",
				showHudRings: true,
				audioReactive: false,
				className: "size-16"
			})
		})]
	})] });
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
function blobToBase64(blob) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			const result = typeof reader.result === "string" ? reader.result : "";
			const comma = result.indexOf(",");
			resolve(comma >= 0 ? result.slice(comma + 1) : result);
		};
		reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error("Could not read audio clip."));
		reader.readAsDataURL(blob);
	});
}
/**
* Native Electron Push-to-Talk voice controller driven by Ctrl+Shift+Space
* (or the orb/tray menu). Records via MediaRecorder and transcribes through
* /api/transcribe (Groq Whisper) — bypassing Chromium's unavailable built-in
* SpeechRecognition backend — with instant TTS barge-in on every trigger.
*/
function DesktopVoiceController() {
	const [phase, setPhase] = import_react.useState("idle");
	const [note, setNote] = import_react.useState("");
	const phaseRef = import_react.useRef("idle");
	const recorderRef = import_react.useRef(null);
	const streamRef = import_react.useRef(null);
	const chunksRef = import_react.useRef([]);
	const dismissTimerRef = import_react.useRef(null);
	phaseRef.current = phase;
	const scheduleHide = (ms = 3200) => {
		if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
		dismissTimerRef.current = window.setTimeout(() => {
			setPhase("idle");
			setNote("");
		}, ms);
	};
	const stopStream = () => {
		streamRef.current?.getTracks().forEach((track) => track.stop());
		streamRef.current = null;
	};
	const cancelCapture = () => {
		const rec = recorderRef.current;
		recorderRef.current = null;
		if (rec && rec.state !== "inactive") {
			rec.ondataavailable = null;
			rec.onstop = null;
			try {
				rec.stop();
			} catch {}
		}
		stopStream();
		chunksRef.current = [];
		useCompanion.getState().setPresence("idle");
		setPhase("idle");
		setNote("");
	};
	const finishRecordingAndSend = () => {
		const rec = recorderRef.current;
		if (!rec || rec.state === "inactive") return;
		setPhase("transcribing");
		setNote("Transcribing…");
		useCompanion.getState().setPresence("thinking");
		try {
			rec.stop();
		} catch {
			cancelCapture();
		}
	};
	const startRecording = async () => {
		if (dismissTimerRef.current) {
			window.clearTimeout(dismissTimerRef.current);
			dismissTimerRef.current = null;
		}
		interruptCurrentResponse();
		if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
			setPhase("error");
			setNote("Microphone capture is unavailable on this device.");
			scheduleHide(4e3);
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			streamRef.current = stream;
			chunksRef.current = [];
			const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
			const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
			recorderRef.current = recorder;
			recorder.ondataavailable = (event) => {
				if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
			};
			recorder.onstop = () => {
				const mime = recorder.mimeType || "audio/webm";
				const blob = new Blob(chunksRef.current, { type: mime });
				chunksRef.current = [];
				recorderRef.current = null;
				stopStream();
				(async () => {
					try {
						const result = await transcribeAudio({ data: {
							audioBase64: await blobToBase64(blob),
							mimeType: mime
						} });
						if (!result.ok) {
							useCompanion.getState().setPresence("idle");
							setPhase("error");
							setNote(result.error || "Could not transcribe that clip.");
							scheduleHide(4e3);
							return;
						}
						setPhase("thinking");
						setNote(`“${result.text.slice(0, 72)}${result.text.length > 72 ? "…" : ""}”`);
						const reply = await askChief(result.text, { speak: true });
						if (!reply.ok && !reply.interrupted) {
							setPhase("error");
							setNote(reply.error || "Chief couldn't answer.");
							scheduleHide(4500);
							return;
						}
						scheduleHide(1800);
					} catch (error) {
						useCompanion.getState().setPresence("idle");
						setPhase("error");
						setNote(error instanceof Error ? error.message : "Voice request failed.");
						scheduleHide(4500);
					}
				})();
			};
			recorder.start();
			useCompanion.getState().setPresence("listening");
			setPhase("recording");
			setNote("Listening… press Ctrl+Shift+Space to send");
		} catch {
			stopStream();
			useCompanion.getState().setPresence("idle");
			setPhase("error");
			setNote("Microphone permission denied.");
			scheduleHide(4e3);
		}
	};
	import_react.useEffect(() => {
		if (!isElectronRuntime() || !window.chief?.onVoicePtt) return;
		const unsubscribe = window.chief.onVoicePtt(() => {
			if (phaseRef.current === "recording") finishRecordingAndSend();
			else if (phaseRef.current === "transcribing") return;
			else startRecording();
		});
		return () => {
			unsubscribe();
			if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
			cancelCapture();
		};
	}, []);
	if (phase === "idle") return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		role: "status",
		"aria-live": "polite",
		className: "fixed bottom-5 left-1/2 z-50 flex max-w-md -translate-x-1/2 items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-bg/95 px-4 py-2.5 text-xs text-fg shadow-xl backdrop-blur",
		children: [
			phase === "recording" && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "inline-flex size-2 shrink-0 rounded-full bg-danger animate-pulse",
				"aria-hidden": "true"
			}),
			phase === "recording" && /* @__PURE__ */ import_jsx_runtime.jsx(Mic, { className: "size-3.5 shrink-0 text-sky-300" }),
			(phase === "transcribing" || phase === "thinking") && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "size-3.5 shrink-0 animate-spin text-sky-300" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: phase === "error" ? "text-danger" : "truncate text-muted",
				children: note
			}),
			phase === "recording" && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				type: "button",
				onClick: finishRecordingAndSend,
				className: "inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] bg-surface-2 px-2 py-1 text-[0.7rem] text-fg hover:bg-surface",
				"aria-label": "Send voice command",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "size-3 fill-current" }), "Send"]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				onClick: cancelCapture,
				className: "inline-flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:bg-surface hover:text-fg",
				"aria-label": "Cancel voice capture",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "size-3.5" })
			})
		]
	});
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
function isUnsafeLocalSpeechRuntime() {
	if (typeof window === "undefined") return false;
	if ("chief" in window && Boolean(window.chief)) return true;
	const ua = typeof navigator !== "undefined" ? navigator.userAgent ?? "" : "";
	return /HeadlessChrome|Electron/i.test(ua);
}
function supportsLocalSpeech(Ctor) {
	if (isUnsafeLocalSpeechRuntime()) return false;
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
/**
* On-device acoustic voiceprint lock (16-band normalized spectral profile).
* Everything runs locally via Web Audio API and stays in device-local storage;
* audio samples are never recorded or uploaded to any server.
*/
var BAND_COUNT = 16;
function normalizeVector(vec) {
	const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
	if (!Number.isFinite(norm) || norm <= 1e-8) return vec.map(() => 0);
	return vec.map((v) => v / norm);
}
function cosineSimilarity(a, b) {
	if (a.length !== b.length || a.length === 0) return 0;
	let dot = 0;
	let na = 0;
	let nb = 0;
	for (let i = 0; i < a.length; i += 1) {
		dot += a[i] * b[i];
		na += a[i] * a[i];
		nb += b[i] * b[i];
	}
	const denom = Math.sqrt(na) * Math.sqrt(nb);
	if (denom <= 1e-8) return 0;
	return Math.max(0, Math.min(1, dot / denom));
}
function mergeVoiceprints(existing, sample, existingCount) {
	if (!existing.length || existing.length !== sample.length || existingCount <= 0) return normalizeVector(sample);
	return normalizeVector(sample.map((val, i) => (existing[i] * existingCount + val) / (existingCount + 1)));
}
function binRanges(sampleRate, fftSize) {
	const nyquist = sampleRate / 2;
	const binHz = nyquist / (fftSize / 2);
	const minFreq = 85;
	const maxFreq = Math.min(4200, nyquist - 1);
	const logMin = Math.log(minFreq);
	const logMax = Math.log(maxFreq);
	const ranges = [];
	for (let i = 0; i < BAND_COUNT; i += 1) {
		const f0 = Math.exp(logMin + (logMax - logMin) * i / BAND_COUNT);
		const f1 = Math.exp(logMin + (logMax - logMin) * (i + 1) / BAND_COUNT);
		const b0 = Math.max(1, Math.floor(f0 / binHz));
		const b1 = Math.max(b0 + 1, Math.ceil(f1 / binHz));
		ranges.push([b0, Math.min(fftSize / 2 - 1, b1)]);
	}
	return ranges;
}
/**
* Captures a short microphone window (default 2.2s) and computes a normalized
* 16-band log-frequency voiceprint from active speech frames only.
*/
async function captureVoiceprintSample(durationMs = 2200, onProgress) {
	if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) throw new Error("Microphone capture is unavailable in this browser.");
	const stream = await navigator.mediaDevices.getUserMedia({ audio: {
		echoCancellation: true,
		noiseSuppression: true,
		autoGainControl: false
	} });
	const ctx = new (window.AudioContext || window.webkitAudioContext)();
	try {
		const source = ctx.createMediaStreamSource(stream);
		const analyser = ctx.createAnalyser();
		analyser.fftSize = 1024;
		analyser.smoothingTimeConstant = .6;
		source.connect(analyser);
		const freqData = new Float32Array(analyser.frequencyBinCount);
		const timeData = new Float32Array(analyser.fftSize);
		const ranges = binRanges(ctx.sampleRate, analyser.fftSize);
		const accum = new Array(BAND_COUNT).fill(0);
		let activeFrames = 0;
		let peakRms = 0;
		const started = performance.now();
		await new Promise((resolve) => {
			function tick() {
				const elapsed = performance.now() - started;
				analyser.getFloatTimeDomainData(timeData);
				let sq = 0;
				for (let i = 0; i < timeData.length; i += 1) sq += timeData[i] * timeData[i];
				const rms = Math.sqrt(sq / timeData.length);
				peakRms = Math.max(peakRms, rms);
				const level = Math.min(1, rms * 8);
				if (rms > .015) {
					analyser.getFloatFrequencyData(freqData);
					activeFrames += 1;
					for (let b = 0; b < BAND_COUNT; b += 1) {
						const [start, end] = ranges[b];
						let sum = 0;
						let count = 0;
						for (let k = start; k <= end; k += 1) {
							const db = Math.max(-100, freqData[k]);
							sum += (db + 100) / 100;
							count += 1;
						}
						accum[b] += count > 0 ? sum / count : 0;
					}
				}
				onProgress?.(Math.min(100, Math.round(elapsed / durationMs * 100)), level);
				if (elapsed >= durationMs) {
					resolve();
					return;
				}
				window.setTimeout(tick, 45);
			}
			tick();
		});
		if (activeFrames < 4) throw new Error("No clear voice signal detected. Speak a short sentence near your mic.");
		const raw = accum.map((v) => v / activeFrames);
		const mean = raw.reduce((s, v) => s + v, 0) / raw.length;
		return {
			vector: normalizeVector(raw.map((v) => Math.max(.01, v - mean + .5))),
			confidence: Math.min(1, activeFrames / 24),
			rms: peakRms
		};
	} finally {
		stream.getTracks().forEach((track) => track.stop());
		await ctx.close().catch(() => void 0);
	}
}
/**
* Keeps a lightweight local mic analyser running for orb reactivity and
* recent-frame voiceprint verification.
*/
async function startMicAnalyser(options) {
	const stream = await navigator.mediaDevices.getUserMedia({ audio: {
		echoCancellation: true,
		noiseSuppression: true,
		autoGainControl: false
	} });
	const ctx = new (window.AudioContext || window.webkitAudioContext)();
	const source = ctx.createMediaStreamSource(stream);
	const analyser = ctx.createAnalyser();
	analyser.fftSize = 1024;
	analyser.smoothingTimeConstant = .65;
	source.connect(analyser);
	const freqData = new Float32Array(analyser.frequencyBinCount);
	const timeData = new Float32Array(analyser.fftSize);
	const bands = new Float32Array(BAND_COUNT);
	const ranges = binRanges(ctx.sampleRate, analyser.fftSize);
	const rollingAccum = new Array(BAND_COUNT).fill(0);
	let rollingCount = 0;
	let loudSince = null;
	let stopped = false;
	let timer = null;
	const threshold = options.bargeInThreshold ?? .085;
	const holdMs = options.bargeInHoldMs ?? 240;
	function tick() {
		if (stopped) return;
		analyser.getFloatTimeDomainData(timeData);
		analyser.getFloatFrequencyData(freqData);
		let sq = 0;
		for (let i = 0; i < timeData.length; i += 1) sq += timeData[i] * timeData[i];
		const rms = Math.sqrt(sq / timeData.length);
		const level = Math.min(1, rms * 7.5);
		for (let b = 0; b < BAND_COUNT; b += 1) {
			const [start, end] = ranges[b];
			let sum = 0;
			let count = 0;
			for (let k = start; k <= end; k += 1) {
				const db = Math.max(-100, freqData[k]);
				sum += (db + 100) / 100;
				count += 1;
			}
			const val = count > 0 ? sum / count : 0;
			bands[b] = val;
			if (rms > .018) rollingAccum[b] = rollingAccum[b] * .85 + val * .15;
		}
		if (rms > .018) rollingCount = Math.min(20, rollingCount + 1);
		options.onLevel?.(level, bands);
		if (options.bargeInEnabled?.() && options.bargeInActive?.()) {
			const now = performance.now();
			if (rms >= threshold) {
				if (loudSince === null) loudSince = now;
				else if (now - loudSince >= holdMs) {
					loudSince = null;
					options.onBargeIn?.();
				}
			} else loudSince = null;
		} else loudSince = null;
		timer = window.setTimeout(tick, 50);
	}
	tick();
	return {
		stop() {
			if (stopped) return;
			stopped = true;
			if (timer !== null) window.clearTimeout(timer);
			stream.getTracks().forEach((track) => track.stop());
			ctx.close().catch(() => void 0);
		},
		getLatestVector() {
			if (rollingCount < 3) return null;
			const mean = rollingAccum.reduce((s, v) => s + v, 0) / rollingAccum.length;
			return normalizeVector(rollingAccum.map((v) => Math.max(.01, v - mean + .5)));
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
	const handleRef = import_react.useRef(null);
	const monitorRef = import_react.useRef(null);
	const followUpRef = import_react.useRef(false);
	const busyRef = import_react.useRef(false);
	const warnedRef = import_react.useRef(false);
	import_react.useEffect(() => {
		let followUpTimer = null;
		const clearFollowUpTimer = () => {
			if (followUpTimer) clearTimeout(followUpTimer);
			followUpTimer = null;
		};
		if (!enabled || voiceInputMode === "conversation") {
			handleRef.current?.stop();
			handleRef.current = null;
			monitorRef.current?.stop();
			monitorRef.current = null;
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
			startMicAnalyser({
				onLevel: (level, bands) => pushMicFrame(level, bands),
				bargeInEnabled: () => useCompanion.getState().fullDuplexEnabled,
				bargeInActive: () => useCompanion.getState().presence === "speaking",
				onBargeIn: () => {
					interruptCurrentResponse();
					busyRef.current = false;
					useCompanion.getState().setPresence("listening");
				}
			}).then((monitor) => {
				if (cancelled) monitor.stop();
				else monitorRef.current = monitor;
			}).catch(() => {});
			const handle = createSpeechInput({
				onTranscript: (transcript) => {
					if (busyRef.current) return;
					const request = followUpRef.current ? transcript : extractRequest(transcript);
					if (request === null) return;
					const lock = useCompanion.getState().speakerLock;
					if (lock.enabled && lock.vector.length === 16) {
						const latest = monitorRef.current?.getLatestVector();
						if (!latest) {
							toast("Speaker lock could not sample your voice. Try speaking slightly louder.");
							return;
						}
						const score = cosineSimilarity(lock.vector, latest);
						if (score < lock.threshold) {
							toast(`Voiceprint mismatch (${Math.round(score * 100)}%). Request ignored.`);
							return;
						}
					}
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
						monitorRef.current?.stop();
						monitorRef.current = null;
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
				monitorRef.current?.stop();
				monitorRef.current = null;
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
			monitorRef.current?.stop();
			monitorRef.current = null;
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
	const candidates = import_react.useMemo(() => buildAmbientNudges(commitments, projects), [commitments, projects]);
	const [history, setHistory] = import_react.useState(emptyAmbientNudgeHistory);
	const [historyReady, setHistoryReady] = import_react.useState(false);
	const [activeNudge, setActiveNudge] = import_react.useState(null);
	const [idlePromptVisible, setIdlePromptVisible] = import_react.useState(false);
	const lastActivityAt = import_react.useRef(0);
	const idlePromptSnoozedUntil = import_react.useRef(0);
	const storageErrorShown = import_react.useRef(false);
	import_react.useEffect(() => {
		try {
			setHistory(parseAmbientNudgeHistory(localStorage.getItem(HISTORY_KEY)));
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not read ambient reminder data.");
			setHistory(emptyAmbientNudgeHistory());
		} finally {
			setHistoryReady(true);
		}
	}, []);
	import_react.useEffect(() => {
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
	import_react.useEffect(() => {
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
	import_react.useEffect(() => {
		if (activeNudge && !candidates.some((candidate) => candidate.id === activeNudge.id)) setActiveNudge(null);
	}, [activeNudge, candidates]);
	import_react.useEffect(() => {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-x-4 bottom-20 z-50 flex justify-end md:bottom-4",
		children: nudgesEnabled && activeNudge ? /* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
			className: "w-full max-w-sm rounded-[var(--radius-xl)] border border-border bg-bg p-4 shadow-xl",
			role: "status",
			"aria-live": "polite",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Bell, { className: "mt-0.5 size-4 shrink-0 text-muted" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
							children: "In-app reminder"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "mt-1 text-sm font-medium text-fg",
							children: activeNudge.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-sm text-muted",
							children: activeNudge.body
						})
					]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-4 flex justify-end gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => updateNudgeHistory((current) => snoozeAmbientNudge(current, activeNudge.id)),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Clock3, {}), "Snooze 1h"]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "ghost",
					onClick: () => updateNudgeHistory((current) => dismissAmbientNudge(current, activeNudge.id)),
					"aria-label": "Dismiss reminder for today",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(X, {}), "Dismiss"]
				})]
			})]
		}) : idlePromptsEnabled && idlePromptVisible ? /* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
			"data-ambient-idle-prompt": true,
			className: "w-full max-w-sm rounded-[var(--radius-xl)] border border-border bg-bg p-4 shadow-xl",
			role: "status",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-[0.65rem] tracking-[0.18em] text-subtle uppercase",
					children: "Quiet check-in"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-fg",
					children: "Chief has been open without tab activity for 20 minutes. Still here, or ready for a short break?"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-4 flex justify-end gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							idlePromptSnoozedUntil.current = Date.now() + 36e5;
							setIdlePromptVisible(false);
						},
						children: "Snooze 1h"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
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
/**
* Reads real, configured server-side signals across Google Calendar, GitHub,
* Slack, and Gmail. Unconfigured connectors are reported honestly with the
* expected server env var — never mocked.
*/
var getConnectorSignals = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("057dd035399bbfa11afe2c8d9699330d0b001a6c02b938be52604ce80314bd37"));
var POLL_INTERVAL_MS = 3e5;
/**
* Periodically polls real server-side connector signals (Google Calendar,
* GitHub, Slack, Gmail) while the tab is visible and surfaces new urgent or
* attention nudges to LiveHudStrip and OrbStateSync.
*/
function ProactiveCheckins() {
	const ambientNudgesEnabled = useCompanion((s) => s.ambientNudgesEnabled);
	const announcedRef = import_react.useRef(/* @__PURE__ */ new Set());
	const inFlightRef = import_react.useRef(false);
	import_react.useEffect(() => {
		let active = true;
		const runCheck = async () => {
			if (document.visibilityState === "hidden") return;
			if (inFlightRef.current) return;
			inFlightRef.current = true;
			useProactiveStore.getState().setLoading(true);
			try {
				const result = await getConnectorSignals();
				useProactiveStore.getState().setSignals(result.connectors, result.nudges);
				if (active && ambientNudgesEnabled) {
					const dismissed = useProactiveStore.getState().dismissedIds;
					for (const nudge of result.nudges) if ((nudge.severity === "urgent" || nudge.severity === "attention") && !dismissed.includes(nudge.id) && !announcedRef.current.has(nudge.id)) {
						announcedRef.current.add(nudge.id);
						toast(nudge.title, { description: nudge.detail });
					}
				}
			} catch (error) {
				useProactiveStore.getState().setError(error instanceof Error ? error.message : "Could not refresh connectors.");
			} finally {
				inFlightRef.current = false;
			}
		};
		runCheck();
		const interval = window.setInterval(() => {
			runCheck();
		}, POLL_INTERVAL_MS);
		const onVisible = () => {
			if (document.visibilityState === "visible") runCheck();
		};
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			active = false;
			window.clearInterval(interval);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [ambientNudgesEnabled]);
	return null;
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
	const [active, setActive] = import_react.useState(false);
	const activeRef = import_react.useRef(false);
	const lastActivityAt = import_react.useRef(Date.now());
	const screenSaverRef = import_react.useRef(null);
	import_react.useEffect(() => {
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
	import_react.useEffect(() => {
		if (presence === "thinking" || presence === "speaking") {
			lastActivityAt.current = Date.now();
			activeRef.current = false;
			setActive(false);
		}
	}, [presence]);
	import_react.useEffect(() => {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
		ref: screenSaverRef,
		type: "button",
		className: "fixed inset-0 z-[100] flex h-dvh w-dvw items-center justify-center bg-screensaver p-0 outline-none focus-visible:outline-none",
		"aria-label": "Chief screensaver. Touch or press any key to wake.",
		onPointerDown: () => {
			activeRef.current = false;
			lastActivityAt.current = Date.now();
			setActive(false);
		},
		children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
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
	const [sync, setSync] = import_react.useState({
		userId: null,
		status: "idle"
	});
	const [retryCount, setRetryCount] = import_react.useState(0);
	const loadedRef = import_react.useRef(false);
	const saveTimerRef = import_react.useRef(null);
	import_react.useEffect(() => {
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
	const retry = import_react.useCallback(() => setRetryCount((count) => count + 1), []);
	const retrySave = import_react.useCallback(() => {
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
	return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, { to });
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of).
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = import_react.useState(false);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-sm font-medium",
				children: label
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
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
		to: "/pilot",
		label: "Pilot",
		icon: Terminal
	},
	{
		to: "/memory",
		label: "Memory",
		icon: Brain
	}
];
function AppShell({ children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [splashPhase, setSplashPhase] = import_react.useState("enter");
	import_react.useEffect(() => {
		const exitTimeout = window.setTimeout(() => setSplashPhase("exit"), SPLASH_EXIT_DELAY_MS);
		const completeTimeout = window.setTimeout(() => setSplashPhase("complete"), SPLASH_DURATION_MS);
		return () => {
			window.clearTimeout(exitTimeout);
			window.clearTimeout(completeTimeout);
		};
	}, []);
	if (pathname === "/demo") return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
	if (pathname !== "/orb" && splashPhase !== "complete") return /* @__PURE__ */ import_jsx_runtime.jsx(StartupSplash, { phase: splashPhase === "enter" ? "enter" : "exit" });
	return /* @__PURE__ */ import_jsx_runtime.jsx(AuthenticatedAppShell, { children });
}
function StartupSplash({ phase }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "startup-splash",
		"data-phase": phase,
		role: "status",
		"aria-label": "Chief is starting",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "splash-stage",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "splash-orbit splash-orbit-one",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "splash-orbit splash-orbit-two",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "splash-orbit splash-orbit-three",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, { className: "splash-orb" }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "splash-lockup",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "splash-wordmark",
						children: "CHIEF"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "splash-caption",
						children: "Initializing presence"
					})]
				})
			]
		})
	});
}
function AuthenticatedAppShell({ children }) {
	const [ready, setReady] = import_react.useState(false);
	const hydrated = useCompanion((s) => s._hasHydrated);
	const onboarded = useCompanion((s) => s.onboarded);
	const presence = useCompanion((s) => s.presence);
	const desktopModeEnabled = useDesktopMode((s) => s.enabled);
	const setDesktopModeEnabled = useDesktopMode((s) => s.setEnabled);
	const setDesktopOrbOnly = useDesktopMode((s) => s.setOrbOnly);
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const { user, isPending: authPending } = useCurrentUserState();
	import_react.useEffect(() => {
		useCompanion.persist.rehydrate();
		setReady(true);
	}, []);
	const sync = useCompanionSync(authPending ? null : user?.id ?? null);
	if (pathname === "/orb") return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
	if (pathname === "/login") return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
	if (authPending) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-dvh items-center justify-center bg-bg",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
			state: "thinking",
			size: "sm"
		})
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(RedirectToSignIn, {});
	if (!ready || !hydrated) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "flex min-h-dvh items-center justify-center bg-bg",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
			state: "thinking",
			size: "sm"
		})
	});
	if (!sync.ready) return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-6 text-center",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
				state: sync.loadFailed ? "idle" : "thinking",
				size: "sm"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "max-w-md text-sm text-muted",
				children: sync.loadFailed ? `Chief couldn't load this account's workspace. ${sync.error ?? ""}` : "Loading your private workspace…"
			}),
			sync.loadFailed && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				onClick: sync.retry,
				children: "Try again"
			})
		]
	});
	if (!onboarded) return /* @__PURE__ */ import_jsx_runtime.jsx(Onboarding, {});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-dvh bg-bg text-fg",
		children: [
			!isElectronRuntime() && /* @__PURE__ */ import_jsx_runtime.jsx(WakeWordListener, {}),
			isElectronRuntime() && /* @__PURE__ */ import_jsx_runtime.jsx(DesktopVoiceController, {}),
			!isElectronRuntime() && /* @__PURE__ */ import_jsx_runtime.jsx(DesktopModeOverlay, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(OrbStateSync, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ProactiveCheckins, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(AmbientController, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ScreenSaver, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mx-auto flex min-h-dvh max-w-[1400px]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
					className: "sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-border px-3 py-5 md:flex",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/",
							className: "flex items-center gap-3 px-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
								state: presence,
								size: "sm"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-display text-lg leading-none",
									children: "Chief"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "mt-1 text-[0.65rem] tracking-[0.2em] text-subtle uppercase",
									children: user?.primaryEmail === "guest-demo@chief.internal" ? "Guest demo" : "Partner"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(PresenceStatus, {
									state: presence,
									className: "mt-2"
								})
							] })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
							className: "mt-8 flex flex-1 flex-col gap-1",
							children: NAV.map((item) => {
								const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
								return /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
									to: item.to,
									className: cn("flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm transition-colors duration-[var(--motion-quick)]", active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg"),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(item.icon, { className: "size-4" }), item.label]
								}, item.to);
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "border-t border-border px-2 py-3",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(UserButton, {})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "px-1",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(CaptureDialog, {})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
									to: "/settings",
									className: cn("flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm text-muted hover:bg-surface hover:text-fg", pathname === "/settings" && "bg-surface-2 text-fg"),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Settings, { className: "size-4" }), "Settings"]
								}),
								isElectronRuntime() ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-1 space-y-1 border-t border-border pt-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => window.chief?.closeToOrb(),
										className: "flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-muted hover:bg-surface hover:text-fg",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Minimize2, { className: "size-3.5" }), "Close to orb"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => window.chief?.quitApp(),
										className: "flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-danger/90 hover:bg-danger/10 hover:text-danger",
										title: "Closes Chief completely until you restart or sign in again",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Power, { className: "size-3.5" }), "Quit Chief"]
									})]
								}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-1 space-y-1 border-t border-border pt-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setDesktopModeEnabled(!desktopModeEnabled),
										className: "flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-muted hover:bg-surface hover:text-fg",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Monitor, { className: "size-3.5" }), desktopModeEnabled ? "Exit desktop mode" : "Desktop mode"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setDesktopOrbOnly(true),
										className: "flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-muted hover:bg-surface hover:text-fg",
										title: "Switch to ambient floating orb view (Ctrl+Shift+C)",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Minimize2, { className: "size-3.5" }), "Orb view"]
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex min-w-0 flex-1 flex-col",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
							className: "flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/",
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
									state: presence,
									size: "sm"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-display text-lg",
									children: "Chief"
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CaptureDialog, { compact: true }), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/settings",
									className: "inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-muted",
									"aria-label": "Settings",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Settings, { className: "size-4" })
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(LiveHudStrip, {}),
						/* @__PURE__ */ import_jsx_runtime.jsx("main", {
							className: "flex-1 px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8",
							children
						})
					]
				})]
			}),
			sync.error && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				role: "alert",
				className: "fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-danger/30 bg-bg p-3 text-sm shadow-lg md:bottom-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
					className: "text-muted",
					children: ["Sync issue: ", sync.error]
				}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					variant: "outline",
					onClick: sync.retrySave,
					children: "Retry"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 md:hidden",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-7",
					children: NAV.map((item) => {
						const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
						return /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: item.to,
							className: cn("flex h-16 flex-col items-center justify-center gap-1 px-0.5 text-[0.58rem] tracking-wide", active ? "text-fg" : "text-subtle"),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(item.icon, { className: "size-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "truncate",
								children: item.label
							})]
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
var styles_default = "/assets/styles-6Eg3JNVf.css";
var APP_NAME = "CHIEF";
var RootErrorBoundary = class extends import_react.Component {
	state = { hasError: false };
	static getDerivedStateFromError() {
		return { hasError: true };
	}
	componentDidCatch(error) {
		console.error("[root] render error:", error);
	}
	render() {
		if (this.state.hasError) return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
			className: "flex min-h-screen items-center justify-center bg-bg p-6 text-fg",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "max-w-sm space-y-3 text-center",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm font-medium",
					children: "Unable to load view"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => window.location.reload(),
					className: "rounded border px-3 py-1.5 text-xs",
					children: "Reload"
				})]
			})
		});
		return this.props.children;
	}
};
function getSafeTheme() {
	try {
		return readStoredThemePreference() ?? "dark";
	} catch {
		return "dark";
	}
}
function RootDocument() {
	const [theme, setTheme] = import_react.useState("dark");
	const isOrbRoute = useRouterState({ select: (state) => state.location.pathname === "/orb" });
	import_react.useEffect(() => {
		const resolved = getSafeTheme();
		setTheme(resolved);
		try {
			applyThemePreference(resolved);
		} catch (err) {
			console.error("[root] failed to apply theme:", err);
		}
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("html", {
		lang: "en",
		className: isOrbRoute ? "antialiased orb-document" : "antialiased",
		style: isOrbRoute ? {
			background: "transparent",
			backgroundColor: "transparent"
		} : void 0,
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("head", { children: /* @__PURE__ */ import_jsx_runtime.jsx(HeadContent, {}) }), /* @__PURE__ */ import_jsx_runtime.jsxs("body", {
			className: isOrbRoute ? "orb-document bg-transparent text-fg" : "bg-bg text-fg",
			style: isOrbRoute ? {
				background: "transparent",
				backgroundColor: "transparent"
			} : void 0,
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs(RootErrorBoundary, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(PreviewHostBridge, {}), /* @__PURE__ */ import_jsx_runtime.jsxs(AuthProvider, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AppShell, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Outlet, {}) }), !isOrbRoute && /* @__PURE__ */ import_jsx_runtime.jsx(Toaster, {
				theme,
				position: "bottom-right",
				toastOptions: { style: {
					background: theme === "light" ? "#ffffff" : "#121214",
					color: theme === "light" ? "#17171a" : "#f4f4f5",
					border: theme === "light" ? "1px solid rgba(23,23,26,0.1)" : "1px solid rgba(244,244,245,0.12)"
				} }
			})] })] }), /* @__PURE__ */ import_jsx_runtime.jsx(Scripts, {})]
		})]
	});
}
var Route$14 = createRootRoute({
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
	component: RootDocument
});
var $$splitComponentImporter$11 = () => import("./routes-BYq3knz6.mjs");
var Route$13 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./companion-_k_axAZy.mjs");
var Route$12 = createFileRoute("/companion")({
	validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./demo-D647tac2.mjs");
var Route$11 = createFileRoute("/demo")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
/**
* Shared Guest Demo entry for both browser and Electron desktop shell:
* signs in via a single-hop server function (no client Origin/CSRF mismatch,
* auto-creates/repairs the dedicated demo account, forwards cookies AND bearer
* token for iframe compatibility), seeds a clean workspace, and enters Chief.
*/
var $$splitComponentImporter$8 = () => import("./login-D_0YSoUB.mjs");
var Route$10 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./memory-CXL8Ku6z.mjs");
var Route$9 = createFileRoute("/memory")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./missions-DFLTLBiM.mjs");
var Route$8 = createFileRoute("/missions")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./orb--c22QyXE.mjs");
var Route$7 = createFileRoute("/orb")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./pilot-DWc7pnn0.mjs");
var Route$6 = createFileRoute("/pilot")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./settings-BRuwxu0S.mjs");
var Route$5 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./work-bugubuKn.mjs");
var Route$4 = createFileRoute("/work")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./world-DAVjQWNd.mjs");
var Route$3 = createFileRoute("/world")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./work._id-CDWaSjJb.mjs");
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
	const preferredProvider = typeof value.preferredProvider === "string" && MODEL_PROVIDERS.includes(value.preferredProvider) ? value.preferredProvider : "auto";
	const allowLocalFallback = typeof value.allowLocalFallback === "boolean" ? value.allowLocalFallback : true;
	return {
		worldBrief: value.worldBrief,
		history,
		message: value.message,
		contextText: typeof value.contextText === "string" ? value.contextText : void 0,
		imageDataUrl: typeof value.imageDataUrl === "string" ? value.imageDataUrl : void 0,
		preferredProvider,
		allowLocalFallback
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
	const routed = await executeRoutedChatCompletion({
		messages,
		temperature: .6,
		maxTokens: 1400,
		stream: options.stream,
		jsonMode: true,
		vision: Boolean(imageDataUrl),
		preferred: data.preferredProvider,
		allowLocalFallback: data.allowLocalFallback,
		signal: options.signal
	});
	if (!routed.ok) return routed;
	return {
		ok: true,
		response: routed.response,
		provider: routed.provider,
		model: routed.model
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
		"X-Accel-Buffering": "no",
		"X-Chief-Provider": result.provider,
		"X-Chief-Model": result.model
	} });
}
var Route = createFileRoute("/api/chat/stream")({ server: { handlers: { POST } } });
var IndexRoute = Route$13.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$14
});
var CompanionRoute = Route$12.update({
	id: "/companion",
	path: "/companion",
	getParentRoute: () => Route$14
});
var DemoRoute = Route$11.update({
	id: "/demo",
	path: "/demo",
	getParentRoute: () => Route$14
});
var LoginRoute = Route$10.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$14
});
var MemoryRoute = Route$9.update({
	id: "/memory",
	path: "/memory",
	getParentRoute: () => Route$14
});
var MissionsRoute = Route$8.update({
	id: "/missions",
	path: "/missions",
	getParentRoute: () => Route$14
});
var OrbRoute = Route$7.update({
	id: "/orb",
	path: "/orb",
	getParentRoute: () => Route$14
});
var PilotRoute = Route$6.update({
	id: "/pilot",
	path: "/pilot",
	getParentRoute: () => Route$14
});
var SettingsRoute = Route$5.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => Route$14
});
var WorkRoute = Route$4.update({
	id: "/work",
	path: "/work",
	getParentRoute: () => Route$14
});
var WorldRoute = Route$3.update({
	id: "/world",
	path: "/world",
	getParentRoute: () => Route$14
});
var WorkIdRoute = Route$2.update({
	id: "/$id",
	path: "/$id",
	getParentRoute: () => WorkRoute
});
var ApiAuthSplatRoute = Route$1.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$14
});
var ApiChatStreamRoute = Route.update({
	id: "/api/chat/stream",
	path: "/api/chat/stream",
	getParentRoute: () => Route$14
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
	PilotRoute,
	SettingsRoute,
	WorkRoute: WorkRoute._addFileChildren(WorkRouteChildren),
	WorldRoute,
	ApiAuthSplatRoute,
	ApiChatStreamRoute
};
var routeTree = Route$14._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
export { useCompanion as $, enableBrowserDesktopMode as A, isFieldsetDisabled as B, composeEventHandlers as C, createSpeechInput as D, createPilotAction as E, getOwnerDocument as F, pushMicFrame as G, lifecycleTone as H, getOwnerWindow as I, severityTone as J, readStoredThemePreference as K, installLocalSpeechModel as L, getConnectorSignals as M, getFieldsets as N, createSsrRpc as O, getLocalSpeechAvailability as P, useCallbackRef as Q, interruptCurrentResponse as R, commitmentTone as S, createContextScope as T, mergeVoiceprints as U, isFormElement as V, persistThemePreference as W, suggestedPrompts as X, startMicAnalyser as Y, toPersistedWorld as Z, addFormResetListener as _, DialogContent as a, useProactiveStore as at, canUseDOM as b, PILOT_KIND_META as c, Primitive as d, useComposedRefs as et, Route$12 as f, WakeWordListener as g, UserButton as h, Dialog as i, useLayoutEffect2 as it, executePilotAction as j, decisionReviewIsDue as k, PresenceOrb as l, Textarea as m, Button as n, useCurrentUserState as nt, Input as o, validateResearchFeedUrl as ot, Route$2 as p, riskRequiresConfirmation as q, DESKTOP_APP_CATALOG as r, useDesktopMode as rt, LOOP as s, validateSafeHttpUrl as st, router_exports as t, useControllableState as tt, PresenceStatus as u, applyThemePreference as v, cosineSimilarity as w, captureVoiceprintSample as x, askChief as y, isElectronRuntime as z };
