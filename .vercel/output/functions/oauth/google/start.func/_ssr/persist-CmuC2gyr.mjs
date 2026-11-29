import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
import { r as getSql } from "./db-C_NKhwvc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/persist-CmuC2gyr.js
/**
* Shape of the browser's PushSubscription.toJSON() — kept as a plain type
* here (not importing the DOM lib's PushSubscriptionJSON) so this stays
* import-safe from server code too.
*/
var savePushSubscription_createServerFn_handler = createServerRpc({
	id: "49d3036fcb948c5e93687304643f910b3a5eb34fa06cdcb9eb8d5d249911533f",
	name: "savePushSubscription",
	filename: "src/lib/push/persist.ts"
}, (opts) => savePushSubscription.__executeServer(opts));
var savePushSubscription = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(savePushSubscription_createServerFn_handler, async ({ context, data }) => {
	await (await getSql())`
      insert into "push_subscriptions" ("endpoint", "keys", "user_id")
      values (${data.endpoint}, ${JSON.stringify(data.keys)}::jsonb, ${context.userId})
      on conflict ("endpoint") do update
      set "keys" = excluded."keys", "user_id" = excluded."user_id"
    `;
	return { ok: true };
});
var removePushSubscription_createServerFn_handler = createServerRpc({
	id: "9461a7c979375bc280e2fd022b0272059778f461c4f9eb45a0da5b64eb0bee32",
	name: "removePushSubscription",
	filename: "src/lib/push/persist.ts"
}, (opts) => removePushSubscription.__executeServer(opts));
var removePushSubscription = createServerFn({ method: "POST" }).validator((input) => input).middleware([authMiddleware]).handler(removePushSubscription_createServerFn_handler, async ({ context, data }) => {
	await (await getSql())`
      delete from "push_subscriptions"
      where "endpoint" = ${data.endpoint} and "user_id" = ${context.userId}
    `;
	return { ok: true };
});
//#endregion
export { removePushSubscription_createServerFn_handler, savePushSubscription_createServerFn_handler };
