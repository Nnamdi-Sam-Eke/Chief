import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/transcribe-D_HWWVpD.js
/**
* Speech-to-text for the Electron shell (see src/lib/voice/speech-input.ts
* for why: Electron's bundled Chromium has no Google-authenticated speech
* backend, so the native SpeechRecognition API fails there outright).
* Reuses the same GROQ_API_KEY chat.ts and tts.ts already authenticate
* with — no separate provider/signup needed.
*/
var transcribeAudio_createServerFn_handler = createServerRpc({
	id: "a9ea6aa6844e8ad41c163c119ff6b3f7868f3fb568dd63af378eaebdd00561ae",
	name: "transcribeAudio",
	filename: "src/lib/ai/transcribe.ts"
}, (opts) => transcribeAudio.__executeServer(opts));
var transcribeAudio = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(transcribeAudio_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.GROQ_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "Chief is not connected in this environment."
	};
	const buffer = Buffer.from(data.audioBase64, "base64");
	if (buffer.byteLength < 800) return {
		ok: false,
		error: "Clip too short."
	};
	const ext = data.mimeType.includes("webm") ? "webm" : data.mimeType.includes("mp4") ? "mp4" : "wav";
	const form = new FormData();
	form.append("file", new Blob([buffer], { type: data.mimeType || "audio/webm" }), `speech.${ext}`);
	form.append("model", process.env.GROQ_STT_MODEL || "whisper-large-v3-turbo");
	form.append("response_format", "json");
	form.append("language", "en");
	const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
		method: "POST",
		headers: { Authorization: `Bearer ${apiKey}` },
		body: form
	});
	if (!res.ok) {
		const errText = await res.text().catch(() => "");
		return {
			ok: false,
			error: `Transcription error ${res.status}`,
			detail: errText.slice(0, 240)
		};
	}
	const text = ((await res.json()).text ?? "").trim();
	if (!text) return {
		ok: false,
		error: "Heard nothing."
	};
	return {
		ok: true,
		text
	};
});
//#endregion
export { transcribeAudio_createServerFn_handler };
