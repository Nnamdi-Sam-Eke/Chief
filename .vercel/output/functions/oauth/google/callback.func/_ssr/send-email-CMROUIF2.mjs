import { t as createServerRpc } from "./createServerRpc-CcwiDFzT.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BUFmCkmA.mjs";
import { r as getSql } from "./db-9LQFCDy7.mjs";
import { t as permissionAtLeast } from "./policy-BvPqHce5.mjs";
import { r as PERMISSION_ORDER } from "./types-BtN4Sy_G.mjs";
// node_modules/.nitro/vite/services/ssr/assets/send-email-CMROUIF2.js
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseWorld(value) {
	if (typeof value === "string") try {
		const parsed = JSON.parse(value);
		return isRecord(parsed) ? parsed : null;
	} catch {
		return null;
	}
	return isRecord(value) ? value : null;
}
function isPermissionLevel(value) {
	return typeof value === "string" && PERMISSION_ORDER.includes(value);
}
function authorizeSavedEmailDraft(worldValue, submissionValue) {
	if (!isRecord(submissionValue) || typeof submissionValue.draftId !== "string" || typeof submissionValue.to !== "string" || typeof submissionValue.subject !== "string" || typeof submissionValue.body !== "string") return {
		allowed: false,
		reason: "The email draft has invalid or oversized fields."
	};
	const submission = {
		draftId: submissionValue.draftId,
		to: submissionValue.to,
		subject: submissionValue.subject,
		body: submissionValue.body
	};
	const world = parseWorld(worldValue);
	if (!world) return {
		allowed: false,
		reason: "Chief couldn't verify the saved draft. Sync and try again."
	};
	const emailPermission = (isRecord(world.policy) ? world.policy : null)?.emailSend;
	if (!isPermissionLevel(emailPermission) || !permissionAtLeast(emailPermission, "prepare")) return {
		allowed: false,
		reason: "Email sending is disabled by your current permission setting."
	};
	if (!submission.draftId.trim() || submission.to.length > 320 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(submission.to.trim()) || submission.subject.length > 998 || /[\r\n]/.test(submission.subject) || !submission.body.trim() || submission.body.length > 5e4) return {
		allowed: false,
		reason: "The email draft has invalid or oversized fields."
	};
	const draft = (Array.isArray(world.drafts) ? world.drafts : []).find((item) => isRecord(item) && item.id === submission.draftId && item.kind === "email");
	if (!isRecord(draft)) return {
		allowed: false,
		reason: "That email draft is no longer saved in this workspace."
	};
	const savedSubject = typeof draft.subject === "string" && draft.subject.trim() ? draft.subject.trim() : typeof draft.title === "string" ? draft.title.trim() : "";
	if (typeof draft.to !== "string" || typeof draft.body !== "string" || draft.to.trim() !== submission.to.trim() || savedSubject !== submission.subject.trim() || draft.body !== submission.body) return {
		allowed: false,
		reason: "The email no longer matches the saved draft."
	};
	return { allowed: true };
}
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
var sendDraftedEmail = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(sendDraftedEmail_createServerFn_handler, async ({ context, data }) => {
	const apiKey = process.env.RESEND_API_KEY;
	const from = process.env.RESEND_FROM_EMAIL;
	if (!apiKey || !from) return {
		ok: false,
		error: "Email sending isn't configured yet."
	};
	const sql = await getSql();
	const authorization = authorizeSavedEmailDraft((await sql`
      select "world" from "companion_world"
      where "user_id" = ${context.userId}
    `)[0]?.world, data);
	if (!authorization.allowed) return {
		ok: false,
		error: authorization.reason
	};
	if ((await sql`
      insert into "email_send_attempts" ("user_id", "draft_id", "status")
      values (${context.userId}, ${data.draftId}, 'sending')
      on conflict ("user_id", "draft_id") do update
      set "status" = 'sending', "updated_at" = current_timestamp
      where "email_send_attempts"."status" = 'failed'
      returning "draft_id"
    `).length === 0) return {
		ok: false,
		error: "This draft is already sending or has already been sent."
	};
	let res;
	try {
		res = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				from,
				to: data.to.trim(),
				subject: data.subject.trim() || "(no subject)",
				text: data.body
			}),
			signal: AbortSignal.timeout(15e3)
		});
	} catch {
		await sql`
        update "email_send_attempts"
        set "status" = 'uncertain', "updated_at" = current_timestamp
        where "user_id" = ${context.userId} and "draft_id" = ${data.draftId}
      `;
		return {
			ok: false,
			error: "Chief couldn't confirm delivery. Check the recipient's inbox before retrying."
		};
	}
	if (!res.ok) {
		const errText = await res.text().catch(() => "");
		const status = res.status >= 500 ? "uncertain" : "failed";
		await sql`
        update "email_send_attempts"
        set "status" = ${status}, "updated_at" = current_timestamp
        where "user_id" = ${context.userId} and "draft_id" = ${data.draftId}
      `;
		return {
			ok: false,
			error: status === "uncertain" ? "The mail provider returned an uncertain result. Check the recipient's inbox before retrying." : `Send failed (${res.status})`,
			detail: errText.slice(0, 240)
		};
	}
	await sql`
      update "email_send_attempts"
      set "status" = 'sent', "updated_at" = current_timestamp
      where "user_id" = ${context.userId} and "draft_id" = ${data.draftId}
    `;
	return { ok: true };
});
export { sendDraftedEmail_createServerFn_handler };
