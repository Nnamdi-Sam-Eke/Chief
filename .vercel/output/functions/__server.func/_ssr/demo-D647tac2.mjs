import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { T as Monitor, X as ArrowRight, Z as ArrowLeft, f as ShieldCheck } from "../_libs/lucide-react.mjs";
import { A as enableBrowserDesktopMode, O as createSsrRpc, l as PresenceOrb, n as Button, z as isElectronRuntime } from "./router-TDE2Tk4G.mjs";
import { a as setBearerToken, n as clearBearerToken, t as authClient } from "./client-CcMniV4z.mjs";
import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CstnknqA.mjs";
// node_modules/.nitro/vite/services/ssr/assets/demo-D647tac2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Ensures the dedicated guest demo account exists and its credential password
* matches DEMO_PASSWORD. Strictly scoped to DEMO_EMAIL — never touches any
* other user account.
*/
/**
* Single-hop server-side Guest Demo launcher shared by browser and Electron.
*
* Running sign-in / sign-up inside a server function avoids browser-side
* Origin/CSRF mismatches across Vercel, Cloud Run previews, localhost, and
* Electron, repairs stale demo credential rows automatically (strictly for
* DEMO_EMAIL), forwards real Better Auth cookies, AND returns the signed
* bearer token so partitioned iframes stay signed in cleanly.
*/
var startGuestDemo = createServerFn({ method: "POST" }).handler(createSsrRpc("e0a5ed88847b85ffed42bde7235d076f5ae9fe34b4ebfcd60ac2a86d87171f0f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("52c48c30ae49de29b691f3dcb4d708832da08d012e1877da98414147c675382b"));
/**
* Shared Guest Demo entry for both browser and Electron desktop shell:
* signs in via a single-hop server function (no client Origin/CSRF mismatch,
* auto-creates/repairs the dedicated demo account, forwards cookies AND bearer
* token for iframe compatibility), seeds a clean workspace, and enters Chief.
*/
function DemoPage() {
	const [status, setStatus] = import_react.useState("idle");
	const [modeChoice, setModeChoice] = import_react.useState("standard");
	const [error, setError] = import_react.useState(null);
	async function startDemo(desktopMode) {
		setModeChoice(desktopMode ? "desktop" : "standard");
		setStatus("starting");
		setError(null);
		try {
			if (desktopMode && !isElectronRuntime()) enableBrowserDesktopMode(false);
			clearBearerToken();
			const res = await startGuestDemo();
			if (!res.ok) {
				setError(res.error || "Couldn't sign in to the guest demo.");
				setStatus("error");
				return;
			}
			if (res.token) setBearerToken(res.token);
			try {
				await authClient.getSession();
			} catch {}
			window.location.replace("/");
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Couldn't start the guest demo.");
			setStatus("error");
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bg px-6 py-12",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "grain pointer-events-none absolute inset-0 opacity-60" }), /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "relative w-full max-w-md rounded-[var(--radius-xl)] bg-surface p-6 shadow-[var(--shadow-border)] sm:p-8",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, { size: "sm" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-display text-xl",
						children: "Chief"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-subtle",
						children: "The real product, no account needed"
					})] })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-8",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs tracking-[0.24em] text-muted uppercase",
							children: "Guest demo"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "mt-2 font-display text-3xl",
							children: "Try the whole thing"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 text-sm leading-relaxed text-muted",
							children: "This isn't a mockup — it's the actual app, including chat, voice, and your World, running on a dedicated demo account. Works on both browser and Electron desktop, including Desktop Mode."
						})
					]
				}),
				error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					role: "alert",
					className: "mt-6 rounded-[var(--radius-md)] bg-danger/10 p-3 text-sm text-danger",
					children: error
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-6 space-y-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						className: "w-full",
						disabled: status === "starting",
						onClick: () => void startDemo(false),
						children: [status === "starting" && modeChoice === "standard" ? "Setting up your demo…" : "Continue to demo", status !== "starting" && /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, {})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						type: "button",
						variant: "outline",
						className: "w-full",
						disabled: status === "starting",
						onClick: () => void startDemo(true),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Monitor, { className: "size-4" }), status === "starting" && modeChoice === "desktop" ? "Launching Desktop Mode…" : isElectronRuntime() ? "Continue in Desktop Mode" : "Continue in Desktop Mode (floating orb)"]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/login",
					className: "mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "size-3.5" }), "Back to sign in"]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mt-5 flex items-start gap-2 text-xs text-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "mt-0.5 size-3.5 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "Shared demo account — its workspace resets to a clean seed every time anyone clicks Continue, so nothing you do here is permanent, and it never touches a real account." })]
				})
			]
		})]
	});
}
export { DemoPage as component };
