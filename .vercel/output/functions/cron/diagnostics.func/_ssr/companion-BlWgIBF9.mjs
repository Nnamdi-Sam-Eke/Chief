import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as FolderOpen, a as Trash2, f as MonitorUp, l as Send, o as Square, p as Mic, r as Volume2 } from "../_libs/lucide-react.mjs";
import { E as cn, T as useCompanion, g as Button, l as Textarea, m as PresenceOrb, r as Route$9, v as askChief, w as suggestedPrompts, y as createSpeechInput } from "./router-Bfx0FRCV.mjs";
import { t as Badge } from "./badge-CBJ_sA9z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/companion-BlWgIBF9.js
var companion_BlWgIBF9_exports = /* @__PURE__ */ __exportAll({ component: () => CompanionRoute });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CompanionPage({ preset }) {
	const world = useCompanion();
	const [text, setText] = (0, import_react.useState)(preset ?? "");
	const [error, setError] = (0, import_react.useState)(null);
	const [screenCapture, setScreenCapture] = (0, import_react.useState)(null);
	const [screenBusy, setScreenBusy] = (0, import_react.useState)(false);
	const [fileContext, setFileContext] = (0, import_react.useState)(null);
	const scroller = (0, import_react.useRef)(null);
	const folderInput = (0, import_react.useRef)(null);
	const speechHandleRef = (0, import_react.useRef)(null);
	const prompts = suggestedPrompts(world);
	(0, import_react.useEffect)(() => {
		scroller.current?.scrollTo({
			top: scroller.current.scrollHeight,
			behavior: "smooth"
		});
	}, [world.messages.length, world.presence]);
	(0, import_react.useEffect)(() => {
		if (preset) setText(preset);
	}, [preset]);
	(0, import_react.useEffect)(() => {
		if (!world.screenContextEnabled) setScreenCapture(null);
	}, [world.screenContextEnabled]);
	(0, import_react.useEffect)(() => {
		if (!world.localFileAccessEnabled) setFileContext(null);
	}, [world.localFileAccessEnabled]);
	async function captureScreen() {
		if (!world.screenContextEnabled || screenBusy) return;
		if (!navigator.mediaDevices?.getDisplayMedia) {
			toast("Screen capture is not available in this environment.");
			return;
		}
		setScreenBusy(true);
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
		if (!message || store.presence === "thinking") return;
		const displayMessage = [
			message,
			screenCapture ? "[Screen capture attached]" : "",
			fileContext ? `[${fileContext.label} attached]` : ""
		].filter(Boolean).join("\n");
		const contextText = fileContext?.text;
		const imageDataUrl = screenCapture ?? void 0;
		const streamingAssistantId = `stream-${Date.now()}`;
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
		const res = await askChief(message, {
			speak: store.voiceEnabled,
			contextText,
			imageDataUrl,
			displayMessage,
			persist: false,
			onPartial: (partial) => {
				useCompanion.setState((state) => ({ messages: state.messages.map((m) => m.id === streamingAssistantId ? {
					...m,
					content: partial
				} : m) }));
			}
		});
		if (!res.ok) {
			useCompanion.setState((state) => ({ messages: state.messages.filter((m) => m.id !== streamingAssistantId) }));
			setError(res.error);
			store.ingestReply(message, "I couldn't reach the reasoning layer. Your world model is still here — try again in a moment.");
			return;
		}
		useCompanion.setState((state) => ({ messages: state.messages.filter((m) => m.id !== streamingAssistantId) }));
		useCompanion.getState().ingestReply(displayMessage, res.reply, res.mutations, res.parseFailed);
	}
	const sendRef = (0, import_react.useRef)(send);
	sendRef.current = send;
	const [conversationMode, setConversationMode] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!conversationMode) {
			speechHandleRef.current?.stop();
			speechHandleRef.current = null;
			return;
		}
		if (!(world.presence === "idle" || world.presence === "listening")) {
			speechHandleRef.current?.stop();
			speechHandleRef.current = null;
			return;
		}
		if (speechHandleRef.current) return;
		const handle = createSpeechInput({
			onTranscript: (transcript) => {
				if (transcript) sendRef.current(transcript);
			},
			onError: (message) => toast(`Conversation mode stopped: ${message}`)
		});
		if (!handle) {
			toast("Voice input isn’t available in this browser. Type instead.");
			setConversationMode(false);
			return;
		}
		speechHandleRef.current = handle;
		handle.start();
		useCompanion.getState().setPresence("listening");
	}, [conversationMode, world.presence]);
	(0, import_react.useEffect)(() => {
		return () => {
			speechHandleRef.current?.stop();
		};
	}, []);
	function toggleConversationMode() {
		setConversationMode((v) => {
			const next = !v;
			if (next) toast("Conversation mode on — just talk. I’ll pause while I’m replying so I don’t hear myself.");
			return next;
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex h-[calc(100dvh-7.5rem)] max-w-3xl flex-col md:h-[calc(100dvh-4rem)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-4 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
						state: world.presence,
						size: "sm"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl leading-none",
						children: "Chief"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-subtle",
						children: world.presence === "thinking" ? "Reasoning over your world model" : world.presence === "listening" ? "Listening" : world.presence === "speaking" ? "Speaking" : world.profile.currentFocus || "Holding context"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: world.voiceEnabled ? "default" : "outline",
					size: "sm",
					onClick: () => world.setVoiceEnabled(!world.voiceEnabled),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {}),
						"Voice ",
						world.voiceEnabled ? "on" : "off"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: scroller,
				className: "min-h-0 flex-1 space-y-4 overflow-y-auto pr-1",
				children: [
					world.messages.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-[var(--radius-xl)] bg-surface p-6 shadow-[var(--shadow-border)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl leading-snug text-fg",
								children: "I’m holding your world. Don’t brief me from scratch."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm leading-relaxed text-muted",
								children: "Ask where things stand, capture a thought, or tell me to challenge the week. I’ll remember decisions, commitments, and ideas — and I’ll say when the work doesn’t match the goal."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-5 flex flex-wrap gap-2",
								children: prompts.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void send(q),
									className: "rounded-full bg-surface-2 px-3 py-2 text-left text-xs text-muted shadow-[var(--shadow-border)] hover:text-fg",
									children: q
								}, q))
							})
						]
					}),
					world.messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: cn("max-w-[42rem]", m.role === "user" ? "ml-auto" : "mr-auto"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: cn("rounded-[var(--radius-lg)] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap", m.role === "user" ? "bg-surface-2 text-fg shadow-[var(--shadow-border)]" : "bg-surface text-fg shadow-[var(--shadow-border)]"),
								children: m.content
							}),
							m.mutations && m.mutations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-1.5",
								children: m.mutations.map((mu, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, { children: [
									mu.kind,
									": ",
									mu.label
								] }, `${m.id}-${i}`))
							}),
							m.draft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 rounded-[var(--radius-lg)] bg-surface-2 p-3 shadow-[var(--shadow-border)]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[0.65rem] tracking-[0.16em] text-subtle uppercase",
										children: ["Prepared ", m.draft.kind]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 text-sm font-medium",
										children: m.draft.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted",
										children: m.draft.body
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "mt-3",
										onClick: () => {
											navigator.clipboard.writeText(m.draft.body);
											toast("Copied draft");
										},
										children: "Copy"
									})
								]
							})
						]
					}, m.id)),
					world.presence === "thinking" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 text-sm text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
							state: "thinking",
							size: "sm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shimmer bg-clip-text",
							children: "Reading the board…"
						})]
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-danger",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								disabled: !world.screenContextEnabled || screenBusy,
								onClick: () => void captureScreen(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonitorUp, {}), screenBusy ? "Capturing…" : "Capture screen"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								disabled: !world.localFileAccessEnabled,
								onClick: () => folderInput.current?.click(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {}), "Choose folder"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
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
					(screenCapture || fileContext) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-[var(--radius-md)] bg-surface px-3 py-2 shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [
								screenCapture && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: screenCapture,
									alt: "Screen capture attached",
									className: "h-12 w-20 rounded object-cover"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "min-w-0 flex-1 text-xs text-muted",
									children: [[screenCapture && "Screen capture", fileContext?.label].filter(Boolean).join(" · "), " ready to send once."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "icon-sm",
									variant: "ghost",
									"aria-label": "Remove attached context",
									onClick: () => {
										setScreenCapture(null);
										setFileContext(null);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
								})
							]
						}), fileContext && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "text-xs text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "cursor-pointer",
								children: "Review selected file contents before sending"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-surface-2 p-2",
								children: fileContext.text
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-subtle",
						children: "Selected content is sent to Chief’s configured AI provider only when you send a message; it is not saved to your world memory."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex items-end gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					send();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: conversationMode ? "default" : "outline",
						size: "icon",
						"aria-label": conversationMode ? "Stop conversation mode" : "Start conversation mode (speak instead of typing)",
						onClick: toggleConversationMode,
						children: conversationMode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						size: "icon",
						disabled: !text.trim() && !screenCapture && !fileContext || world.presence === "thinking",
						"aria-label": "Send",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {})
					})
				]
			})
		]
	});
}
function CompanionRoute() {
	const { q } = Route$9.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompanionPage, { preset: q });
}
//#endregion
export { CompanionRoute as component, companion_BlWgIBF9_exports as t };
