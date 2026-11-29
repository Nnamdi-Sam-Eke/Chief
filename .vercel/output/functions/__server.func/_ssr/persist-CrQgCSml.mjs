import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
import { r as getSql } from "./db-C_NKhwvc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/persist-CrQgCSml.js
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
var LEGACY_ID = "chief";
/** The saved world as a JSON string, or null if nothing's been saved yet. */
var loadCompanionWorld_createServerFn_handler = createServerRpc({
	id: "4eb1ca8b90f097fc055dcd621ca7f05bdc16de17733040507f797e5ecfc7ca94",
	name: "loadCompanionWorld",
	filename: "src/lib/companion/persist.ts"
}, (opts) => loadCompanionWorld.__executeServer(opts));
var loadCompanionWorld = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(loadCompanionWorld_createServerFn_handler, async ({ context }) => {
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
	const world = (await sql`
      select "world" from "companion_world" where "user_id" = ${context.userId}
    `)[0]?.world;
	return { worldJson: world === void 0 ? null : JSON.stringify(world) };
});
var saveCompanionWorld_createServerFn_handler = createServerRpc({
	id: "c5365fe2066c8c57fc2b2c685950eb2cf86f80c435f904bcad5c1713bf71c141",
	name: "saveCompanionWorld",
	filename: "src/lib/companion/persist.ts"
}, (opts) => saveCompanionWorld.__executeServer(opts));
var saveCompanionWorld = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(saveCompanionWorld_createServerFn_handler, async ({ context, data }) => {
	if (data.expectedUserId !== context.userId) return {
		ok: false,
		error: "Account changed before the workspace could sync."
	};
	await (await getSql())`
      insert into "companion_world" ("id", "user_id", "world", "updated_at")
      values (${context.userId}, ${context.userId}, ${data.worldJson}::jsonb, current_timestamp)
      on conflict ("user_id") where "user_id" is not null
      do update set "world" = excluded."world", "updated_at" = excluded."updated_at"
    `;
	return { ok: true };
});
//#endregion
export { loadCompanionWorld_createServerFn_handler, saveCompanionWorld_createServerFn_handler };
