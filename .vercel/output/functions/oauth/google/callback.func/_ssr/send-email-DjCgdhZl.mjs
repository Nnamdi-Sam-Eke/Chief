import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/send-email-DjCgdhZl.js
/**
* The only place a real email actually gets sent. Called exclusively from
* the Drafts tab's explicit "Send" button (src/components/memory/memory-page.tsx)
* — never automatically, regardless of policy.emailSend. Uses Resend's REST
* API directly (same "fetch, no SDK" style as chat.ts/tts.ts/transcribe.ts).
*/
var sendDraftedEmail_createServerFn_handler = createServerRpc({
	id: "a1ba7e427effd06fc8eb13de35ae135ea6285ce6bd9615872abc604f1a594daa",
	name: "sendDraftedEmail",
	filename: "src/lib/actions/send-email.ts"
}, (opts) => sendDraftedEmail.__executeServer(opts));
var sendDraftedEmail = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(sendDraftedEmail_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.RESEND_API_KEY;
	const from = process.env.RESEND_FROM_EMAIL;
	if (!apiKey || !from) return {
		ok: false,
		error: "Email sending isn't configured yet."
	};
	if (!data.to?.trim()) return {
		ok: false,
		error: "No recipient address."
	};
	const res = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			from,
			to: data.to.trim(),
			subject: data.subject?.trim() || "(no subject)",
			text: data.body
		})
	});
	if (!res.ok) {
		const errText = await res.text().catch(() => "");
		return {
			ok: false,
			error: `Send failed (${res.status})`,
			detail: errText.slice(0, 240)
		};
	}
	return { ok: true };
});
//#endregion
export { sendDraftedEmail_createServerFn_handler };
