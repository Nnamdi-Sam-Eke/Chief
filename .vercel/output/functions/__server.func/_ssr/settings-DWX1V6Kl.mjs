import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as PERMISSION_ORDER, E as cn, T as useCompanion, a as persistThemePreference, b as isElectronRuntime, g as Button, h as Input, i as applyThemePreference, l as Textarea, o as readStoredThemePreference, s as UserButton, x as createSsrRpc } from "./router-Bfx0FRCV.mjs";
import { r as getGoogleCalendarStatus, t as disconnectGoogleCalendar } from "./google-oauth-DlRN3bYx.mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/@radix-ui/react-switch+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-DWX1V6Kl.js
var settings_DWX1V6Kl_exports = /* @__PURE__ */ __exportAll({ component: () => SplitComponent });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Shape of the browser's PushSubscription.toJSON() — kept as a plain type
* here (not importing the DOM lib's PushSubscriptionJSON) so this stays
* import-safe from server code too.
*/
var savePushSubscription = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("49d3036fcb948c5e93687304643f910b3a5eb34fa06cdcb9eb8d5d249911533f"));
var removePushSubscription = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("9461a7c979375bc280e2fd022b0272059778f461c4f9eb45a0da5b64eb0bee32"));
function urlBase64ToUint8Array(base64) {
	const base64Safe = (base64 + "=".repeat((4 - base64.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/");
	const raw = atob(base64Safe);
	return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}
/**
* Registers /sw.js on mount (harmless no-op if already registered) and
* reports/manages this browser's push subscription. Use in Settings — the
* subscribe/unsubscribe actions must stay behind an explicit user action
* (a button), since browsers require a user gesture before granting the
* Notification permission prompt.
*/
function usePushSubscription() {
	const [status, setStatus] = (0, import_react.useState)("unsubscribed");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
			setStatus("unsupported");
			return;
		}
		navigator.serviceWorker.register("/sw.js").then(async (reg) => {
			const existing = await reg.pushManager.getSubscription();
			if (Notification.permission === "denied") setStatus("denied");
			else setStatus(existing ? "subscribed" : "unsubscribed");
		});
	}, []);
	return {
		status,
		busy,
		enable: (0, import_react.useCallback)(async () => {
			const vapidKey = "BG3QFaTOFNwafxJsJvZLSmBkzjDVEATANMWnLsRl-cVlk6VQY_WqKuvVhRpnhD2WCjvdmflHpOiT1gpNXAbbCB0";
			setBusy(true);
			try {
				const reg = await navigator.serviceWorker.ready;
				if (await Notification.requestPermission() !== "granted") {
					setStatus("denied");
					return;
				}
				const json = (await reg.pushManager.subscribe({
					userVisibleOnly: true,
					applicationServerKey: urlBase64ToUint8Array(vapidKey)
				})).toJSON();
				if (json.endpoint && json.keys) {
					await savePushSubscription({ data: {
						endpoint: json.endpoint,
						keys: json.keys
					} });
					setStatus("subscribed");
				}
			} finally {
				setBusy(false);
			}
		}, []),
		disable: (0, import_react.useCallback)(async () => {
			setBusy(true);
			try {
				const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
				if (sub) {
					await removePushSubscription({ data: { endpoint: sub.endpoint } });
					await sub.unsubscribe();
				}
				setStatus("unsubscribed");
			} finally {
				setBusy(false);
			}
		}, [])
	};
}
function Switch({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
		className: cn("peer inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-surface-2 shadow-[var(--shadow-border)] transition-colors duration-[var(--motion-quick)] data-[state=checked]:bg-primary", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: "pointer-events-none block size-5 translate-x-0.5 rounded-full bg-fg transition-transform duration-[var(--motion-quick)] data-[state=checked]:translate-x-[1.35rem] data-[state=checked]:bg-primary-fg" })
	});
}
var POLICY_KEYS = [
	{
		key: "memoryExtract",
		label: "Memory",
		hint: "What Chief may write into durable memory."
	},
	{
		key: "projectUpdate",
		label: "Projects",
		hint: "Updating status, tasks, next actions."
	},
	{
		key: "drafts",
		label: "Drafts",
		hint: "Preparing messages, plans, and task lists."
	},
	{
		key: "emailSend",
		label: "Email",
		hint: "Whether a proposed email becomes a draft automatically or waits for your go-ahead first. Either way, sending is always a separate manual step from the Drafts tab."
	}
];
function SettingsPage() {
	const world = useCompanion();
	const push = usePushSubscription();
	const [googleConnected, setGoogleConnected] = (0, import_react.useState)(null);
	const [googleBusy, setGoogleBusy] = (0, import_react.useState)(false);
	const [launchOnStartup, setLaunchOnStartup] = (0, import_react.useState)(false);
	const [startupReady, setStartupReady] = (0, import_react.useState)(false);
	const [backgroundPresence, setBackgroundPresence] = (0, import_react.useState)(world.ambientModeEnabled);
	const [presenceReady, setPresenceReady] = (0, import_react.useState)(false);
	const [theme, setTheme] = (0, import_react.useState)(() => readStoredThemePreference());
	(0, import_react.useEffect)(() => {
		persistThemePreference(theme);
	}, [theme]);
	(0, import_react.useEffect)(() => {
		getGoogleCalendarStatus().then((res) => setGoogleConnected(res.connected));
		const params = new URLSearchParams(window.location.search);
		const result = params.get("google");
		if (result === "connected") {
			toast("Google Calendar connected.");
			setGoogleConnected(true);
			window.history.replaceState({}, "", window.location.pathname);
		} else if (result === "error") {
			toast(`Couldn't connect Google Calendar (${params.get("reason") || "unknown error"}).`);
			window.history.replaceState({}, "", window.location.pathname);
		}
		const onFocus = () => {
			getGoogleCalendarStatus().then((res) => setGoogleConnected(res.connected));
			if (isElectronRuntime()) window.chief?.getLaunchOnStartup().then(setLaunchOnStartup);
		};
		window.addEventListener("focus", onFocus);
		return () => window.removeEventListener("focus", onFocus);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isElectronRuntime()) {
			setPresenceReady(true);
			return;
		}
		window.chief.getBackgroundPresence().then((enabled) => {
			setBackgroundPresence(enabled);
			setPresenceReady(true);
		}).catch(() => setPresenceReady(true));
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isElectronRuntime()) return;
		window.chief.getLaunchOnStartup().then((enabled) => {
			setLaunchOnStartup(enabled);
			setStartupReady(true);
		}).catch(() => setStartupReady(true));
	}, []);
	function connectGoogle() {
		const url = `${window.location.origin}/oauth/google/start`;
		if (isElectronRuntime()) window.chief?.openExternal(url);
		else window.location.href = url;
	}
	async function disconnectGoogle() {
		setGoogleBusy(true);
		try {
			await disconnectGoogleCalendar();
			setGoogleConnected(false);
			toast("Google Calendar disconnected.");
		} finally {
			setGoogleBusy(false);
		}
	}
	function exportWorld() {
		const blob = new Blob([JSON.stringify({
			profile: world.profile,
			goals: world.goals,
			projects: world.projects,
			people: world.people,
			decisions: world.decisions,
			commitments: world.commitments,
			ideas: world.ideas,
			memories: world.memories,
			policy: world.policy,
			createdAt: world.createdAt
		}, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "chief-world.json";
		a.click();
		URL.revokeObjectURL(url);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "Control"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-4xl",
					children: "Settings"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Capability is not authority. You inspect the model and set the boundaries."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Account"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Your Chief workspace follows this account across your devices."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Appearance"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Pick the surface Chief should live on."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: ["dark", "light"].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: theme === mode ? "default" : "outline",
						onClick: () => {
							setTheme(mode);
							applyThemePreference(mode);
						},
						children: mode === "dark" ? "Dark" : "Light"
					}, mode))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "You"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: world.profile.name,
							onChange: (e) => world.setProfile({ name: e.target.value })
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Role",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: world.profile.role,
							onChange: (e) => world.setProfile({ role: e.target.value })
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Current focus",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: world.profile.currentFocus ?? "",
							onChange: (e) => world.setProfile({ currentFocus: e.target.value }),
							placeholder: "What you’re actually doing right now"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Working style",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: world.profile.workingStyle,
							onChange: (e) => world.setProfile({ workingStyle: e.target.value }),
							rows: 3
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Permissions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Observe → Suggest → Prepare → Ask → Execute → Autonomous."
					}),
					POLICY_KEYS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-medium",
								children: p.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-subtle",
								children: p.hint
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-wrap gap-1.5",
								children: PERMISSION_ORDER.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: world.policy[p.key] === level ? "default" : "outline",
									onClick: () => world.setPolicy({ [p.key]: level }),
									children: level
								}, level))
							})
						]
					}, p.key))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-medium",
					children: "Voice replies"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-subtle",
					children: "Chief speaks summaries after answering."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					checked: world.voiceEnabled,
					onCheckedChange: (v) => world.setVoiceEnabled(v),
					"aria-label": "Voice replies"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Ambient OS"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Ambient, not invasive. Start quietly, stay useful, and keep power in the user’s hands."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "Background presence"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: isElectronRuntime() ? "Keep the orb available when the main window is hidden. The tray menu stays in sync." : "Desktop shell only; a browser cannot keep a floating orb above other apps."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: backgroundPresence,
							disabled: !isElectronRuntime() || !presenceReady,
							onCheckedChange: (v) => {
								window.chief?.setBackgroundPresence(v).then((saved) => {
									if (saved) setBackgroundPresence(v);
									else toast("Could not save background presence on this device.");
								}).catch(() => toast("Could not update background presence."));
							},
							"aria-label": "Background presence"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "Launch on startup"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: isElectronRuntime() ? "Starts Chief in the background when your device boots." : "Desktop shell only — this setting is available in the Electron app."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: launchOnStartup,
							disabled: !isElectronRuntime() || !startupReady,
							onCheckedChange: (v) => {
								window.chief?.setLaunchOnStartup(v).then((enabled) => {
									setLaunchOnStartup(enabled);
									toast(enabled === v ? "Startup setting updated." : "Could not update startup setting.");
								}).catch(() => toast("Could not update startup setting."));
							},
							"aria-label": "Launch on startup"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "Screen context"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: "Enable the one-shot Capture screen action in Talk. Nothing is captured until you press it."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.screenContextEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ screenContextEnabled: v }),
							"aria-label": "Screen context"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "Local file access"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: "Enable one-time selection of text files from a folder. Selected contents are only sent with your next message."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.localFileAccessEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ localFileAccessEnabled: v }),
							"aria-label": "Local file access"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-medium",
					children: "Hey Chief listening"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-subtle",
					children: "Keeps the browser microphone listening for “Hey Chief”. Only works while this app is open."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					checked: world.alwaysListening,
					onCheckedChange: (v) => world.setAlwaysListening(v),
					"aria-label": "Hey Chief listening"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-medium",
					children: "Notifications"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-subtle",
					children: [
						push.status === "unsupported" && "Not available in this browser (or the app isn't configured for it yet).",
						push.status === "denied" && "Blocked at the browser level — re-enable notifications for this site in your browser settings.",
						push.status === "unsubscribed" && "Get notified when Chief's background check finds something, even with the app closed.",
						push.status === "subscribed" && "This browser will get notified when Chief notices something."
					]
				})] }), push.status === "subscribed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					disabled: push.busy,
					onClick: () => void push.disable(),
					children: "Turn off"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					disabled: push.busy || push.status === "unsupported" || push.status === "denied",
					onClick: () => void push.enable(),
					children: "Turn on"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-medium",
					children: "Google Calendar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-subtle",
					children: [
						googleConnected === null && "Checking connection…",
						googleConnected === false && "Read-only — lets Chief see what's on your calendar. It can't create or change events.",
						googleConnected === true && "Connected. Chief can see your upcoming events."
					]
				})] }), googleConnected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					disabled: googleBusy,
					onClick: () => void disconnectGoogle(),
					children: "Disconnect"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					disabled: googleConnected === null,
					onClick: connectGoogle,
					children: "Connect"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "World data"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: exportWorld,
							children: "Export JSON"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								world.refreshInsights();
								toast("Insights rebuilt from the world model");
							},
							children: "Rebuild insights"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								if (confirm("Clear conversation but keep the world model?")) useCompanion.setState({ messages: [] });
							},
							children: "Clear chat"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								if (confirm("Reset everything, including memory?")) world.resetWorld();
							},
							children: "Reset workspace"
						})
					]
				})]
			})
		]
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs tracking-wide text-subtle uppercase",
			children: label
		}), children]
	});
}
var SplitComponent = SettingsPage;
//#endregion
export { SplitComponent as component, settings_DWX1V6Kl_exports as t };
