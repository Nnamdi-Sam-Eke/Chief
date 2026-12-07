import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, Gt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as ShieldCheck, z as ArrowRight } from "../_libs/lucide-react.mjs";
import { F as PresenceOrb, R as Button, m as createSsrRpc } from "./router-mFfHp-RW.mjs";
import { t as authClient } from "./client-DQtrM-gh.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BUFmCkmA.mjs";
import { n as DEMO_NAME, r as DEMO_PASSWORD, t as DEMO_EMAIL } from "./demo-config-D4E51Wb7.mjs";
// node_modules/.nitro/vite/services/ssr/assets/demo-BbMqB_PB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Overwrites the SIGNED-IN account's companion_world row with a fresh
* populated sample world, so every "Continue to demo" click starts from
* the same known-good, fully-featured state regardless of what a previous
* demo session left behind.
*
* Safety: this only ever touches the caller's OWN row (standard
* authMiddleware scoping — same as saveCompanionWorld), and additionally
* refuses to run at all unless the signed-in account's email is the
* dedicated demo account. Without that check, a client that was somehow
* tricked into calling this while signed in as a real user would wipe their
* real workspace — the explicit email check makes that impossible even if
* demo.tsx's own gating were bypassed.
*/
var resetDemoWorld = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("52c48c30ae49de29b691f3dcb4d708832da08d012e1877da98414147c675382b"));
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
function DemoPage() {
	const [status, setStatus] = (0, import_react.useState)("idle");
	const [error, setError] = (0, import_react.useState)(null);
	async function startDemo() {
		setStatus("starting");
		setError(null);
		try {
			if ((await authClient.signIn.email({
				email: "guest-demo@chief.internal",
				password: "chief-guest-demo-2026"
			})).error) {
				const signUpResult = await authClient.signUp.email({
					name: DEMO_NAME,
					email: DEMO_EMAIL,
					password: DEMO_PASSWORD
				});
				if (signUpResult.error) {
					setError(signUpResult.error.message || "Couldn't start the demo.");
					setStatus("error");
					return;
				}
			}
			const reset = await resetDemoWorld();
			if (!reset.ok) {
				setError(reset.error);
				setStatus("error");
				return;
			}
			window.location.replace("/");
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Couldn't start the demo.");
			setStatus("error");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bg px-6 py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grain pointer-events-none absolute inset-0 opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative w-full max-w-md rounded-[var(--radius-xl)] bg-surface p-6 shadow-[var(--shadow-border)] sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xl",
						children: "Chief"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-subtle",
						children: "The real product, no account needed"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs tracking-[0.24em] text-muted uppercase",
							children: "Guest demo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 font-display text-3xl",
							children: "Try the whole thing"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed text-muted",
							children: "This isn't a mockup — it's the actual app, including chat, voice, and your World, running on a dedicated demo account. It starts fresh and populated every time."
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mt-6 rounded-[var(--radius-md)] bg-danger/10 p-3 text-sm text-danger",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "mt-6 w-full",
					disabled: status === "starting",
					onClick: () => void startDemo(),
					children: [status === "starting" ? "Setting up your demo…" : "Continue to demo", status !== "starting" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex items-start gap-2 text-xs text-subtle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mt-0.5 size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Shared demo account — its workspace resets to a clean seed every time anyone clicks Continue, so nothing you do here is permanent, and it never touches a real account." })]
				})
			]
		})]
	});
}
export { DemoPage as component };
