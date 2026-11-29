import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

/**
 * Server-side persistence for the companion world model — the durable
 * counterpart to the client's localStorage-persisted Zustand store
 * (src/lib/companion/store.ts).
 *
 * Per-user data: each row is scoped to the verified session user. The original
 * singleton row and its unowned integrations are atomically claimed by the
 * first account that loads it.
 * Traffics a JSON STRING across the createServerFn
 * boundary rather than a typed CompanionWorld object — TanStack Start's
 * serializability checker can't prove CompanionWorld's intentionally-`unknown`
 * field (Insight.pendingPayload) is serializable, even though the actual JSON
 * round-trip through Postgres JSONB is fine. The client's normalizeWorld()
 * already treats any incoming world as untrusted/partial and validates its
 * shape regardless of this boundary's static type.
 */
const LEGACY_ID = "chief";

/** The saved world as a JSON string, or null if nothing's been saved yet. */
export const loadCompanionWorld = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ worldJson: string | null }> => {
    const sql = await getSql();
    await sql`
      with legacy_claim as (
        update "companion_world"
        set "id" = ${context.userId}, "user_id" = ${context.userId}
        where "id" = ${LEGACY_ID} and "user_id" is null
        returning "user_id"
      ),
      push_claim as (
        update "push_subscriptions" as subscriptions
        set "user_id" = legacy_claim."user_id"
        from legacy_claim
        where subscriptions."user_id" is null
        returning subscriptions."endpoint"
      ),
      oauth_claim as (
        update "oauth_tokens" as tokens
        set "user_id" = legacy_claim."user_id"
        from legacy_claim
        where tokens."user_id" is null
        returning tokens."provider"
      )
      select "user_id" from legacy_claim
    `;
    const rows = await sql<{ world: unknown }>`
      select "world" from "companion_world" where "user_id" = ${context.userId}
    `;
    const world = rows[0]?.world;
    return { worldJson: world === undefined ? null : JSON.stringify(world) };
  });

export const saveCompanionWorld = createServerFn({ method: "POST" })
  .validator((input: { worldJson: string; expectedUserId: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (data.expectedUserId !== context.userId) {
      return { ok: false as const, error: "Account changed before the workspace could sync." };
    }
    const sql = await getSql();
    await sql`
      insert into "companion_world" ("id", "user_id", "world", "updated_at")
      values (${context.userId}, ${context.userId}, ${data.worldJson}::jsonb, current_timestamp)
      on conflict ("user_id") where "user_id" is not null
      do update set "world" = excluded."world", "updated_at" = excluded."updated_at"
    `;
    return { ok: true as const };
  });
