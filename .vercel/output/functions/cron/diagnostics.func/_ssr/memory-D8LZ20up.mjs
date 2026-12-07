import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, Gt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as format, t as parseISO } from "../_libs/date-fns.mjs";
import { t as Badge } from "./badge-Dw6GTBb-.mjs";
import { A as decisionReviewIsDue, D as useCompanion, L as Input, M as commitmentTone, R as Button, _ as Textarea, m as createSsrRpc } from "./router-mFfHp-RW.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BUFmCkmA.mjs";
import { a as cn } from "./demo-config-D4E51Wb7.mjs";
import { n as toast } from "../_libs/sonner.mjs";
// node_modules/.nitro/vite/services/ssr/assets/memory-D8LZ20up.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* The only place a real email actually gets sent. Called exclusively from
* the Drafts tab's explicit "Send" button (src/components/memory/memory-page.tsx)
* — never automatically, regardless of policy.emailSend. Uses Resend's REST
* API directly (same "fetch, no SDK" style as chat.ts/tts.ts/transcribe.ts).
*/
var sendDraftedEmail = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(createSsrRpc("a1ba7e427effd06fc8eb13de35ae135ea6285ce6bd9615872abc604f1a594daa"));
var TABS = [
	"decisions",
	"commitments",
	"ideas",
	"memory",
	"drafts"
];
function fmt(iso) {
	try {
		return format(parseISO(iso), "d MMM yyyy");
	} catch {
		return iso;
	}
}
function MemoryPage() {
	const world = useCompanion();
	const [tab, setTab] = (0, import_react.useState)("decisions");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.28em] text-muted uppercase",
					children: "Vault"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-4xl",
					children: "Memory"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "You own this. Inspect, correct, or remove anything Chief has stored."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: tab === t ? "default" : "outline",
					onClick: () => setTab(t),
					children: t
				}, t))
			}),
			tab === "decisions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
				empty: "No decisions yet.",
				children: world.decisions.map((decision) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					onRemove: () => world.remove("decisions", decision.id),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DecisionReview, {
						decision,
						onSave: (updated) => world.upsertDecision(updated)
					})
				}, decision.id))
			}),
			tab === "commitments" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
				empty: "No commitments tracked.",
				children: world.commitments.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					onRemove: () => world.remove("commitments", c.id),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-medium",
								children: c.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: commitmentTone(c.status),
								children: c.status
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-subtle",
							children: [c.owner, c.due ? ` · due ${fmt(c.due)}` : ""]
						}),
						c.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "mt-3",
							onClick: () => world.upsertCommitment({
								...c,
								status: "done"
							}),
							children: "Mark done"
						})
					]
				}, c.id))
			}),
			tab === "ideas" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
				empty: "No ideas captured.",
				children: world.ideas.map((idea) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					onRemove: () => world.remove("ideas", idea.id),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: idea.status }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-subtle",
								children: fmt(idea.created)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-2 font-medium",
							children: idea.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: idea.description
						})
					]
				}, idea.id))
			}),
			tab === "memory" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MemoryList, {}),
			tab === "drafts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftsList, {})
		]
	});
}
function DecisionReview({ decision, onSave }) {
	const [status, setStatus] = (0, import_react.useState)(decision.status);
	const [reviewAt, setReviewAt] = (0, import_react.useState)(decision.reviewAt ?? "");
	const [outcome, setOutcome] = (0, import_react.useState)(decision.outcome ?? "");
	function save(event) {
		event.preventDefault();
		const cleanOutcome = outcome.trim();
		onSave({
			...decision,
			status,
			reviewAt: reviewAt || void 0,
			outcome: cleanOutcome || void 0,
			reviewedAt: cleanOutcome ? (/* @__PURE__ */ new Date()).toISOString() : void 0
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: decision.status }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-subtle",
					children: fmt(decision.date)
				}),
				decisionReviewIsDue(decision) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					tone: "warn",
					children: "review due"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mt-2 font-medium",
			children: decision.statement
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-sm text-muted",
			children: ["Why: ", decision.why]
		}),
		decision.alternatives.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-xs text-subtle",
			children: ["Considered: ", decision.alternatives.join(" / ")]
		}),
		decision.outcome && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 text-sm text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-fg",
					children: "Outcome:"
				}),
				" ",
				decision.outcome,
				decision.reviewedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ml-2 text-xs text-subtle",
					children: ["Reviewed ", fmt(decision.reviewedAt)]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-4 grid gap-3 sm:grid-cols-2",
			onSubmit: save,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1 text-xs text-subtle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Status" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "h-10 w-full rounded-[var(--radius-sm)] bg-surface-2 px-3 text-sm text-fg shadow-[var(--shadow-border)]",
						value: status,
						onChange: (event) => setStatus(event.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "active",
								children: "Active"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "revisit",
								children: "Revisit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "superseded",
								children: "Superseded"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1 text-xs text-subtle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Review date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: reviewAt,
						onChange: (event) => {
							setReviewAt(event.target.value);
							if (event.target.value !== decision.reviewAt) setOutcome("");
						}
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "space-y-1 text-xs text-subtle sm:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Outcome or review notes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: outcome,
						onChange: (event) => setOutcome(event.target.value),
						maxLength: 4e3,
						rows: 2,
						placeholder: "What happened, and does the decision still hold?"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sm:col-span-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						size: "sm",
						variant: "outline",
						children: "Save decision review"
					})
				})
			]
		})
	] });
}
function DraftsList() {
	const world = useCompanion();
	const [copiedId, setCopiedId] = (0, import_react.useState)(null);
	const [sendingId, setSendingId] = (0, import_react.useState)(null);
	async function copy(id, body) {
		try {
			await navigator.clipboard.writeText(body);
			setCopiedId(id);
			setTimeout(() => setCopiedId((current) => current === id ? null : current), 1500);
		} catch {}
	}
	async function send(draft) {
		if (!draft.to) return;
		setSendingId(draft.id);
		try {
			const res = await sendDraftedEmail({ data: {
				draftId: draft.id,
				to: draft.to,
				subject: draft.subject || draft.title,
				body: draft.body
			} });
			if (res.ok) {
				world.remove("drafts", draft.id);
				world.addMemory({
					kind: "episodic",
					content: `Sent email to ${draft.to}: ${draft.subject || draft.title}`,
					source: "action",
					confidence: "fact",
					tags: ["email"]
				});
				toast("Email sent.");
			} else toast(`Couldn't send: ${res.error}`);
		} catch (e) {
			toast(e instanceof Error ? e.message : "Couldn't send email.");
		} finally {
			setSendingId(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
		empty: "Nothing prepared yet. Chief drafts things here once a category's permission is at 'prepare' or higher.",
		children: world.drafts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			onRemove: () => world.remove("drafts", d.id),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: d.kind }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-subtle",
						children: fmt(d.created)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mt-2 font-medium",
					children: d.title
				}),
				d.kind === "email" && d.to && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-subtle",
					children: ["To: ", d.to]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 whitespace-pre-wrap text-sm text-muted",
					children: d.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => copy(d.id, d.body),
						children: copiedId === d.id ? "Copied" : "Copy"
					}), d.kind === "email" && d.to && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => void send(d),
						disabled: sendingId === d.id,
						children: sendingId === d.id ? "Sending…" : "Send"
					})]
				})
			]
		}, d.id))
	});
}
function MemoryList() {
	const world = useCompanion();
	const [kind, setKind] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const kinds = [
		"all",
		"episodic",
		"semantic",
		"procedural",
		"preference",
		"relationship"
	];
	const normalizedQuery = query.trim().toLocaleLowerCase();
	const items = world.memories.filter((memory) => {
		if (kind !== "all" && memory.kind !== kind) return false;
		if (!normalizedQuery) return true;
		return [
			memory.content,
			memory.source,
			memory.confidence,
			memory.kind,
			...memory.tags
		].some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			value: query,
			onChange: (event) => setQuery(event.target.value),
			placeholder: "Search memory, source, confidence, or tags",
			"aria-label": "Search memory",
			className: "mb-4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-4 flex flex-wrap gap-2",
			children: kinds.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setKind(k),
				className: cn("h-9 rounded-full px-3 text-xs", kind === k ? "bg-primary text-primary-fg" : "bg-surface-2 text-muted"),
				children: k
			}, k))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
			empty: "Memory is empty.",
			children: items.slice().reverse().map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				onRemove: () => world.remove("memories", m.id),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: m.kind }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: m.confidence })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: m.content
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs text-subtle",
						children: [
							m.source,
							" · ",
							fmt(m.created)
						]
					})
				]
			}, m.id))
		})
	] });
}
function List({ children, empty }) {
	if ((Array.isArray(children) ? children : [children]).filter(Boolean).length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: empty
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children
	});
}
function Card({ children, onRemove }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]",
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: onRemove,
			className: "mt-3 text-xs text-subtle hover:text-danger",
			children: "Remove"
		})]
	});
}
var SplitComponent = MemoryPage;
export { SplitComponent as component };
