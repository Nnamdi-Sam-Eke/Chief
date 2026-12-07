import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { authorizeSavedEmailDraft } from "./email-policy";

/**
 * The only place a real email actually gets sent. Called exclusively from
 * the Drafts tab's explicit "Send" button (src/components/memory/memory-page.tsx)
 * — never automatically, regardless of policy.emailSend. Uses Resend's REST
 * API directly (same "fetch, no SDK" style as chat.ts/tts.ts/transcribe.ts).
 */
export const sendDraftedEmail = createServerFn({ method: "POST" })
  .validator(
    (input: { draftId: string; to: string; subject: string; body: string }) => input,
  )
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!apiKey || !from) {
      return { ok: false as const, error: "Email sending isn't configured yet." };
    }

    const sql = await getSql();
    const rows = await sql<{ world: unknown }>`
      select "world" from "companion_world"
      where "user_id" = ${context.userId}
    `;
    const authorization = authorizeSavedEmailDraft(rows[0]?.world, data);
    if (!authorization.allowed) {
      return { ok: false as const, error: authorization.reason };
    }

    const claimed = await sql<{ draft_id: string }>`
      insert into "email_send_attempts" ("user_id", "draft_id", "status")
      values (${context.userId}, ${data.draftId}, 'sending')
      on conflict ("user_id", "draft_id") do update
      set "status" = 'sending', "updated_at" = current_timestamp
      where "email_send_attempts"."status" = 'failed'
      returning "draft_id"
    `;
    if (claimed.length === 0) {
      return {
        ok: false as const,
        error: "This draft is already sending or has already been sent.",
      };
    }

    let res: Response;
    try {
      res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from,
          to: data.to.trim(),
          subject: data.subject.trim() || "(no subject)",
          text: data.body,
        }),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      await sql`
        update "email_send_attempts"
        set "status" = 'uncertain', "updated_at" = current_timestamp
        where "user_id" = ${context.userId} and "draft_id" = ${data.draftId}
      `;
      return {
        ok: false as const,
        error: "Chief couldn't confirm delivery. Check the recipient's inbox before retrying.",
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
        ok: false as const,
        error:
          status === "uncertain"
            ? "The mail provider returned an uncertain result. Check the recipient's inbox before retrying."
            : `Send failed (${res.status})`,
        detail: errText.slice(0, 240),
      };
    }

    await sql`
      update "email_send_attempts"
      set "status" = 'sent', "updated_at" = current_timestamp
      where "user_id" = ${context.userId} and "draft_id" = ${data.draftId}
    `;
    return { ok: true as const };
  });
