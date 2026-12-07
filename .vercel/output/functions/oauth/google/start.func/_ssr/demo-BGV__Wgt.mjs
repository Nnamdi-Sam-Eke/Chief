import { t as createServerRpc } from "./createServerRpc-CcwiDFzT.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { r as getSql } from "./db-9LQFCDy7.mjs";
import { t as authMiddleware } from "./middleware-BUFmCkmA.mjs";
import { t as getSessionUser } from "./verify.server-RCfQYlc6.mjs";
import { o as sampleWorld } from "./demo-config-D4E51Wb7.mjs";
// node_modules/.nitro/vite/services/ssr/assets/demo-BGV__Wgt.js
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
var resetDemoWorld_createServerFn_handler = createServerRpc({
	id: "52c48c30ae49de29b691f3dcb4d708832da08d012e1877da98414147c675382b",
	name: "resetDemoWorld",
	filename: "src/lib/auth/demo.ts"
}, (opts) => resetDemoWorld.__executeServer(opts));
var resetDemoWorld = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(resetDemoWorld_createServerFn_handler, async ({ context }) => {
	const user = await getSessionUser(context.bearerToken);
	if (!user || user.email !== "guest-demo@chief.internal") return {
		ok: false,
		error: "Not the demo account."
	};
	const world = sampleWorld("Guest");
	await (await getSql())`
      insert into "companion_world" ("id", "user_id", "world", "updated_at")
      values (${context.userId}, ${context.userId}, ${JSON.stringify(world)}::jsonb, current_timestamp)
      on conflict ("user_id") where "user_id" is not null
      do update set "world" = excluded."world", "updated_at" = excluded."updated_at"
    `;
	return { ok: true };
});
export { resetDemoWorld_createServerFn_handler };
