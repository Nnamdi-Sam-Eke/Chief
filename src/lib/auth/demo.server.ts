import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSessionUser } from "@/lib/auth/verify.server";
import { sampleWorld } from "@/lib/companion/seed";
import { DEMO_EMAIL } from "./demo-config";

/**
 * Overwrites the SIGNED-IN account's companion_world row with a fresh
 * populated sample world, so every "Continue to demo" click starts from
 * the same known-good, fully-featured state regardless of what a previous
 * demo session left behind.
 *
 * Safety: this only ever touches the caller's OWN row (standard
 * authMiddleware scoping — same as saveCompanionWorld), and additionally
 * refuses to run at all unless the signed-in account's email is the
 * dedicated demo account. Without that check, a client that was somehow
 * tricked into calling this while signed in as a real user would wipe their
 * real workspace — the explicit email check makes that impossible even if
 * demo.tsx's own gating were bypassed.
 */
export const resetDemoWorld = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const user = await getSessionUser(context.bearerToken);
    if (!user || user.email !== DEMO_EMAIL) {
      return { ok: false as const, error: "Not the demo account." };
    }

    const world = sampleWorld("Guest");
    const sql = await getSql();
    await sql`
      insert into "companion_world" ("id", "user_id", "world", "updated_at")
      values (${context.userId}, ${context.userId}, ${JSON.stringify(world)}::jsonb, current_timestamp)
      on conflict ("user_id") where "user_id" is not null
      do update set "world" = excluded."world", "updated_at" = excluded."updated_at"
    `;
    return { ok: true as const };
  });
