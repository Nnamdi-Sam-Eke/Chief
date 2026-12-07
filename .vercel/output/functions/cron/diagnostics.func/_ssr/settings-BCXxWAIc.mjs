import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, Gt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as PERMISSION_ORDER } from "./types-BtN4Sy_G.mjs";
import { C as createContextScope, D as useCompanion, E as toPersistedWorld, L as Input, O as validateResearchFeedUrl, R as Button, S as useLayoutEffect2, T as composeEventHandlers, _ as Textarea, a as persistThemePreference, b as Primitive, d as getLocalSpeechAvailability, f as installLocalSpeechModel, i as applyThemePreference, m as createSsrRpc, o as readStoredThemePreference, p as isElectronRuntime, s as UserButton, w as useComposedRefs, x as useControllableState } from "./router-mFfHp-RW.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BUFmCkmA.mjs";
import { r as getGoogleCalendarStatus, t as disconnectGoogleCalendar } from "./google-oauth-C2HZplv4.mjs";
import { a as cn, s as uid } from "./demo-config-D4E51Wb7.mjs";
import { D as ExternalLink, _ as Play, a as Trash2, f as Search, g as Plus, h as Rss, v as Pause } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
// node_modules/.nitro/vite/services/ssr/assets/settings-BCXxWAIc.js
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
var __defProp$2 = Object.defineProperty;
var __name$2 = (target, value) => __defProp$2(target, "name", {
	value,
	configurable: true
});
var _isHydrated = false;
function useIsHydrated() {
	const [isHydrated, setIsHydrated] = import_react.useState(_isHydrated);
	import_react.useEffect(() => {
		if (!_isHydrated) {
			_isHydrated = true;
			setIsHydrated(true);
		}
	}, []);
	return isHydrated;
}
__name$2(useIsHydrated, "useIsHydrated");
var useReactSyncExternalStore = import_react[" useSyncExternalStore ".trim().toString()];
function subscribe() {
	return () => {};
}
__name$2(subscribe, "subscribe");
function useIsHydratedModern() {
	return useReactSyncExternalStore(subscribe, () => true, () => false);
}
__name$2(useIsHydratedModern, "useIsHydratedModern");
var useIsHydrated2 = typeof useReactSyncExternalStore === "function" ? useIsHydratedModern : useIsHydrated;
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
function useSize(element) {
	const [size, setSize] = import_react.useState(void 0);
	useLayoutEffect2(() => {
		if (element) {
			setSize({
				width: element.offsetWidth,
				height: element.offsetHeight
			});
			let rAF = 0;
			const resizeObserver = new ResizeObserver((entries) => {
				if (!Array.isArray(entries)) return;
				if (!entries.length) return;
				const entry = entries[0];
				window.cancelAnimationFrame(rAF);
				rAF = window.requestAnimationFrame(() => {
					let width;
					let height;
					if ("borderBoxSize" in entry) {
						const borderSizeEntry = entry["borderBoxSize"];
						const borderSize = Array.isArray(borderSizeEntry) ? borderSizeEntry[0] : borderSizeEntry;
						width = borderSize["inlineSize"];
						height = borderSize["blockSize"];
					} else {
						width = element.offsetWidth;
						height = element.offsetHeight;
					}
					setSize({
						width,
						height
					});
				});
			});
			resizeObserver.observe(element, { box: "border-box" });
			return () => {
				window.cancelAnimationFrame(rAF);
				resizeObserver.unobserve(element);
			};
		} else setSize(void 0);
	}, [element]);
	return size;
}
__name$1(useSize, "useSize");
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var SWITCH_NAME = "Switch";
var [createSwitchContext, createSwitchScope] = createContextScope(SWITCH_NAME);
var [SwitchProviderImpl, useSwitchContext] = createSwitchContext(SWITCH_NAME);
function SwitchProvider(props) {
	const { __scopeSwitch, checked: checkedProp, children, defaultChecked, disabled, form, name, onCheckedChange, required, value = "on", internal_do_not_use_render } = props;
	const [checked, setChecked] = useControllableState({
		prop: checkedProp,
		defaultProp: defaultChecked ?? false,
		onChange: onCheckedChange,
		caller: SWITCH_NAME
	});
	const [control, setControl] = import_react.useState(null);
	const [bubbleInput, setBubbleInput] = import_react.useState(null);
	const [userClick, setUserClick] = import_react.useState(null);
	const isHydrated = useIsHydrated2();
	const context = {
		checked,
		setChecked,
		disabled,
		control,
		setControl,
		name,
		form,
		value,
		userClick,
		onUserClick: setUserClick,
		required,
		defaultChecked,
		isFormControl: control ? !!form || !!control.closest("form") : !isHydrated,
		bubbleInput,
		setBubbleInput
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchProviderImpl, {
		scope: __scopeSwitch,
		...context,
		children: isFunction(internal_do_not_use_render) ? internal_do_not_use_render(context) : children
	});
}
__name(SwitchProvider, "SwitchProvider");
var TRIGGER_NAME = "SwitchTrigger";
var SwitchTrigger = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SwitchTrigger2({ __scopeSwitch, onClick, ...switchProps }, forwardedRef) {
	const { control, form, value, disabled, checked, required, setControl, setChecked, onUserClick, isFormControl, bubbleInput } = useSwitchContext(TRIGGER_NAME, __scopeSwitch);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const initialCheckedStateRef = import_react.useRef(checked);
	import_react.useEffect(() => {
		const associatedForm = form ? control?.ownerDocument.getElementById(form) : control?.form;
		if (associatedForm instanceof HTMLFormElement) {
			const reset = /* @__PURE__ */ __name(() => setChecked(initialCheckedStateRef.current), "reset");
			associatedForm.addEventListener("reset", reset);
			return () => associatedForm.removeEventListener("reset", reset);
		}
	}, [
		control,
		form,
		setChecked
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.button, {
		type: "button",
		role: "switch",
		"aria-checked": checked,
		"aria-required": required,
		"data-state": getState(checked),
		"data-disabled": disabled ? "" : void 0,
		disabled,
		value,
		...switchProps,
		ref: composedRefs,
		onClick: composeEventHandlers(onClick, (event) => {
			const hasConsumerStoppedPropagation = event.isPropagationStopped();
			onUserClick({
				requestedChecked: !checked,
				hasConsumerStoppedPropagation
			});
			setChecked((prevChecked) => !prevChecked);
			if (bubbleInput && isFormControl) {
				if (!hasConsumerStoppedPropagation) event.stopPropagation();
			}
		})
	});
}, "SwitchTrigger"));
var Switch$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function Switch2(props, forwardedRef) {
	const { __scopeSwitch, name, checked, defaultChecked, required, disabled, value, onCheckedChange, form, ...switchProps } = props;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchProvider, {
		__scopeSwitch,
		checked,
		defaultChecked,
		disabled,
		required,
		onCheckedChange,
		name,
		form,
		value,
		internal_do_not_use_render: ({ isFormControl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchTrigger, {
			...switchProps,
			ref: forwardedRef,
			__scopeSwitch
		}), isFormControl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchBubbleInput, { __scopeSwitch })] })
	});
}, "Switch"));
var THUMB_NAME = "SwitchThumb";
var SwitchThumb = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SwitchThumb2(props, forwardedRef) {
	const { __scopeSwitch, ...thumbProps } = props;
	const context = useSwitchContext(THUMB_NAME, __scopeSwitch);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.span, {
		"data-state": getState(context.checked),
		"data-disabled": context.disabled ? "" : void 0,
		...thumbProps,
		ref: forwardedRef
	});
}, "SwitchThumb"));
var BUBBLE_INPUT_NAME = "SwitchBubbleInput";
var SwitchBubbleInput = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SwitchBubbleInput2({ __scopeSwitch, onClick, ...props }, forwardedRef) {
	const { control, userClick, checked, defaultChecked, required, disabled, name, value, form, bubbleInput, setBubbleInput } = useSwitchContext(BUBBLE_INPUT_NAME, __scopeSwitch);
	const composedRefs = useComposedRefs(forwardedRef, setBubbleInput);
	const controlSize = useSize(control);
	const shouldStopClickPropagationRef = import_react.useRef(false);
	const prevCheckedRef = import_react.useRef(checked);
	const handledUserClickRef = import_react.useRef(userClick);
	const pendingUserClickRef = import_react.useRef(null);
	import_react.useEffect(() => {
		const input = bubbleInput;
		if (!input) return;
		const inputProto = window.HTMLInputElement.prototype;
		const setChecked = Object.getOwnPropertyDescriptor(inputProto, "checked").set;
		if (!setChecked) return;
		const checkedChanged = prevCheckedRef.current !== checked;
		prevCheckedRef.current = checked;
		const isNewUserClick = userClick !== null && userClick !== handledUserClickRef.current;
		handledUserClickRef.current = userClick;
		if (isNewUserClick) {
			pendingUserClickRef.current = checkedChanged ? null : userClick;
			if (checkedChanged) setChecked.call(input, checked);
			input.dispatchEvent(new Event("click", { bubbles: !userClick.hasConsumerStoppedPropagation }));
		} else if (checkedChanged) {
			const pendingUserClick = pendingUserClickRef.current;
			pendingUserClickRef.current = null;
			const isPendingUserChange = pendingUserClick?.requestedChecked === checked;
			shouldStopClickPropagationRef.current = true;
			setChecked.call(input, checked);
			input.dispatchEvent(new Event("click", { bubbles: !(isPendingUserChange && pendingUserClick.hasConsumerStoppedPropagation) }));
			shouldStopClickPropagationRef.current = false;
		}
	}, [
		bubbleInput,
		checked,
		userClick
	]);
	const defaultCheckedRef = import_react.useRef(checked);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.input, {
		type: "checkbox",
		"aria-hidden": true,
		defaultChecked: defaultChecked ?? defaultCheckedRef.current,
		required,
		disabled,
		name,
		value,
		form,
		...props,
		tabIndex: -1,
		ref: composedRefs,
		onClick: composeEventHandlers(onClick, (event) => {
			if (shouldStopClickPropagationRef.current) event.stopPropagation();
		}),
		style: {
			...props.style,
			...controlSize,
			position: "absolute",
			pointerEvents: "none",
			opacity: 0,
			margin: 0,
			transform: "translateX(-100%)"
		}
	});
}, "SwitchBubbleInput"));
function isFunction(value) {
	return typeof value === "function";
}
__name(isFunction, "isFunction");
function getState(checked) {
	return checked ? "checked" : "unchecked";
}
__name(getState, "getState");
function Switch({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
		className: cn("peer inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-surface-2 shadow-[var(--shadow-border)] transition-colors duration-[var(--motion-quick)] data-[state=checked]:bg-primary", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: "pointer-events-none block size-5 translate-x-0.5 rounded-full bg-fg transition-transform duration-[var(--motion-quick)] data-[state=checked]:translate-x-[1.35rem] data-[state=checked]:bg-primary-fg" })
	});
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
	const [name, setName] = (0, import_react.useState)("");
	const [topic, setTopic] = (0, import_react.useState)("");
	const [feedUrl, setFeedUrl] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)] sm:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.2em] text-subtle uppercase",
					children: "Ambient intelligence"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 font-display text-2xl",
					children: "Scheduled research"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-relaxed text-muted",
					children: "On weekdays (UTC), Chief checks saved topics through Google News RSS and polls any public HTTPS RSS/Atom feeds you add. Results stay in your private workspace; push alerts go only to browsers you have opted in."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-3 rounded-[var(--radius-lg)] bg-surface-2 p-4",
				onSubmit: addWatch,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: name,
						onChange: (event) => setName(event.target.value),
						maxLength: 80,
						placeholder: "Watch name (optional)",
						"aria-label": "Research watch name"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: topic,
						onChange: (event) => setTopic(event.target.value),
						maxLength: 180,
						placeholder: "Topic to research",
						"aria-label": "Research topic"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: feedUrl,
						onChange: (event) => setFeedUrl(event.target.value),
						type: "url",
						placeholder: "https://example.com/feed.xml (optional)",
						"aria-label": "RSS or Atom feed URL"
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						role: "alert",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-subtle",
							children: [
								watches.length,
								"/",
								8,
								" watches · weekdays"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							size: "sm",
							disabled: watches.length >= 8,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add watch"]
						})]
					})
				]
			}),
			watches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No research watches yet. Add a topic or feed to get started."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: watches.map((watch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-[var(--radius-lg)] bg-surface-2 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-medium text-fg",
											children: watch.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-subtle",
											children: [
												watch.topic && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-3" }), watch.topic]
												}),
												watch.topic && watch.feedUrl && " · ",
												watch.feedUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rss, { className: "size-3" }), new URL(watch.feedUrl).hostname]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-subtle",
											children: [
												watch.enabled ? "Active" : "Paused",
												" · Last checked ",
												formatDate(watch.lastCheckedAt)
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "icon-sm",
									variant: "ghost",
									"aria-label": watch.enabled ? `Pause ${watch.name}` : `Resume ${watch.name}`,
									onClick: () => updateWatch(watch.id, (item) => ({
										...item,
										enabled: !item.enabled
									})),
									children: watch.enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "icon-sm",
									variant: "ghost",
									"aria-label": `Remove ${watch.name}`,
									onClick: () => setResearchWatches(watches.filter((item) => item.id !== watch.id)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
								})
							]
						}),
						watch.lastError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-xs text-danger",
							role: "status",
							children: ["Last check had an issue: ", watch.lastError]
						}),
						watch.items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 divide-y divide-border",
							children: watch.items.slice(0, 5).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "py-3 first:pt-0 last:pb-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: item.url,
										target: "_blank",
										rel: "noreferrer",
										className: "inline-flex items-start gap-2 text-sm font-medium text-fg hover:underline",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "mt-0.5 size-3 shrink-0" })]
									}),
									item.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs leading-relaxed text-muted",
										children: item.summary
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-[0.68rem] text-subtle",
										children: [
											item.source,
											" · ",
											formatDate(item.publishedAt ?? item.discoveredAt)
										]
									})
								]
							}, item.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs text-muted",
							children: watch.lastCheckedAt ? "No items were found on the last check." : "First check runs on the next weekday schedule."
						})
					]
				}, watch.id))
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
	const push = usePushSubscription();
	const [googleConnected, setGoogleConnected] = (0, import_react.useState)(null);
	const [googleBusy, setGoogleBusy] = (0, import_react.useState)(false);
	const [launchOnStartup, setLaunchOnStartup] = (0, import_react.useState)(false);
	const [startupReady, setStartupReady] = (0, import_react.useState)(false);
	const [devicePrivacyReady, setDevicePrivacyReady] = (0, import_react.useState)(false);
	const [backgroundPresence, setBackgroundPresence] = (0, import_react.useState)(world.ambientModeEnabled);
	const [presenceReady, setPresenceReady] = (0, import_react.useState)(false);
	const [theme, setTheme] = (0, import_react.useState)(() => readStoredThemePreference());
	const [localSpeechStatus, setLocalSpeechStatus] = (0, import_react.useState)("checking");
	const [localSpeechBusy, setLocalSpeechBusy] = (0, import_react.useState)(false);
	const importFileRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		persistThemePreference(theme);
	}, [theme]);
	(0, import_react.useEffect)(() => {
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
			setDevicePrivacyReady(true);
			setPresenceReady(true);
			return;
		}
		window.chief.getBackgroundPresence().then((enabled) => {
			setBackgroundPresence(enabled);
			setPresenceReady(true);
		}).catch(() => setPresenceReady(true));
	}, []);
	(0, import_react.useEffect)(() => {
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
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-medium",
								children: "Response detail"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-subtle",
								children: "Choose how much context Chief uses in written replies. Spoken summaries stay brief."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								role: "group",
								"aria-label": "Response detail",
								children: [
									["concise", "Concise"],
									["balanced", "Balanced"],
									["detailed", "Detailed"]
								].map(([style, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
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
							children: "In-app reminders"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: "Show occasional reminders for due commitments and active blockers while Chief is open. These stay in the app; they do not send push notifications."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.ambientNudgesEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ ambientNudgesEnabled: v }),
							"aria-label": "In-app reminders"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "Tab idle prompts"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: "After 20 minutes without tab activity, offer a gentle check-in. Uses activity timestamps only; it never reads typed text, page content, or your screen."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.tabIdlePromptsEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ tabIdlePromptsEnabled: v }),
							"aria-label": "Tab idle prompts"
						})]
					}),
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
							children: "One-shot capture in Talk. Preview or remove the image before sending; it reaches your configured AI service only with that message and is not saved in Chief's workspace."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.screenContextEnabled,
							disabled: isElectronRuntime() && !devicePrivacyReady,
							onCheckedChange: (v) => void setScreenContextEnabled(v),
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
							children: "Read-only, one-time selection of text files from a folder. Selected contents go to your configured AI service with your next message and are not saved in Chief's workspace."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.localFileAccessEnabled,
							onCheckedChange: (v) => world.setAmbientSettings({ localFileAccessEnabled: v }),
							"aria-label": "Local file access"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: "Window awareness"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-subtle",
							children: isElectronRuntime() ? "When enabled, Chief checks the foreground app name and idle time every 20 seconds. It never reads window titles or content; this signal stays on this device and is not saved." : "Desktop shell only; a browser cannot see which app is in the foreground."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: world.activeWindowAwarenessEnabled,
							disabled: !isElectronRuntime() || !devicePrivacyReady,
							onCheckedChange: (v) => void setWindowAwarenessEnabled(v),
							"aria-label": "Window awareness"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResearchWatchlist, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-medium",
						children: "Hey Chief listening"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: "The wake phrase is recognized on this device using its local English speech model. Audio before “Hey Chief” is discarded locally; only the recognized command text is sent to Chief’s AI. Listening never syncs to your other devices."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						checked: world.alwaysListening,
						disabled: localSpeechStatus !== "available" || localSpeechBusy,
						onCheckedChange: (v) => world.setAlwaysListening(v),
						"aria-label": "Hey Chief listening"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						role: "status",
						children: LOCAL_SPEECH_STATUS_TEXT[localSpeechStatus]
					}), (localSpeechStatus === "downloadable" || localSpeechStatus === "error") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "sm",
						disabled: localSpeechBusy,
						onClick: () => void prepareLocalSpeechModel(),
						children: localSpeechBusy ? "Preparing…" : "Prepare local model"
					})]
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
							children: "Export full workspace"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => importFileRef.current?.click(),
							children: "Import workspace"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: importFileRef,
							className: "sr-only",
							type: "file",
							accept: "application/json,.json",
							"aria-label": "Choose a Chief workspace export",
							onChange: (event) => void importWorldFile(event.currentTarget.files?.[0])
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
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Recent Chief changes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "AI-applied workspace changes and approvals. Undo is available only while the affected data has not changed since."
				})] }), world.activityLog?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: world.activityLog.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-fg",
								children: entry.summary
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-subtle",
								children: [new Date(entry.created).toLocaleString(), entry.undoneAt ? " · undone" : ""]
							})]
						}), !entry.undoneAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => toast(world.undoMutation(entry.id) ? "Change undone." : "This change can't be undone because the affected data has changed."),
							children: "Undo"
						})]
					}, entry.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No AI-applied changes yet."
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
export { SplitComponent as component };
