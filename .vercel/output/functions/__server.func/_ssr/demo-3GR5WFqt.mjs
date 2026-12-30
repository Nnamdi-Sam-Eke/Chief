import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { X as ArrowLeft, Y as ArrowRight, f as ShieldCheck } from "../_libs/lucide-react.mjs";
import { O as createSsrRpc, l as PresenceOrb, n as Button } from "./router-DHi8ndB5.mjs";
import { n as clearBearerToken, t as authClient } from "./client-w-3YAeD6.mjs";
import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B9u-AS0D.mjs";
import { n as DEMO_NAME, r as DEMO_PASSWORD, t as DEMO_EMAIL } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/demo-3GR5WFqt.js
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
var PRE_DEMO_SIGNOUT_TIMEOUT_MS = 2e3;
function withTimeout(promise, ms) {
	return new Promise((resolve) => {
		const timer = window.setTimeout(() => resolve(null), ms);
		promise.then((value) => {
			window.clearTimeout(timer);
			resolve(value);
		}).catch(() => {
			window.clearTimeout(timer);
			resolve(null);
		});
	});
}
function isMissingAccountError(error) {
	const code = (error.code ?? "").toUpperCase();
	const message = (error.message ?? "").toLowerCase();
	return error.status === 401 || error.status === 404 || code.includes("INVALID_EMAIL_OR_PASSWORD") || code.includes("USER_NOT_FOUND") || code.includes("INVALID_CREDENTIALS") || message.includes("invalid email or password") || message.includes("user not found");
}
function isAlreadyExistsError(error) {
	const code = (error.code ?? "").toUpperCase();
	const message = (error.message ?? "").toLowerCase();
	return error.status === 422 || code.includes("USER_ALREADY_EXISTS") || code.includes("ALREADY_EXISTS") || message.includes("already exists");
}
/**
* Real signed-in Guest Demo flow shared by both web and Electron desktop shell:
* signs in as one dedicated demo account (creating it on first visit), resets
* only that demo account's world to a fresh populated seed, and enters the
* actual app (Command, Talk, World, Work, Missions, Pilot, Memory, Settings).
*/
function DemoPage() {
	const [status, setStatus] = import_react.useState("idle");
	const [error, setError] = import_react.useState(null);
	async function startDemo() {
		setStatus("starting");
		setError(null);
		try {
			clearBearerToken();
			await withTimeout(authClient.signOut(), PRE_DEMO_SIGNOUT_TIMEOUT_MS);
			clearBearerToken();
			const signInResult = await authClient.signIn.email({
				email: DEMO_EMAIL,
				password: DEMO_PASSWORD
			});
			if (signInResult.error) {
				if (!isMissingAccountError(signInResult.error)) {
					setError(signInResult.error.message || "Couldn't sign in to the guest demo.");
					setStatus("error");
					return;
				}
				const signUpResult = await authClient.signUp.email({
					name: DEMO_NAME,
					email: DEMO_EMAIL,
					password: DEMO_PASSWORD
				});
				if (signUpResult.error) {
					if (isAlreadyExistsError(signUpResult.error)) {
						const retrySignIn = await authClient.signIn.email({
							email: DEMO_EMAIL,
							password: DEMO_PASSWORD
						});
						if (retrySignIn.error) {
							setError(retrySignIn.error.message || "Couldn't sign in to the guest demo.");
							setStatus("error");
							return;
						}
					} else {
						setError(signUpResult.error.message || "Couldn't start the demo.");
						setStatus("error");
						return;
					}
				}
			}
			await withTimeout(authClient.getSession(), PRE_DEMO_SIGNOUT_TIMEOUT_MS);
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
							children: "This isn't a mockup — it's the actual app, including chat, voice, and your World, running on a dedicated demo account. Works the same on web and the desktop shell."
						})
					]
				}),
				error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					role: "alert",
					className: "mt-6 rounded-[var(--radius-md)] bg-danger/10 p-3 text-sm text-danger",
					children: error
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					className: "mt-6 w-full",
					disabled: status === "starting",
					onClick: () => void startDemo(),
					children: [status === "starting" ? "Setting up your demo…" : "Continue to demo", status !== "starting" && /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, {})]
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
