import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as LoaderCircle, C as Play, E as MonitorUp, G as Check, L as Expand, N as FolderOpen, O as Mic, a as Volume2, h as Send, k as MessageSquare, l as Terminal, n as X, p as ShieldAlert, s as Trash2, u as Square } from "../_libs/lucide-react.mjs";
import { $ as useCompanion, D as createSpeechInput, G as pushMicFrame, R as interruptCurrentResponse, X as suggestedPrompts, Y as startMicAnalyser, a as DialogContent, c as PILOT_KIND_META, f as Route$12, i as Dialog, l as PresenceOrb, m as Textarea, n as Button, u as PresenceStatus, w as cosineSimilarity, y as askChief, z as isElectronRuntime } from "./router-TDE2Tk4G.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Badge } from "./badge-DAaCwdBL.mjs";
import { t as runPilotAction } from "./run-action-C5kZ8EZ3.mjs";
import { a as cn, s as uid } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/companion-_k_axAZy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function riskTone(risk) {
	if (risk === "high") return "danger";
	if (risk === "medium") return "warn";
	return "ok";
}
function summarizeParams(action) {
	const entries = Object.entries(action.params ?? {}).filter(([, value]) => Boolean(value?.trim())).slice(0, 3);
	if (entries.length === 0) return null;
	return entries.map(([key, value]) => `${key}: ${value.slice(0, 80)}`).join(" · ");
}
function InlinePilotActionCard({ action }) {
	const [busy, setBusy] = import_react.useState(false);
	const meta = PILOT_KIND_META[action.kind];
	const paramSummary = summarizeParams(action);
	async function approve() {
		if (busy || action.status !== "pending") return;
		setBusy(true);
		try {
			const result = await runPilotAction(action);
			if (result.ok) toast.success(result.message);
			else toast.error(result.message);
		} catch (error) {
			const message = error instanceof Error ? error.message : "Could not run action.";
			useCompanion.getState().resolvePilotAction(action.id, "failed", message);
			toast.error(message);
		} finally {
			setBusy(false);
		}
	}
	function dismiss() {
		useCompanion.getState().resolvePilotAction(action.id, "rejected", "Dismissed in Talk.");
		toast("Action dismissed.");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mt-2 rounded-[var(--radius-lg)] border border-border bg-surface-2 p-3 shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-1.5 text-[0.65rem] tracking-[0.14em] text-subtle uppercase",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Terminal, { className: "size-3 text-sky-300" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: meta?.label ?? action.kind })]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
						tone: riskTone(action.risk),
						children: [action.risk, " risk"]
					}), action.status !== "pending" && /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
						tone: action.status === "executed" ? "ok" : action.status === "failed" ? "danger" : "default",
						children: action.status
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-1.5 text-sm font-medium text-fg",
				children: action.title
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-1 text-xs leading-relaxed text-muted",
				children: action.summary
			}),
			paramSummary && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-1.5 truncate font-mono text-[0.65rem] text-subtle",
				children: paramSummary
			}),
			action.status === "pending" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						disabled: busy,
						onClick: () => void approve(),
						children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, {}), action.kind === "mission.launch" ? "Approve & launch" : "Approve & run"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "ghost",
						disabled: busy,
						onClick: dismiss,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(X, {}), "Dismiss"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/pilot",
						className: "ml-auto inline-flex items-center gap-1 text-[0.7rem] text-subtle hover:text-fg",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, { className: "size-3" }), "Pilot"]
					})
				]
			}) : action.result && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-2 flex items-start gap-1.5 text-xs text-muted",
				children: [action.status === "executed" && /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "mt-0.5 size-3.5 shrink-0 text-ok" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: action.result })]
			})
		]
	});
}
function mergePendingTurns(messages, pendingTurns) {
	const merged = messages.filter((message) => !(message.id.startsWith("stream-") && !message.content));
	for (const turn of pendingTurns) {
		if (merged.some((message) => message.id === turn.userMessage.id)) continue;
		const assistantIndex = merged.findIndex((message) => message.id === turn.assistantMessageId);
		merged.splice(assistantIndex < 0 ? merged.length : assistantIndex, 0, turn.userMessage);
	}
	return merged;
}
function renderChatMessage(message, pilotActions) {
	const linkedActions = (message.pilotActionIds ?? []).map((id) => pilotActions.find((action) => action.id === id)).filter((action) => Boolean(action));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
		className: cn("max-w-[42rem]", message.role === "user" ? "ml-auto" : "mr-auto"),
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: cn("rounded-[var(--radius-lg)] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap", message.role === "user" ? "bg-surface-2 text-fg shadow-[var(--shadow-border)]" : "bg-surface text-fg shadow-[var(--shadow-border)]"),
				children: message.content
			}),
			message.mutations && message.mutations.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-2 flex flex-wrap gap-1.5",
				children: message.mutations.map((mutation, index) => /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, { children: [
					mutation.kind,
					": ",
					mutation.label
				] }, `${message.id}-${index}`))
			}),
			linkedActions.map((action) => /* @__PURE__ */ import_jsx_runtime.jsx(InlinePilotActionCard, { action }, action.id)),
			message.draft && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-2 rounded-[var(--radius-lg)] bg-surface-2 p-3 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
						children: ["Prepared ", message.draft.kind]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mt-1 text-sm font-medium",
						children: message.draft.title
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted",
						children: message.draft.body
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						size: "sm",
						variant: "outline",
						className: "mt-3",
						onClick: () => {
							navigator.clipboard.writeText(message.draft.body);
							toast("Copied draft");
						},
						children: "Copy"
					})
				]
			})
		]
	}, message.id);
}
function CompanionPage({ preset }) {
	const world = useCompanion();
	const [text, setText] = import_react.useState(preset ?? "");
	const [error, setError] = import_react.useState(null);
	const [screenCapture, setScreenCapture] = import_react.useState(null);
	const [screenBusy, setScreenBusy] = import_react.useState(false);
	const [fileContext, setFileContext] = import_react.useState(null);
	const [viewChoiceOpen, setViewChoiceOpen] = import_react.useState(true);
	const [facefulMode, setFacefulMode] = import_react.useState(false);
	const [pendingTurns, setPendingTurns] = import_react.useState([]);
	const scroller = import_react.useRef(null);
	const folderInput = import_react.useRef(null);
	const speechHandleRef = import_react.useRef(null);
	const micMonitorRef = import_react.useRef(null);
	const responseAbortRef = import_react.useRef(null);
	const prompts = suggestedPrompts(world);
	const transcriptMessages = mergePendingTurns(world.messages, pendingTurns);
	import_react.useEffect(() => {
		scroller.current?.scrollTo({
			top: scroller.current.scrollHeight,
			behavior: world.presence === "thinking" ? "auto" : "smooth"
		});
	}, [
		world.messages,
		world.presence,
		pendingTurns,
		facefulMode
	]);
	import_react.useEffect(() => {
		if (preset) setText(preset);
	}, [preset]);
	import_react.useEffect(() => {
		if (!world.screenContextEnabled) setScreenCapture(null);
	}, [world.screenContextEnabled]);
	import_react.useEffect(() => {
		if (!world.localFileAccessEnabled) setFileContext(null);
	}, [world.localFileAccessEnabled]);
	async function captureScreen() {
		if (!world.screenContextEnabled || screenBusy) return;
		setScreenBusy(true);
		if (isElectronRuntime() && window.chief?.captureScreenSnapshot) try {
			const snapshot = await window.chief.captureScreenSnapshot();
			if (!snapshot.ok || !snapshot.dataUrl) {
				toast.error(snapshot.error || "Enable screen capture in Settings to take snapshots.");
				return;
			}
			setScreenCapture(snapshot.dataUrl);
			toast("Desktop screenshot attached for your next message only.");
			return;
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Screen capture failed.");
			return;
		} finally {
			setScreenBusy(false);
		}
		if (!navigator.mediaDevices?.getDisplayMedia) {
			setScreenBusy(false);
			toast("Screen capture is not available in this environment.");
			return;
		}
		let stream = null;
		try {
			stream = await navigator.mediaDevices.getDisplayMedia({
				video: true,
				audio: false
			});
			const video = document.createElement("video");
			video.muted = true;
			const metadataReady = new Promise((resolve, reject) => {
				video.onloadedmetadata = () => resolve();
				video.onerror = () => reject(/* @__PURE__ */ new Error("Could not read the selected screen."));
			});
			video.srcObject = stream;
			await metadataReady;
			await video.play();
			let width = video.videoWidth;
			let height = video.videoHeight;
			const scale = Math.min(1, 1280 / width, 900 / height);
			width = Math.round(width * scale);
			height = Math.round(height * scale);
			const canvas = document.createElement("canvas");
			const context = canvas.getContext("2d");
			if (!context) throw new Error("Screen capture could not be prepared.");
			let dataUrl = "";
			for (let attempt = 0; attempt < 4; attempt += 1) {
				canvas.width = width;
				canvas.height = height;
				context.drawImage(video, 0, 0, width, height);
				dataUrl = canvas.toDataURL("image/jpeg", .62);
				if (dataUrl.length <= 85e4) break;
				width = Math.round(width * .75);
				height = Math.round(height * .75);
			}
			if (!dataUrl || dataUrl.length > 85e4) throw new Error("That screen is too large to attach. Try sharing a smaller window.");
			setScreenCapture(dataUrl);
			toast("Screen captured. It will only be sent with your next message.");
		} catch (captureError) {
			const message = captureError instanceof Error ? captureError.message : "Screen capture was cancelled.";
			if (!message.toLowerCase().includes("permission denied") && !message.toLowerCase().includes("cancel")) toast(message);
		} finally {
			stream?.getTracks().forEach((track) => track.stop());
			setScreenBusy(false);
		}
	}
	async function attachWorkspaceFolder() {
		if (!world.localFileAccessEnabled) return;
		if (isElectronRuntime() && window.chief?.listWorkspaceFiles && window.chief?.readWorkspaceFile) {
			const list = await window.chief.listWorkspaceFiles();
			if (list.ok && list.files && list.files.length > 0) {
				const entries = [];
				let remaining = 16e3;
				for (const relPath of list.files.slice(0, 12)) {
					if (remaining <= 0) break;
					const file = await window.chief.readWorkspaceFile(relPath);
					if (!file.ok || !file.content) continue;
					const snippet = file.content.slice(0, remaining);
					entries.push(`--- ${relPath} ---\n${snippet}`);
					remaining -= snippet.length;
				}
				if (entries.length > 0) {
					setFileContext({
						label: `${entries.length} workspace file${entries.length === 1 ? "" : "s"}`,
						text: entries.join("\n\n")
					});
					toast("Loaded files from your approved desktop workspace folder.");
					return;
				}
			}
		}
		folderInput.current?.click();
	}
	async function attachFolder(files) {
		if (!world.localFileAccessEnabled) return;
		const supported = /\.(txt|md|csv|json|ya?ml|toml|js|jsx|ts|tsx|css|html|xml|log|py|go|rs|java|c|cpp|h|sql|sh|ps1)$/i;
		const selected = files.filter((file) => supported.test(file.name)).slice(0, 20);
		const entries = [];
		let remaining = 16e3;
		for (const file of selected) {
			if (file.size > 512e3 || remaining <= 0) continue;
			const content = (await file.text()).slice(0, remaining);
			if (!content) continue;
			entries.push(`--- ${file.webkitRelativePath || file.name} ---\n${content}`);
			remaining -= content.length;
		}
		if (entries.length === 0) {
			toast("No supported text files found in that folder.");
			return;
		}
		setFileContext({
			label: `${entries.length} text file${entries.length === 1 ? "" : "s"}`,
			text: entries.join("\n\n")
		});
		toast("Selected folder content is ready for your next message only.");
	}
	async function send(raw) {
		const hasContext = Boolean(screenCapture || fileContext);
		const message = (raw ?? text).trim() || (hasContext ? "Please review the context I attached and tell me what matters." : "");
		const store = useCompanion.getState();
		if (!message || responseAbortRef.current && !responseAbortRef.current.signal.aborted) return;
		const responseController = new AbortController();
		responseAbortRef.current = responseController;
		const displayMessage = [
			message,
			screenCapture ? "[Screen capture attached]" : "",
			fileContext ? `[${fileContext.label} attached]` : ""
		].filter(Boolean).join("\n");
		const contextText = fileContext?.text;
		const imageDataUrl = screenCapture ?? void 0;
		const streamingAssistantId = `stream-${Date.now()}`;
		const pendingTurn = facefulMode ? {
			userMessage: {
				id: uid("msg"),
				role: "user",
				content: displayMessage,
				created: (/* @__PURE__ */ new Date()).toISOString()
			},
			assistantMessageId: streamingAssistantId
		} : null;
		if (pendingTurn) setPendingTurns((turns) => [...turns, pendingTurn]);
		setText("");
		setError(null);
		setScreenCapture(null);
		setFileContext(null);
		useCompanion.setState((state) => ({ messages: [...state.messages, {
			id: streamingAssistantId,
			role: "assistant",
			content: "",
			created: (/* @__PURE__ */ new Date()).toISOString()
		}] }));
		let res;
		try {
			res = await askChief(message, {
				speak: store.voiceEnabled,
				contextText,
				imageDataUrl,
				displayMessage,
				persist: false,
				signal: responseController.signal,
				onPartial: (partial) => {
					useCompanion.setState((state) => ({ messages: state.messages.map((m) => m.id === streamingAssistantId ? {
						...m,
						content: partial
					} : m) }));
				}
			});
		} finally {
			if (responseAbortRef.current === responseController) responseAbortRef.current = null;
		}
		if (!res.ok) {
			const partialReply = useCompanion.getState().messages.find((m) => m.id === streamingAssistantId)?.content ?? "";
			useCompanion.setState((state) => ({ messages: state.messages.filter((m) => m.id !== streamingAssistantId) }));
			if (res.interrupted) {
				store.ingestReply(displayMessage, partialReply.trim() ? `${partialReply.trimEnd()}\n\n[Interrupted]` : "I stopped to listen.", void 0, void 0, pendingTurn?.userMessage);
				if (pendingTurn) setPendingTurns((turns) => turns.filter((turn) => turn.userMessage.id !== pendingTurn.userMessage.id));
				setError(null);
				return;
			}
			setError(res.error);
			store.ingestReply(pendingTurn?.userMessage.content ?? message, "I couldn't reach the reasoning layer. Your world model is still here — try again in a moment.", void 0, void 0, pendingTurn?.userMessage);
			if (pendingTurn) setPendingTurns((turns) => turns.filter((turn) => turn.userMessage.id !== pendingTurn.userMessage.id));
			return;
		}
		useCompanion.setState((state) => ({ messages: state.messages.filter((m) => m.id !== streamingAssistantId) }));
		useCompanion.getState().ingestReply(displayMessage, res.reply, res.mutations, res.parseFailed, pendingTurn?.userMessage);
		if (pendingTurn) setPendingTurns((turns) => turns.filter((turn) => turn.userMessage.id !== pendingTurn.userMessage.id));
	}
	const sendRef = import_react.useRef(send);
	sendRef.current = send;
	const [conversationMode, setConversationMode] = import_react.useState(false);
	const conversationPaused = world.presence === "thinking" || world.presence === "speaking";
	import_react.useEffect(() => {
		if (!conversationMode) {
			speechHandleRef.current?.stop();
			speechHandleRef.current = null;
			return;
		}
		if (conversationPaused) {
			speechHandleRef.current?.stop();
			speechHandleRef.current = null;
			return;
		}
		if (speechHandleRef.current) return;
		let cancelled = false;
		let releaseLock = null;
		const lockAbort = new AbortController();
		function startConversationInput() {
			if (cancelled || speechHandleRef.current) return;
			const handle = createSpeechInput({
				onTranscript: (transcript) => {
					if (!transcript) return;
					const lock = useCompanion.getState().speakerLock;
					if (lock.enabled && lock.vector.length === 16) {
						const latest = micMonitorRef.current?.getLatestVector();
						if (!latest) {
							toast("Speaker lock could not sample your voice. Try speaking slightly louder.");
							return;
						}
						const score = cosineSimilarity(lock.vector, latest);
						if (score < lock.threshold) {
							toast(`Voiceprint mismatch (${Math.round(score * 100)}%). Ignored.`);
							return;
						}
					}
					const normalized = transcript.trim().toLowerCase().replace(/[.!]+$/, "");
					const latestPendingPilot = (useCompanion.getState().pilotActions ?? []).find((action) => action.status === "pending" && action.source === "chat");
					if (latestPendingPilot) {
						if (/^(confirm|run it|approve|go ahead|yes run it|yes do it|launch it)$/.test(normalized)) {
							runPilotAction(latestPendingPilot).then((res) => {
								if (res.ok) toast.success(`Voice-confirmed: ${res.message}`);
								else toast.error(res.message);
							});
							return;
						}
						if (/^(cancel|dismiss|skip that|no cancel|reject)$/.test(normalized)) {
							useCompanion.getState().resolvePilotAction(latestPendingPilot.id, "rejected", "Dismissed by voice.");
							toast("Action dismissed by voice.");
							return;
						}
					}
					sendRef.current(transcript);
				},
				onSpeechActivity: (active) => {
					if (!facefulMode) return;
					const companion = useCompanion.getState();
					if (active) companion.setPresence("listening");
					else if (companion.presence === "listening") companion.setPresence("idle");
				},
				onError: (message, terminal) => {
					toast(`Conversation mode stopped: ${message}`);
					if (terminal) {
						setConversationMode(false);
						useCompanion.getState().setVoiceInputMode(null);
						useCompanion.getState().setPresence("idle");
					}
				}
			});
			if (!handle) {
				toast("Voice input isn’t available in this browser. Type instead.");
				setConversationMode(false);
				useCompanion.getState().setVoiceInputMode(null);
				useCompanion.getState().setPresence("idle");
				return false;
			}
			speechHandleRef.current = handle;
			handle.start();
			useCompanion.getState().setPresence(facefulMode ? "idle" : "listening");
			return true;
		}
		if (navigator.locks) navigator.locks.request("chief-speech-input", { signal: lockAbort.signal }, async (lock) => {
			if (!lock || !startConversationInput()) return;
			await new Promise((resolve) => {
				releaseLock = resolve;
			});
		}).catch((error) => {
			if (!cancelled && !(error instanceof DOMException && error.name === "AbortError")) {
				toast(`Conversation mode stopped: ${error instanceof Error ? error.message : "Could not start listening."}`);
				setConversationMode(false);
				useCompanion.getState().setVoiceInputMode(null);
				useCompanion.getState().setPresence("idle");
			}
		});
		else startConversationInput();
		return () => {
			cancelled = true;
			lockAbort.abort();
			releaseLock?.();
			speechHandleRef.current?.stop();
			speechHandleRef.current = null;
		};
	}, [
		conversationMode,
		conversationPaused,
		facefulMode
	]);
	import_react.useEffect(() => {
		if (!conversationMode) {
			micMonitorRef.current?.stop();
			micMonitorRef.current = null;
			return;
		}
		let cancelled = false;
		startMicAnalyser({
			onLevel: (level, bands) => pushMicFrame(level, bands),
			bargeInEnabled: () => useCompanion.getState().fullDuplexEnabled,
			bargeInActive: () => useCompanion.getState().presence === "speaking",
			onBargeIn: () => {
				responseAbortRef.current?.abort();
				responseAbortRef.current = null;
				interruptCurrentResponse();
				useCompanion.getState().setPresence("listening");
			}
		}).then((monitor) => {
			if (cancelled) monitor.stop();
			else micMonitorRef.current = monitor;
		}).catch(() => {});
		return () => {
			cancelled = true;
			micMonitorRef.current?.stop();
			micMonitorRef.current = null;
		};
	}, [conversationMode]);
	import_react.useEffect(() => {
		if (conversationMode) return;
		if (!useCompanion.getState().alwaysListening && useCompanion.getState().presence === "listening") useCompanion.getState().setPresence("idle");
	}, [conversationMode]);
	import_react.useEffect(() => {
		return () => {
			responseAbortRef.current?.abort();
			interruptCurrentResponse();
			useCompanion.getState().setVoiceInputMode(null);
			if (!useCompanion.getState().alwaysListening) useCompanion.getState().setPresence("idle");
			speechHandleRef.current?.stop();
			micMonitorRef.current?.stop();
			micMonitorRef.current = null;
		};
	}, []);
	function toggleConversationMode(showToast = true) {
		const next = !conversationMode;
		setConversationMode(next);
		if (next) {
			useCompanion.getState().setVoiceInputMode("conversation");
			if (showToast) toast("Conversation mode on — just talk. Tap the mic to interrupt and take the floor.");
		} else useCompanion.getState().setVoiceInputMode(null);
	}
	function interruptAndListen() {
		responseAbortRef.current?.abort();
		responseAbortRef.current = null;
		interruptCurrentResponse();
		setError(null);
		if (!conversationMode) {
			setConversationMode(true);
			useCompanion.getState().setVoiceInputMode("conversation");
		}
		useCompanion.getState().setPresence("idle");
	}
	function enterFacefulMode() {
		setViewChoiceOpen(false);
		setFacefulMode(true);
		if (!conversationMode) toggleConversationMode(false);
	}
	function exitFacefulMode() {
		setFacefulMode(false);
		if (conversationMode) toggleConversationMode(false);
		else useCompanion.getState().setVoiceInputMode(null);
	}
	if (facefulMode) {
		const facefulHint = world.presence === "thinking" ? "Thinking through your request" : world.presence === "speaking" ? "Chief is speaking" : world.presence === "listening" ? "Go ahead. Chief is listening." : conversationMode ? "Say something whenever you’re ready." : "Listening is paused.";
		return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
			className: "faceful-mode",
			"data-state": world.presence,
			"aria-label": "Faceful conversation",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon",
					className: "faceful-exit",
					"aria-label": "Exit Faceful mode",
					title: "Exit Faceful mode",
					onClick: exitFacefulMode,
					children: /* @__PURE__ */ import_jsx_runtime.jsx(X, {})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "faceful-center",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
							state: world.presence,
							size: "hud",
							showHudRings: true,
							className: "faceful-orb"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(PresenceStatus, {
							state: world.presence,
							className: "faceful-status"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "faceful-hint",
							"aria-live": "polite",
							children: facefulHint
						})
					]
				}),
				world.presence === "thinking" || world.presence === "speaking" ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					type: "button",
					className: "faceful-listen",
					onClick: interruptAndListen,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mic, {}), "Interrupt & speak"]
				}) : !conversationMode ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					type: "button",
					className: "faceful-listen",
					onClick: () => toggleConversationMode(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mic, {}), "Start listening"]
				}) : null
			]
		});
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "mx-auto flex h-[calc(100dvh-7.5rem)] max-w-3xl flex-col md:h-[calc(100dvh-4rem)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "mb-4 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
						state: world.presence,
						size: "sm"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-2xl leading-none",
						children: "Chief"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-1.5 flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceStatus, { state: world.presence }), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-subtle",
							children: world.presence === "thinking" ? "Reasoning over your world model" : world.presence === "listening" ? "Microphone active" : world.presence === "speaking" ? "Audio reply in progress" : world.profile.currentFocus || "Holding context"
						})]
					})] })]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					variant: world.voiceEnabled ? "default" : "outline",
					size: "sm",
					onClick: () => world.setVoiceEnabled(!world.voiceEnabled),
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Volume2, {}),
						"Voice ",
						world.voiceEnabled ? "on" : "off"
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				ref: scroller,
				className: "min-h-0 flex-1 space-y-4 overflow-y-auto pr-1",
				children: [
					transcriptMessages.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-[var(--radius-xl)] bg-surface p-6 shadow-[var(--shadow-border)]",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-display text-2xl leading-snug text-fg",
								children: "I’m holding your world. Don’t brief me from scratch."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-3 text-sm leading-relaxed text-muted",
								children: "Ask where things stand, capture a thought, or tell me to challenge the week. I’ll remember decisions, commitments, and ideas — and I’ll say when the work doesn’t match the goal."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "mt-5 flex flex-wrap gap-2",
								children: prompts.map((q) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => void send(q),
									className: "rounded-full bg-surface-2 px-3 py-2 text-left text-xs text-muted shadow-[var(--shadow-border)] hover:text-fg",
									children: q
								}, q))
							})
						]
					}),
					transcriptMessages.map((message) => renderChatMessage(message, world.pilotActions ?? [])),
					world.presence === "thinking" && !transcriptMessages.some((message) => message.id.startsWith("stream-") && message.content) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3 text-sm text-muted",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
							state: "thinking",
							size: "sm"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "shimmer bg-clip-text",
							children: "Reading the board…"
						})]
					})
				]
			}),
			error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-2 text-xs text-danger",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mt-3 space-y-2",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								disabled: !world.screenContextEnabled || screenBusy,
								onClick: () => void captureScreen(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(MonitorUp, {}), screenBusy ? "Capturing…" : "Capture screen"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								disabled: !world.localFileAccessEnabled,
								onClick: () => void attachWorkspaceFolder(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(FolderOpen, {}), "Choose folder"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								ref: folderInput,
								className: "sr-only",
								type: "file",
								multiple: true,
								webkitdirectory: "",
								onChange: (event) => {
									const files = Array.from(event.currentTarget.files ?? []);
									event.currentTarget.value = "";
									attachFolder(files);
								}
							})
						]
					}),
					(screenCapture || fileContext) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2 rounded-[var(--radius-md)] bg-surface px-3 py-2 shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3",
							children: [
								screenCapture && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src: screenCapture,
									alt: "Screen capture attached",
									className: "h-12 w-20 rounded object-cover"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "min-w-0 flex-1 text-xs text-muted",
									children: [
										[screenCapture && "Screen capture", fileContext?.label].filter(Boolean).join(" · "),
										" ",
										"ready to send once."
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									type: "button",
									size: "icon-sm",
									variant: "ghost",
									"aria-label": "Remove attached context",
									onClick: () => {
										setScreenCapture(null);
										setFileContext(null);
									},
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, {})
								})
							]
						}), fileContext && /* @__PURE__ */ import_jsx_runtime.jsxs("details", {
							className: "text-xs text-muted",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("summary", {
								className: "cursor-pointer",
								children: "Review selected file contents before sending"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("pre", {
								className: "mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-surface-2 p-2",
								children: fileContext.text
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-subtle",
						children: "Selected content is sent to Chief’s configured AI provider only when you send a message; it is not saved to your world memory."
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				className: "mt-3 flex items-end gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					send();
				},
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						"aria-label": "Enter Faceful mode",
						title: "Enter Faceful mode",
						onClick: enterFacefulMode,
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Expand, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						type: "button",
						variant: world.presence === "thinking" || world.presence === "speaking" ? "default" : conversationMode ? "default" : "outline",
						size: "icon",
						"aria-label": world.presence === "thinking" || world.presence === "speaking" ? "Interrupt Chief and speak" : conversationMode ? "Stop conversation mode" : "Start conversation mode (speak instead of typing)",
						onClick: () => world.presence === "thinking" || world.presence === "speaking" ? interruptAndListen() : toggleConversationMode(),
						children: world.presence === "thinking" || world.presence === "speaking" ? /* @__PURE__ */ import_jsx_runtime.jsx(Mic, {}) : conversationMode ? /* @__PURE__ */ import_jsx_runtime.jsx(Square, {}) : /* @__PURE__ */ import_jsx_runtime.jsx(Mic, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
						value: text,
						onChange: (e) => setText(e.target.value),
						placeholder: "Talk to Chief",
						rows: 2,
						className: "min-h-12 resize-none",
						onKeyDown: (e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								send();
							}
						}
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						type: "submit",
						size: "icon",
						disabled: !text.trim() && !screenCapture && !fileContext || world.presence === "thinking",
						"aria-label": "Send",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Send, {})
					})
				]
			})
		]
	}), /* @__PURE__ */ import_jsx_runtime.jsx(Dialog, {
		open: viewChoiceOpen,
		onOpenChange: setViewChoiceOpen,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(DialogContent, {
			title: "Choose your Talk experience",
			className: "max-h-[calc(100dvh-2rem)] overflow-y-auto",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "-mt-2 mb-4 text-sm leading-relaxed text-muted",
				children: "Choose the way you want to talk with Chief. Switch to Faceful anytime with the expand button beside the microphone."
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "flex flex-col rounded-[var(--radius-lg)] bg-surface-2 p-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[0.65rem] font-semibold tracking-[0.18em] text-subtle uppercase",
							children: "Faceless"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "mt-2 font-display text-xl",
							children: "Keep the chat view"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 flex-1 text-sm leading-relaxed text-muted",
							children: "Stay with messages and the keyboard. Voice stays optional, just as it is now."
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							type: "button",
							variant: "outline",
							className: "mt-4",
							onClick: () => setViewChoiceOpen(false),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageSquare, {}), "Continue in chat"]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "flex flex-col rounded-[var(--radius-lg)] bg-surface-2 p-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[0.65rem] font-semibold tracking-[0.18em] text-sky-300 uppercase",
							children: "Faceful"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "mt-2 font-display text-xl",
							children: "Meet through the orb"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-2 flex-1 text-sm leading-relaxed text-muted",
							children: "A quiet, full-screen view with Chief’s animated orb. Your conversation stays in Talk and is available when you exit. Hands-free listening starts when you enter, pauses while Chief speaks, then resumes. Your browser or desktop speech service may process microphone audio; the recognized text goes to Chief."
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							type: "button",
							className: "mt-4",
							onClick: enterFacefulMode,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mic, {}), "Enter Faceful"]
						})
					]
				})]
			})]
		})
	})] });
}
function CompanionRoute() {
	const { q } = Route$12.useSearch();
	return /* @__PURE__ */ import_jsx_runtime.jsx(CompanionPage, { preset: q });
}
export { CompanionRoute as component };
