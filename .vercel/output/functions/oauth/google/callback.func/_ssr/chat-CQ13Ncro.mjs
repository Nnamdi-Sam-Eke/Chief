import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
import { t as CHIEF_SYSTEM } from "./world-brief-DTbtNeCr.mjs";
import { t as getUpcomingEvents } from "./google-calendar.server-txSusycK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/chat-CQ13Ncro.js
function extractJson(text) {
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
function formatCalendar(events) {
	if (events.length === 0) return "Nothing on the calendar in the near term.";
	const fmt = new Intl.DateTimeFormat("en-US", {
		timeZone: "Africa/Lagos",
		weekday: "short",
		hour: "numeric",
		minute: "2-digit"
	});
	return events.map((e) => {
		return `- ${e.start && !Number.isNaN(Date.parse(e.start)) ? fmt.format(new Date(e.start)) : e.start}: ${e.summary}`;
	}).join("\n");
}
var talkToChief_createServerFn_handler = createServerRpc({
	id: "e7d020e528dbb588143597c06d61d45dc4477a50f73c1ab9db01adfaa1f42179",
	name: "talkToChief",
	filename: "src/lib/ai/chat.ts"
}, (opts) => talkToChief.__executeServer(opts));
var talkToChief = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(talkToChief_createServerFn_handler, async ({ context, data }) => {
	const apiKey = process.env.GROQ_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "Chief is not connected in this environment."
	};
	const history = data.history.slice(-8).map((m) => ({
		role: m.role,
		content: m.content.slice(0, 1500)
	}));
	const events = await getUpcomingEvents(context.userId).catch(() => null);
	const calendarMessages = events ? [{
		role: "system",
		content: `CALENDAR (next ${events.length} events)\n${formatCalendar(events)}`
	}] : [];
	const contextText = typeof data.contextText === "string" ? data.contextText.slice(0, 16e3) : "";
	const imageDataUrl = typeof data.imageDataUrl === "string" ? data.imageDataUrl : "";
	if (imageDataUrl && (imageDataUrl.length > 9e5 || !/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(imageDataUrl))) return {
		ok: false,
		error: "The screen capture is invalid or too large. Please capture it again."
	};
	const userText = [data.message.slice(0, 3e3), contextText ? `USER-SELECTED FILE CONTEXT (read-only)\n${contextText}` : ""].filter(Boolean).join("\n\n");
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
			content: `WORLD MODEL\n${data.worldBrief.slice(0, 14e3)}`
		},
		...history,
		{
			role: "user",
			content: userContent
		}
	];
	const model = imageDataUrl ? process.env.GROQ_VISION_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct" : process.env.GROQ_MODEL || "openai/gpt-oss-20b";
	const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model,
			messages,
			temperature: .6,
			max_tokens: 1400,
			response_format: { type: "json_object" }
		})
	});
	if (!res.ok) {
		const errText = await res.text().catch(() => "");
		return {
			ok: false,
			error: `Chief couldn't reach the reasoning layer (${res.status}).`,
			detail: errText.slice(0, 240)
		};
	}
	const text = (await res.json()).choices?.[0]?.message?.content ?? "";
	if (!text) return {
		ok: false,
		error: "Chief returned an empty thought."
	};
	return {
		ok: true,
		data: extractJson(text)
	};
});
//#endregion
export { talkToChief_createServerFn_handler };
