import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as PERMISSION_ORDER, r as MODEL_PROVIDERS } from "./types-DOZnX5bG.mjs";
import { $ as useCompanion, K as readStoredThemePreference, L as installLocalSpeechModel, M as getConnectorSignals, O as createSsrRpc, P as getLocalSpeechAvailability, U as mergeVoiceprints, W as persistThemePreference, Z as toPersistedWorld, at as useProactiveStore, h as UserButton, m as Textarea, n as Button, o as Input, ot as validateResearchFeedUrl, r as DESKTOP_APP_CATALOG, rt as useDesktopMode, v as applyThemePreference, w as cosineSimilarity, x as captureVoiceprintSample, z as isElectronRuntime } from "./router-TDE2Tk4G.mjs";
import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CstnknqA.mjs";
import { i as getModelRouterStatus, r as getGoogleCalendarStatus, t as disconnectGoogleCalendar } from "./google-oauth-DgovqNUb.mjs";
import { t as Switch } from "./switch-BMk7W78G.mjs";
import { C as Play, I as ExternalLink, N as FolderOpen, O as Mic, P as Fingerprint, S as Plus, b as RefreshCw, f as ShieldCheck, g as Search, s as Trash2, w as Pause, y as Rss, z as Cpu } from "../_libs/lucide-react.mjs";
import { s as uid } from "./demo-config-COBZjCE-.mjs";
import { t as Badge } from "./badge-DAaCwdBL.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Progress } from "./progress-D5erUPNa.mjs";
// node_modules/.nitro/vite/services/ssr/assets/settings-BRuwxu0S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("49d3036fcb948c5e93687304643f910b3a5eb34fa06cdcb9eb8d5d249911533f"));
var removePushSubscription = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("9461a7c979375bc280e2fd022b0272059778f461c4f9eb45a0da5b64eb0bee32"));
/**
* Registers /sw.js on mount (harmless no-op if already registered) and
* reports/manages this browser's push subscription. Use in Settings — the
* subscribe/unsubscribe actions must stay behind an explicit user action
* (a button), since browsers require a user gesture before granting the
* Notification permission prompt.
*/
function usePushSubscription() {
	const [status, setStatus] = import_react.useState("unsubscribed");
	const [busy, setBusy] = import_react.useState(false);
	import_react.useEffect(() => {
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
		enable: import_react.useCallback(async () => {
			setStatus("unsupported");
		}, []),
		disable: import_react.useCallback(async () => {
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
function formatDate(value) {
	if (!value) return "Not checked yet";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "Recently";
	return new Intl.DateTimeFormat(void 0, {
		dateStyle: "medium",
		timeStyle: "short"
	}).format(date);
}
function ResearchWatchlist() {
	const watches = useCompanion((state) => state.researchWatches);
	const setResearchWatches = useCompanion((state) => state.setResearchWatches);
	const [name, setName] = import_react.useState("");
	const [topic, setTopic] = import_react.useState("");
	const [feedUrl, setFeedUrl] = import_react.useState("");
	const [error, setError] = import_react.useState(null);
	function addWatch(event) {
		event.preventDefault();
		setError(null);
		const cleanTopic = topic.trim().slice(0, 180);
		let cleanFeedUrl;
		if (feedUrl.trim()) try {
			cleanFeedUrl = validateResearchFeedUrl(feedUrl);
		} catch (validationError) {
			setError(validationError instanceof Error ? validationError.message : "Enter a public HTTPS RSS or Atom feed.");
			return;
		}
		if (!cleanTopic && !cleanFeedUrl) {
			setError("Add a topic, an RSS feed URL, or both.");
			return;
		}
		if (watches.length >= 8) {
			setError(`Chief can monitor up to 8 watches.`);
			return;
		}
		const watchName = name.trim().slice(0, 80) || cleanTopic || (cleanFeedUrl ? new URL(cleanFeedUrl).hostname : "Research watch");
		setResearchWatches([{
			id: uid("watch"),
			name: watchName,
			...cleanTopic ? { topic: cleanTopic } : {},
			...cleanFeedUrl ? { feedUrl: cleanFeedUrl } : {},
			enabled: true,
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			items: []
		}, ...watches]);
		setName("");
		setTopic("");
		setFeedUrl("");
	}
	function updateWatch(id, update) {
		setResearchWatches(watches.map((watch) => watch.id === id ? update(watch) : watch));
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-5 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs tracking-[0.2em] text-subtle uppercase",
					children: "Ambient intelligence"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "mt-1 font-display text-2xl",
					children: "Scheduled research"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm leading-relaxed text-muted",
					children: "On weekdays (UTC), Chief checks saved topics through Google News RSS and polls any public HTTPS RSS/Atom feeds you add. Results stay in your private workspace; push alerts go only to browsers you have opted in."
				})
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "space-y-3 rounded-[var(--radius-lg)] bg-surface-2 p-4",
				onSubmit: addWatch,
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						value: name,
						onChange: (event) => setName(event.target.value),
						maxLength: 80,
						placeholder: "Watch name (optional)",
						"aria-label": "Research watch name"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						value: topic,
						onChange: (event) => setTopic(event.target.value),
						maxLength: 180,
						placeholder: "Topic to research",
						"aria-label": "Research topic"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						value: feedUrl,
						onChange: (event) => setFeedUrl(event.target.value),
						type: "url",
						placeholder: "https://example.com/feed.xml (optional)",
						"aria-label": "RSS or Atom feed URL"
					}),
					error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-danger",
						role: "alert",
						children: error
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-subtle",
							children: [
								watches.length,
								"/",
								8,
								" watches · weekdays"
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							type: "submit",
							size: "sm",
							disabled: watches.length >= 8,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, {}), "Add watch"]
						})]
					})
				]
			}),
			watches.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-muted",
				children: "No research watches yet. Add a topic or feed to get started."
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "space-y-3",
				children: watches.map((watch) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "rounded-[var(--radius-lg)] bg-surface-2 p-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
											className: "font-medium text-fg",
											children: watch.name
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "mt-1 text-xs text-subtle",
											children: [
												watch.topic && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "size-3" }), watch.topic]
												}),
												watch.topic && watch.feedUrl && " · ",
												watch.feedUrl && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(Rss, { className: "size-3" }), new URL(watch.feedUrl).hostname]
												})
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "mt-1 text-xs text-subtle",
											children: [
												watch.enabled ? "Active" : "Paused",
												" · Last checked ",
												formatDate(watch.lastCheckedAt)
											]
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									type: "button",
									size: "icon-sm",
									variant: "ghost",
									"aria-label": watch.enabled ? `Pause ${watch.name}` : `Resume ${watch.name}`,
									onClick: () => updateWatch(watch.id, (item) => ({
										...item,
										enabled: !item.enabled
									})),
									children: watch.enabled ? /* @__PURE__ */ import_jsx_runtime.jsx(Pause, {}) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, {})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									type: "button",
									size: "icon-sm",
									variant: "ghost",
									"aria-label": `Remove ${watch.name}`,
									onClick: () => setResearchWatches(watches.filter((item) => item.id !== watch.id)),
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, {})
								})
							]
						}),
						watch.lastError && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "mt-3 text-xs text-danger",
							role: "status",
							children: ["Last check had an issue: ", watch.lastError]
						}),
						watch.items.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "mt-4 divide-y divide-border",
							children: watch.items.slice(0, 5).map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
								className: "py-3 first:pt-0 last:pb-0",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("a", {
										href: item.url,
										target: "_blank",
										rel: "noreferrer",
										className: "inline-flex items-start gap-2 text-sm font-medium text-fg hover:underline",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: item.title }), /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "mt-0.5 size-3 shrink-0" })]
									}),
									item.summary && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-1 text-xs leading-relaxed text-muted",
										children: item.summary
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "mt-1 text-[0.68rem] text-subtle",
										children: [
											item.source,
											" · ",
											formatDate(item.publishedAt ?? item.discoveredAt)
										]
									})
								]
							}, item.id))
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-3 text-xs text-muted",
							children: watch.lastCheckedAt ? "No items were found on the last check." : "First check runs on the next weekday schedule."
						})
					]
				}, watch.id))
			})
		]
	});
}
var PROVIDER_LABELS = {
	auto: "Auto (Best available)",
	groq: "Groq Cloud",
	openrouter: "OpenRouter",
	nvidia: "NVIDIA Nemotron",
	openai: "OpenAI",
	ollama: "Ollama (Local)"
};
function ModelRouterPanel() {
	const routing = useCompanion((s) => s.modelRouting);
	const setModelRouting = useCompanion((s) => s.setModelRouting);
	const [statuses, setStatuses] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(true);
	async function refresh() {
		setLoading(true);
		try {
			const res = await getModelRouterStatus();
			setStatuses(res.providers);
		} catch {
			setStatuses([]);
		} finally {
			setLoading(false);
		}
	}
	import_react.useEffect(() => {
		refresh();
	}, []);
	const configuredCount = statuses.filter((p) => p.configured).length;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Cpu, { className: "size-4 text-sky-300" }), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "Model routing & offline fallback"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-muted",
					children: "Switch between cloud models (Groq, OpenRouter, NVIDIA Nemotron, OpenAI) and local offline Ollama fallback. Keys stay strictly server-side."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
						tone: configuredCount > 0 ? "ok" : "warn",
						children: loading ? "Checking…" : `${configuredCount}/${statuses.length || 5} ready`
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						size: "icon-sm",
						variant: "ghost",
						onClick: () => void refresh(),
						"aria-label": "Refresh provider status",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: loading ? "size-3.5 animate-spin" : "size-3.5" })
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-xs tracking-[0.14em] text-subtle uppercase",
					children: "Preferred route"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-1.5",
					children: MODEL_PROVIDERS.map((id) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						size: "sm",
						variant: routing.provider === id ? "default" : "outline",
						onClick: () => setModelRouting({ provider: id }),
						children: PROVIDER_LABELS[id]
					}, id))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-4 border-t border-border pt-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-sm font-medium",
					children: "Allow local Ollama fallback"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-subtle",
					children: "If cloud APIs are offline or unconfigured, fall back to a server-configured Ollama model (e.g. Qwen or Gemma)."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
					checked: routing.allowLocalFallback,
					onCheckedChange: (allowLocalFallback) => setModelRouting({ allowLocalFallback }),
					"aria-label": "Allow local Ollama fallback"
				})]
			}),
			statuses.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid gap-2 border-t border-border pt-4 sm:grid-cols-2",
				children: statuses.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2 rounded-[var(--radius-md)] bg-surface-2 px-3 py-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "truncate text-xs font-medium text-fg",
							children: p.label
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "truncate font-mono text-[0.65rem] text-subtle",
							children: p.defaultModel
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
						tone: p.configured ? "ok" : "default",
						children: p.configured ? "Ready" : p.envVar
					})]
				}, p.id))
			})
		]
	});
}
function SpeakerLockPanel() {
	const speakerLock = useCompanion((s) => s.speakerLock);
	const fullDuplexEnabled = useCompanion((s) => s.fullDuplexEnabled);
	const setSpeakerLock = useCompanion((s) => s.setSpeakerLock);
	const setFullDuplexEnabled = useCompanion((s) => s.setFullDuplexEnabled);
	const [busy, setBusy] = import_react.useState(null);
	const [progress, setProgress] = import_react.useState(0);
	const [level, setLevel] = import_react.useState(0);
	const [lastMatch, setLastMatch] = import_react.useState(null);
	const hasPrint = speakerLock.vector.length === 16;
	async function enrollSample() {
		setBusy("enroll");
		setProgress(0);
		setLastMatch(null);
		try {
			toast("Speak clearly for 2 seconds: \"Hey Chief, confirm my voiceprint.\"");
			const sample = await captureVoiceprintSample(2200, (pct, lvl) => {
				setProgress(pct);
				setLevel(lvl);
			});
			const merged = mergeVoiceprints(speakerLock.vector, sample.vector, speakerLock.enrolledSamples);
			setSpeakerLock({
				vector: merged,
				enrolledSamples: speakerLock.enrolledSamples + 1,
				enrolledAt: (/* @__PURE__ */ new Date()).toISOString(),
				enabled: true
			});
			toast.success(`Voiceprint sample ${speakerLock.enrolledSamples + 1} saved locally. Add 2–3 samples for tighter matching.`);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not capture voiceprint sample.");
		} finally {
			setBusy(null);
			setProgress(0);
			setLevel(0);
		}
	}
	async function verifySample() {
		if (!hasPrint) return;
		setBusy("verify");
		setProgress(0);
		try {
			const sample = await captureVoiceprintSample(1800, (pct, lvl) => {
				setProgress(pct);
				setLevel(lvl);
			});
			const score = cosineSimilarity(speakerLock.vector, sample.vector);
			const matched = score >= speakerLock.threshold;
			setLastMatch({
				score,
				matched
			});
			toast(matched ? `Voice matched (${Math.round(score * 100)}%).` : `Voice rejected (${Math.round(score * 100)}%).`);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Voice verification failed.");
		} finally {
			setBusy(null);
			setProgress(0);
			setLevel(0);
		}
	}
	function clearVoiceprint() {
		setSpeakerLock({
			enabled: false,
			vector: [],
			enrolledSamples: 0,
			enrolledAt: void 0
		});
		setLastMatch(null);
		toast("Voiceprint removed from this device.");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Fingerprint, { className: "size-4 text-sky-300" }), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "Voiceprint lock & full-duplex"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-muted",
					children: "On-device acoustic speaker lock keeps wake-word commands restricted to your voice. Raw audio never leaves this browser."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
					tone: speakerLock.enabled && hasPrint ? "ok" : "default",
					children: speakerLock.enabled && hasPrint ? `Locked · ${speakerLock.enrolledSamples} sample${speakerLock.enrolledSamples === 1 ? "" : "s"}` : hasPrint ? "Enrolled (off)" : "Not enrolled"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-4 border-t border-border pt-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-sm font-medium",
					children: "Require speaker match"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-subtle",
					children: "Ignores wake-word requests below your similarity threshold."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
					checked: speakerLock.enabled,
					disabled: !hasPrint,
					onCheckedChange: (enabled) => setSpeakerLock({ enabled }),
					"aria-label": "Require speaker match"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-4 border-t border-border pt-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-sm font-medium",
					children: "Full-duplex barge-in"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-subtle",
					children: "Interrupt Chief mid-sentence just by speaking over the reply while listening is active."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
					checked: fullDuplexEnabled,
					onCheckedChange: setFullDuplexEnabled,
					"aria-label": "Full-duplex barge-in"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2 border-t border-border pt-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between text-xs text-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Match sensitivity threshold" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "tabular-nums text-fg",
						children: [Math.round(speakerLock.threshold * 100), "%"]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "range",
					min: 65,
					max: 94,
					step: 1,
					value: Math.round(speakerLock.threshold * 100),
					onChange: (e) => setSpeakerLock({ threshold: Number(e.target.value) / 100 }),
					className: "w-full accent-sky-400",
					"aria-label": "Speaker lock threshold"
				})]
			}),
			hasPrint && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between text-[0.68rem] tracking-[0.14em] text-subtle uppercase",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "16-band local voice signature" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "flex items-center gap-1 text-ok",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "size-3" }), " Device-local"]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex h-12 items-end gap-1",
					"aria-hidden": "true",
					children: speakerLock.vector.map((v, i) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex-1 rounded-t bg-sky-400/70 transition-all",
						style: { height: `${Math.max(10, Math.round(v * 260))}%` }
					}, i))
				})]
			}),
			busy && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between text-xs text-muted",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: busy === "enroll" ? "Sampling voiceprint…" : "Testing voice match…" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "tabular-nums",
							children: [progress, "%"]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Progress, { value: progress }),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-1.5 overflow-hidden rounded-full bg-bg",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-full bg-sky-400 transition-all duration-75",
							style: { width: `${Math.round(level * 100)}%` }
						})
					})
				]
			}),
			lastMatch && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: `rounded-[var(--radius-md)] px-3 py-2 text-xs ${lastMatch.matched ? "bg-ok/15 text-ok" : "bg-danger/15 text-danger"}`,
				children: [
					"Live test result: ",
					Math.round(lastMatch.score * 100),
					"% similarity —",
					" ",
					lastMatch.matched ? "matches enrolled speaker" : "below threshold"
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					onClick: () => void enrollSample(),
					disabled: busy !== null,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mic, { className: "size-4" }), hasPrint ? "Add voice sample" : "Enroll voiceprint"]
				}), hasPrint && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => void verifySample(),
					disabled: busy !== null,
					children: "Test match"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "ghost",
					onClick: clearVoiceprint,
					disabled: busy !== null,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "size-4" }), "Clear"]
				})] })]
			})
		]
	});
}
/**
* Electron-only control panel for Desktop Hands: allowlisted OS apps,
* single user-granted sandbox workspace folder, and Push-to-Talk voice info.
*/
function DesktopHandsPanel() {
	const [allowedApps, setAllowedApps] = import_react.useState([]);
	const [folder, setFolder] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(true);
	const [busyApp, setBusyApp] = import_react.useState(null);
	import_react.useEffect(() => {
		if (!isElectronRuntime() || !window.chief) return;
		Promise.all([window.chief.getAllowedApps(), window.chief.getWorkspaceFolder()]).then(([apps, activeFolder]) => {
			setAllowedApps(apps);
			setFolder(activeFolder);
		}).catch(() => {
			toast("Could not load Desktop Hands settings.");
		}).finally(() => setLoading(false));
	}, []);
	if (!isElectronRuntime()) return null;
	async function toggleApp(appId, enabled) {
		if (!window.chief) return;
		const next = enabled ? Array.from(/* @__PURE__ */ new Set([...allowedApps, appId])) : allowedApps.filter((id) => id !== appId);
		try {
			const saved = await window.chief.setAllowedApps(next);
			setAllowedApps(saved);
		} catch {
			toast("Could not update allowed apps.");
		}
	}
	async function testLaunch(appId) {
		if (!window.chief) return;
		setBusyApp(appId);
		try {
			const res = await window.chief.launchApp(appId);
			toast(res.ok ? res.message || `Opened ${appId}.` : res.error || "Could not open app.");
		} finally {
			setBusyApp(null);
		}
	}
	async function pickFolder() {
		if (!window.chief) return;
		const res = await window.chief.pickWorkspaceFolder();
		if (res.ok) {
			setFolder(res.folder ?? null);
			toast(res.folder ? "Workspace folder granted." : "Folder selection canceled.");
		} else toast(res.error || "Could not select workspace folder.");
	}
	async function clearFolder() {
		if (!window.chief) return;
		await window.chief.clearWorkspaceFolder();
		setFolder(null);
		toast("Workspace folder access revoked.");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
				className: "font-display text-2xl",
				children: "Desktop hands"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-1 text-sm text-muted",
				children: "Choose which apps Chief may launch and the single folder it may read or write from Talk and Pilot."
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-3 rounded-[var(--radius-md)] bg-surface-2 p-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mic, { className: "size-4 text-sky-300" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Push-to-Talk voice" })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-subtle",
						children: [
							"Press ",
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-mono text-fg",
								children: "Ctrl+Shift+Space"
							}),
							" anywhere (or pick Push-to-Talk from the orb menu) to speak directly to Chief with instant barge-in. Continuous offline wake-word listening requires a native desktop wake-word binary and stays off inside Electron."
						]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => window.chief?.triggerVoicePtt?.(),
					children: "Start talking"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "space-y-2",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-sm font-medium",
						children: "Approved workspace folder"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-subtle",
						children: folder ? folder : "No folder granted yet. Chief cannot read or write local files until you pick one."
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							onClick: () => void pickFolder(),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(FolderOpen, { className: "mr-1.5 size-3.5" }), folder ? "Change folder" : "Grant folder"]
						}), folder && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							onClick: () => void clearFolder(),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "mr-1.5 size-3.5" }), "Revoke"]
						})]
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2 border-t border-border pt-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-sm font-medium",
						children: "Allowlisted desktop apps"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-subtle",
						children: "Only toggled apps can be launched by Chief’s Pilot confirmation cards."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: DESKTOP_APP_CATALOG.map((app) => {
							const enabled = allowedApps.includes(app.id);
							return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border px-3 py-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex min-w-0 items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
										checked: enabled,
										disabled: loading,
										onCheckedChange: (checked) => void toggleApp(app.id, checked),
										"aria-label": `Allow Chief to launch ${app.label}`
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "truncate text-sm",
										children: app.label
									})]
								}), enabled && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									className: "h-7 px-2 text-xs text-muted hover:text-fg",
									disabled: busyApp === app.id,
									onClick: () => void testLaunch(app.id),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: "mr-1 size-3" }), "Test"]
								})]
							}, app.id);
						})
					})
				]
			})
		]
	});
}
var STATUS_LABEL = {
	connected: "Connected",
	unconfigured: "Not set up",
	error: "Check needed"
};
/**
* Shows live server-side connector health (Google Calendar, GitHub, Slack,
* Gmail) without exposing API key inputs in the browser UI.
*/
function ConnectorsPanel() {
	const connectors = useProactiveStore((s) => s.connectors);
	const lastCheckedAt = useProactiveStore((s) => s.lastCheckedAt);
	const loading = useProactiveStore((s) => s.loading);
	const nudges = useProactiveStore((s) => s.nudges);
	const dismissedIds = useProactiveStore((s) => s.dismissedIds);
	const activeCount = nudges.filter((n) => !dismissedIds.includes(n.id)).length;
	async function refresh() {
		useProactiveStore.getState().setLoading(true);
		try {
			const res = await getConnectorSignals();
			useProactiveStore.getState().setSignals(res.connectors, res.nudges);
			toast("Connectors checked.");
		} catch (error) {
			const message = error instanceof Error ? error.message : "Could not refresh connectors.";
			useProactiveStore.getState().setError(message);
			toast(message);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl",
					children: "Proactive connectors"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-muted",
					children: "Read-only signals that pulse the floating orb and appear in the top bar before meetings, CI failures, or unread pile-ups."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					disabled: loading,
					onClick: () => void refresh(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `mr-1.5 size-3.5 ${loading ? "animate-spin" : ""}` }), "Refresh"]
				})]
			}),
			connectors.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-subtle",
				children: loading ? "Checking configured connectors…" : "Tap Refresh to check connector status."
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
				className: "space-y-2",
				children: connectors.map((c) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
					className: "flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-md)] border border-border px-3 py-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-medium",
								children: c.label
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs text-subtle",
								children: c.summary
							}),
							c.envVar && c.status === "unconfigured" && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-1 font-mono text-[0.68rem] text-muted",
								children: ["Server env: ", c.envVar]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: `shrink-0 text-xs font-medium ${c.status === "connected" ? "text-ok" : c.status === "error" ? "text-danger" : "text-subtle"}`,
						children: STATUS_LABEL[c.status] ?? c.status
					})]
				}, c.id))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2 text-xs text-subtle",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: activeCount > 0 ? `${activeCount} active check-in${activeCount === 1 ? "" : "s"}` : "No active check-ins" }), lastCheckedAt && /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Last checked ", new Date(lastCheckedAt).toLocaleTimeString()] })]
			})
		]
	});
}
var WORLD_EXPORT_FORMAT = "chief-world";
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
var SNAPSHOT_ARRAY_KEYS = [
	"goals",
	"projects",
	"decisions",
	"commitments",
	"ideas",
	"memories",
	"insights",
	"drafts"
];
function isMutationSnapshot(value) {
	if (!isRecord(value)) return false;
	return Object.entries(value).every(([key, item]) => {
		if (key === "profile") return isRecord(item);
		if (!SNAPSHOT_ARRAY_KEYS.includes(key)) return false;
		return Array.isArray(item) && item.every(isRecord);
	});
}
function isActivityEntry(value) {
	return isRecord(value) && typeof value.id === "string" && typeof value.created === "string" && typeof value.summary === "string" && (value.undoneAt === void 0 || typeof value.undoneAt === "string") && isMutationSnapshot(value.before) && isMutationSnapshot(value.after);
}
function encodeWorldExport(world, exportedAt = (/* @__PURE__ */ new Date()).toISOString()) {
	return JSON.stringify({
		format: WORLD_EXPORT_FORMAT,
		version: 1,
		exportedAt,
		world
	}, null, 2);
}
function decodeWorldExport(text) {
	let parsed;
	try {
		parsed = JSON.parse(text);
	} catch {
		throw new Error("This file is not valid JSON.");
	}
	if (!isRecord(parsed)) throw new Error("This file does not contain a Chief workspace.");
	let candidate = parsed;
	if ("format" in parsed || "version" in parsed || "world" in parsed) {
		if (parsed.format !== "chief-world") throw new Error("This file is not a Chief workspace export.");
		if (parsed.version !== 1) throw new Error(`Unsupported Chief export version: ${String(parsed.version)}.`);
		candidate = parsed.world;
	}
	if (!isRecord(candidate)) throw new Error("The exported workspace data is missing.");
	if (!isRecord(candidate.profile)) throw new Error("The export is missing profile data.");
	for (const key of [
		"goals",
		"projects",
		"people",
		"decisions",
		"commitments",
		"ideas",
		"memories"
	]) if (!Array.isArray(candidate[key])) throw new Error(`The export has invalid or missing "${key}" data.`);
	if (candidate.activityLog !== void 0 && (!Array.isArray(candidate.activityLog) || !candidate.activityLog.every(isActivityEntry))) throw new Error("The export has invalid \"activityLog\" data.");
	return candidate;
}
var POLICY_KEYS = [
	{
		key: "memoryExtract",
		label: "Memory",
		hint: "What Chief may write into durable memory."
	},
	{
		key: "decisions",
		label: "Decisions",
		hint: "Recording or changing decisions and their rationale."
	},
	{
		key: "commitments",
		label: "Commitments",
		hint: "Adding, completing, or dropping commitments."
	},
	{
		key: "ideas",
		label: "Ideas",
		hint: "Capturing ideas and changing their status."
	},
	{
		key: "projectUpdate",
		label: "Projects",
		hint: "Updating status, tasks, next actions."
	},
	{
		key: "goalUpdate",
		label: "Goals",
		hint: "Creating goals or changing progress and priority."
	},
	{
		key: "profileUpdate",
		label: "Profile",
		hint: "Changing your focus, working style, response preference, or principles."
	},
	{
		key: "drafts",
		label: "Drafts",
		hint: "Preparing messages, plans, and task lists."
	},
	{
		key: "emailSend",
		label: "Email drafts",
		hint: "Whether proposed emails can be prepared as drafts. Sending always requires a separate click in Memory → Drafts."
	}
];
var LOCAL_SPEECH_STATUS_TEXT = {
	checking: "Checking whether this browser supports on-device English speech.",
	available: "The on-device English speech model is ready.",
	downloadable: "Prepare the model once; the browser may download its English language pack.",
	downloading: "The browser is downloading the English speech model.",
	unavailable: "On-device English speech is unavailable here. Wake-word listening stays off; remote speech recognition is never used.",
	unsupported: "This browser does not support on-device speech recognition.",
	error: "Could not check or prepare the on-device speech model."
};
function SettingsPage() {
	const world = useCompanion();
	const desktopModeEnabled = useDesktopMode((s) => s.enabled);
	const setDesktopModeEnabled = useDesktopMode((s) => s.setEnabled);
	const setDesktopOrbOnly = useDesktopMode((s) => s.setOrbOnly);
	const push = usePushSubscription();
	const [googleConnected, setGoogleConnected] = import_react.useState(null);
	const [googleBusy, setGoogleBusy] = import_react.useState(false);
	const [launchOnStartup, setLaunchOnStartup] = import_react.useState(false);
	const [startupReady, setStartupReady] = import_react.useState(false);
	const [devicePrivacyReady, setDevicePrivacyReady] = import_react.useState(false);
	const [backgroundPresence, setBackgroundPresence] = import_react.useState(world.ambientModeEnabled);
	const [presenceReady, setPresenceReady] = import_react.useState(false);
	const [theme, setTheme] = import_react.useState(() => readStoredThemePreference());
	const [localSpeechStatus, setLocalSpeechStatus] = import_react.useState("checking");
	const [localSpeechBusy, setLocalSpeechBusy] = import_react.useState(false);
	const importFileRef = import_react.useRef(null);
	import_react.useEffect(() => {
		persistThemePreference(theme);
	}, [theme]);
	import_react.useEffect(() => {
		let active = true;
		getLocalSpeechAvailability().then((status) => {
			if (active) setLocalSpeechStatus(status);
		}).catch((error) => {
			console.error("[settings] Could not check on-device speech availability:", error);
			if (active) setLocalSpeechStatus("error");
		});
		return () => {
			active = false;
		};
	}, []);
	import_react.useEffect(() => {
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
	import_react.useEffect(() => {
		if (!isElectronRuntime()) {
			setDevicePrivacyReady(true);
			setPresenceReady(true);
			return;
		}
		window.chief.getBackgroundPresence().then((enabled) => {
			setBackgroundPresence(enabled);
			setPresenceReady(true);
		}).catch(() => setPresenceReady(true));
	}, []);
	import_react.useEffect(() => {
		if (!isElectronRuntime()) {
			setDevicePrivacyReady(true);
			return;
		}
		const bridge = window.chief;
		if (!bridge) {
			setDevicePrivacyReady(true);
			return;
		}
		Promise.all([bridge.getScreenCaptureEnabled(), bridge.getWindowAwarenessEnabled()]).then(([screenContextEnabled, activeWindowAwarenessEnabled]) => {
			useCompanion.getState().setAmbientSettings({
				screenContextEnabled,
				activeWindowAwarenessEnabled
			});
		}).catch((error) => {
			console.error("[settings] Could not load desktop privacy settings:", error);
			toast("Could not load desktop privacy settings.");
		}).finally(() => setDevicePrivacyReady(true));
	}, []);
	import_react.useEffect(() => {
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
	async function prepareLocalSpeechModel() {
		const installation = installLocalSpeechModel();
		setLocalSpeechBusy(true);
		try {
			if (await installation) {
				setLocalSpeechStatus("available");
				toast("On-device English speech is ready.");
			} else {
				setLocalSpeechStatus("unavailable");
				toast("This browser could not install on-device English speech.");
			}
		} catch (error) {
			console.error("[settings] Could not install on-device speech:", error);
			setLocalSpeechStatus("error");
			toast("Could not prepare the on-device speech model.");
		} finally {
			setLocalSpeechBusy(false);
		}
	}
	async function setScreenContextEnabled(enabled) {
		if (isElectronRuntime()) try {
			if (!await window.chief?.setScreenCaptureEnabled(enabled)) {
				toast("Could not update screen capture permission.");
				return;
			}
		} catch (error) {
			console.error("[settings] Could not update screen capture permission:", error);
			toast("Could not update screen capture permission.");
			return;
		}
		world.setAmbientSettings({ screenContextEnabled: enabled });
	}
	async function setWindowAwarenessEnabled(enabled) {
		if (!isElectronRuntime()) return;
		try {
			if (!await window.chief?.setWindowAwarenessEnabled(enabled)) {
				toast("Could not update window awareness permission.");
				return;
			}
		} catch (error) {
			console.error("[settings] Could not update window awareness permission:", error);
			toast("Could not update window awareness permission.");
			return;
		}
		world.setAmbientSettings({ activeWindowAwarenessEnabled: enabled });
	}
	function exportWorld() {
		const blob = new Blob([encodeWorldExport(toPersistedWorld(useCompanion.getState()))], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "chief-world.json";
		a.click();
		window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
	}
	async function importWorldFile(file) {
		if (!file) return;
		try {
			const imported = decodeWorldExport(await file.text());
			if (!confirm("Replace this workspace with the imported data? Export the current workspace first if you may need it.")) return;
			world.importWorld(imported);
			toast("Workspace imported.");
		} catch (error) {
			toast(error instanceof Error ? error.message : "Couldn't import this workspace.");
		} finally {
			if (importFileRef.current) importFileRef.current.value = "";
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mx-auto max-w-2xl space-y-10",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", { children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "Control"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "mt-2 font-display text-4xl",
					children: "Settings"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 text-sm text-muted",
					children: "Capability is not authority. You inspect the model and set the boundaries."
				})
			] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl",
					children: "Account"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-muted",
					children: "Your Chief workspace follows this account across your devices."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(UserButton, {})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl",
					children: "Appearance"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-muted",
					children: "Pick the surface Chief should live on."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-2",
					children: ["dark", "light"].map((mode) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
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
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "You"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Field, {
						label: "Name",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							value: world.profile.name,
							onChange: (e) => world.setProfile({ name: e.target.value })
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Field, {
						label: "Role",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							value: world.profile.role,
							onChange: (e) => world.setProfile({ role: e.target.value })
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Field, {
						label: "Current focus",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							value: world.profile.currentFocus ?? "",
							onChange: (e) => world.setProfile({ currentFocus: e.target.value }),
							placeholder: "What you’re actually doing right now"
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Field, {
						label: "Working style",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
							value: world.profile.workingStyle,
							onChange: (e) => world.setProfile({ workingStyle: e.target.value }),
							rows: 3
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-medium",
								children: "Response detail"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-subtle",
								children: "Choose how much context Chief uses in written replies. Spoken summaries stay brief."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex flex-wrap gap-2",
								role: "group",
								"aria-label": "Response detail",
								children: [
									["concise", "Concise"],
									["balanced", "Balanced"],
									["detailed", "Detailed"]
								].map(([style, label]) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									size: "sm",
									variant: world.profile.responseStyle === style ? "default" : "outline",
									"aria-pressed": world.profile.responseStyle === style,
									onClick: () => world.setProfile({ responseStyle: style }),
									children: label
								}, style))
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "Permissions"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "Observe → Suggest → Prepare → Ask → Execute → Autonomous."
					}),
					POLICY_KEYS.map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-medium",
								children: p.label
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-1 text-xs text-subtle",
								children: p.hint
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-3 flex flex-wrap gap-1.5",
								children: PERMISSION_ORDER.map((level) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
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
			/* @__PURE__ */ import_jsx_runtime.jsx(ModelRouterPanel, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-sm font-medium",
					children: "Voice replies"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-xs text-subtle",
					children: "Chief speaks summaries after answering."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
					checked: world.voiceEnabled,
					onCheckedChange: (v) => world.setVoiceEnabled(v),
					"aria-label": "Voice replies"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-2xl",
						children: "Ambient OS"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-sm text-muted",
						children: "Ambient, not invasive. Start quietly, stay useful, and keep power in the user’s hands."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "In-app reminders"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: "Show occasional reminders for due commitments and active blockers while Chief is open. These stay in the app; they do not send push notifications."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: world.ambientNudgesEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ ambientNudgesEnabled: v }),
							"aria-label": "In-app reminders"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Tab idle prompts"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: "After 20 minutes without tab activity, offer a gentle check-in. Uses activity timestamps only; it never reads typed text, page content, or your screen."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: world.tabIdlePromptsEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ tabIdlePromptsEnabled: v }),
							"aria-label": "Tab idle prompts"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Background presence"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: isElectronRuntime() ? "Keep the orb available when the main window is hidden. The tray menu stays in sync." : "Desktop shell only; a browser cannot keep a floating orb above other apps."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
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
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Launch on startup"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: isElectronRuntime() ? "Starts Chief in the background when your device boots." : "Desktop shell only — this setting is available in the Electron app."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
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
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] bg-surface-2 p-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Desktop mode & window controls"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-0.5 text-xs text-subtle",
							children: isElectronRuntime() ? "Shortcut: Ctrl+Shift+C (Cmd+Shift+C on macOS). Close to orb frees the main window; Quit Chief stops everything until your next sign-in or restart." : "Available in your browser too — show the draggable floating orb overlay, switch to ambient orb view (Ctrl+Shift+C), or open the guest demo."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								onClick: () => {
									if (isElectronRuntime() && window.chief?.openDemo) window.chief.openDemo();
									else window.location.href = "/demo";
								},
								children: "Open Guest Demo"
							}), isElectronRuntime() ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								onClick: () => window.chief?.closeToOrb(),
								children: "Close to orb"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								className: "border-danger/40 text-danger hover:bg-danger/10",
								onClick: () => window.chief?.quitApp(),
								children: "Quit Chief"
							})] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "button",
								size: "sm",
								variant: desktopModeEnabled ? "default" : "outline",
								onClick: () => setDesktopModeEnabled(!desktopModeEnabled),
								children: desktopModeEnabled ? "Desktop mode on" : "Enable Desktop mode"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								onClick: () => setDesktopOrbOnly(true),
								children: "Orb view"
							})] })]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Screen context"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: "One-shot capture in Talk. Preview or remove the image before sending; it reaches your configured AI service only with that message and is not saved in Chief's workspace."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: world.screenContextEnabled,
							disabled: isElectronRuntime() && !devicePrivacyReady,
							onCheckedChange: (v) => void setScreenContextEnabled(v),
							"aria-label": "Screen context"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Local file access"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: "Read-only, one-time selection of text files from a folder. Selected contents go to your configured AI service with your next message and are not saved in Chief's workspace."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: world.localFileAccessEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ localFileAccessEnabled: v }),
							"aria-label": "Local file access"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "text-sm font-medium",
							children: "Window awareness"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-xs text-subtle",
							children: isElectronRuntime() ? "When enabled, Chief checks the foreground app name and idle time every 20 seconds. It never reads window titles or content; this signal stays on this device and is not saved." : "Desktop shell only; a browser cannot see which app is in the foreground."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
							checked: world.activeWindowAwarenessEnabled,
							disabled: !isElectronRuntime() || !devicePrivacyReady,
							onCheckedChange: (v) => void setWindowAwarenessEnabled(v),
							"aria-label": "Window awareness"
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(DesktopHandsPanel, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ResearchWatchlist, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "text-sm font-medium",
						children: "Hey Chief listening"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-xs text-subtle",
						children: "The wake phrase is recognized on this device using its local English speech model. Audio before “Hey Chief” is discarded locally; only the recognized command text is sent to Chief’s AI. Listening never syncs to your other devices."
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Switch, {
						checked: world.alwaysListening,
						disabled: localSpeechStatus !== "available" || localSpeechBusy,
						onCheckedChange: (v) => world.setAlwaysListening(v),
						"aria-label": "Hey Chief listening"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-muted",
						role: "status",
						children: LOCAL_SPEECH_STATUS_TEXT[localSpeechStatus]
					}), (localSpeechStatus === "downloadable" || localSpeechStatus === "error") && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						type: "button",
						size: "sm",
						disabled: localSpeechBusy,
						onClick: () => void prepareLocalSpeechModel(),
						children: localSpeechBusy ? "Preparing…" : "Prepare local model"
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(SpeakerLockPanel, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-sm font-medium",
					children: "Notifications"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-1 text-xs text-subtle",
					children: [
						push.status === "unsupported" && "Not available in this browser (or the app isn't configured for it yet).",
						push.status === "denied" && "Blocked at the browser level — re-enable notifications for this site in your browser settings.",
						push.status === "unsubscribed" && "Get notified when Chief's background check finds something, even with the app closed.",
						push.status === "subscribed" && "This browser will get notified when Chief notices something."
					]
				})] }), push.status === "subscribed" ? /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					variant: "outline",
					size: "sm",
					disabled: push.busy,
					onClick: () => void push.disable(),
					children: "Turn off"
				}) : /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					disabled: push.busy || push.status === "unsupported" || push.status === "denied",
					onClick: () => void push.enable(),
					children: "Turn on"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ConnectorsPanel, {}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "text-sm font-medium",
					children: "Google Calendar"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-1 text-xs text-subtle",
					children: [
						googleConnected === null && "Checking connection…",
						googleConnected === false && "Read-only — lets Chief see what's on your calendar. It can't create or change events.",
						googleConnected === true && "Connected. Chief can see your upcoming events."
					]
				})] }), googleConnected ? /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					variant: "outline",
					size: "sm",
					disabled: googleBusy,
					onClick: () => void disconnectGoogle(),
					children: "Disconnect"
				}) : /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					disabled: googleConnected === null,
					onClick: connectGoogle,
					children: "Connect"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl",
					children: "World data"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "outline",
							onClick: exportWorld,
							children: "Export full workspace"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "outline",
							onClick: () => importFileRef.current?.click(),
							children: "Import workspace"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							ref: importFileRef,
							className: "sr-only",
							type: "file",
							accept: "application/json,.json",
							"aria-label": "Choose a Chief workspace export",
							onChange: (event) => void importWorldFile(event.currentTarget.files?.[0])
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "outline",
							onClick: () => {
								world.refreshInsights();
								toast("Insights rebuilt from the world model");
							},
							children: "Rebuild insights"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "outline",
							onClick: () => {
								if (confirm("Clear conversation but keep the world model?")) useCompanion.setState({ messages: [] });
							},
							children: "Clear chat"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "outline",
							onClick: () => {
								if (confirm("Reset everything, including memory?")) world.resetWorld();
							},
							children: "Reset workspace"
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl",
					children: "Recent Chief changes"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-muted",
					children: "AI-applied workspace changes and approvals. Undo is available only while the affected data has not changed since."
				})] }), world.activityLog?.length ? /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "space-y-2",
					children: world.activityLog.map((entry) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm text-fg",
								children: entry.summary
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "mt-1 text-xs text-subtle",
								children: [new Date(entry.created).toLocaleString(), entry.undoneAt ? " · undone" : ""]
							})]
						}), !entry.undoneAt && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => toast(world.undoMutation(entry.id) ? "Change undone." : "This change can't be undone because the affected data has changed."),
							children: "Undo"
						})]
					}, entry.id))
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted",
					children: "No AI-applied changes yet."
				})]
			})
		]
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
		className: "block space-y-2",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: "text-xs tracking-wide text-subtle uppercase",
			children: label
		}), children]
	});
}
var SplitComponent = SettingsPage;
export { SplitComponent as component };
