import { t as createServerRpc } from "./createServerRpc-4IU9UdN_.mjs";
import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-CstnknqA.mjs";
import { n as DEMO_NAME, o as sampleWorld, r as DEMO_PASSWORD, t as DEMO_EMAIL } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/demo-tbWazBlN.js
async function writeDemoWorld(userId) {
	const { getSql } = await import("./db-Bg16FWLO.mjs").then((n) => n.t).then((n) => n.t);
	const world = sampleWorld("Guest");
	await (await getSql())`
    insert into "companion_world" ("id", "user_id", "world", "updated_at")
    values (${userId}, ${userId}, ${JSON.stringify(world)}::jsonb, current_timestamp)
    on conflict ("user_id") where "user_id" is not null
    do update set "world" = excluded."world", "updated_at" = excluded."updated_at"
  `;
}
/**
* Ensures the dedicated guest demo account exists and its credential password
* matches DEMO_PASSWORD. Strictly scoped to DEMO_EMAIL — never touches any
* other user account.
*/
async function repairDemoCredentialAccount() {
	const { randomUUID } = await import("node:crypto");
	const { auth } = await import("./server-C7tgT5kz.mjs").then((n) => n.r);
	const { getSql } = await import("./db-Bg16FWLO.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const demoUser = (await sql`
    select "id" from "user" where "email" = ${DEMO_EMAIL} limit 1
  `)[0];
	if (!demoUser) return false;
	const passwordHash = await (await auth.$context).password.hash(DEMO_PASSWORD);
	const accounts = await sql`
    select "id" from "account"
    where "userId" = ${demoUser.id} and "providerId" = 'credential'
    limit 1
  `;
	if (accounts[0]) await sql`
      update "account"
      set "password" = ${passwordHash}, "accountId" = ${demoUser.id}, "updatedAt" = current_timestamp
      where "id" = ${accounts[0].id} and "userId" = ${demoUser.id}
    `;
	else await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", "password", "createdAt", "updatedAt")
      values (${randomUUID()}, ${demoUser.id}, 'credential', ${demoUser.id}, ${passwordHash}, current_timestamp, current_timestamp)
    `;
	return true;
}
async function forwardAuthCookies(headers) {
	try {
		const { appendResponseHeader } = await import("./ssr.mjs").then((n) => n.t);
		const getSetCookie = headers.getSetCookie;
		const cookies = typeof getSetCookie === "function" ? getSetCookie.call(headers) : headers.get("set-cookie") ? [headers.get("set-cookie")] : [];
		for (const cookie of cookies) appendResponseHeader("set-cookie", cookie);
	} catch (err) {
		console.error("[demo] Could not forward auth cookies:", err);
	}
}
/**
* Single-hop server-side Guest Demo launcher shared by browser and Electron.
*
* Running sign-in / sign-up inside a server function avoids browser-side
* Origin/CSRF mismatches across Vercel, Cloud Run previews, localhost, and
* Electron, repairs stale demo credential rows automatically (strictly for
* DEMO_EMAIL), forwards real Better Auth cookies, AND returns the signed
* bearer token so partitioned iframes stay signed in cleanly.
*/
var startGuestDemo_createServerFn_handler = createServerRpc({
	id: "e0a5ed88847b85ffed42bde7235d076f5ae9fe34b4ebfcd60ac2a86d87171f0f",
	name: "startGuestDemo",
	filename: "src/lib/auth/demo.ts"
}, (opts) => startGuestDemo.__executeServer(opts));
var startGuestDemo = createServerFn({ method: "POST" }).handler(startGuestDemo_createServerFn_handler, async () => {
	const { assertSameSiteRequest } = await import("./isolation.server-5uOFKu-r.mjs").then((n) => n.n);
	assertSameSiteRequest();
	const { ensureDbReady } = await import("./db-Bg16FWLO.mjs").then((n) => n.t).then((n) => n.t);
	const { auth } = await import("./server-C7tgT5kz.mjs").then((n) => n.r);
	try {
		await ensureDbReady();
	} catch (err) {
		const detail = err instanceof Error ? err.message : "Database unavailable.";
		console.error("[demo] DB init failed:", err);
		return {
			ok: false,
			error: `Guest demo couldn't reach the database (${detail}).`
		};
	}
	const signInOnce = async () => auth.api.signInEmail({
		body: {
			email: DEMO_EMAIL,
			password: DEMO_PASSWORD
		},
		returnHeaders: true
	});
	let result = null;
	try {
		result = await signInOnce();
	} catch (firstError) {
		console.warn("[demo] Initial demo sign-in failed, attempting create/repair:", firstError);
		try {
			result = await auth.api.signUpEmail({
				body: {
					name: DEMO_NAME,
					email: DEMO_EMAIL,
					password: DEMO_PASSWORD
				},
				returnHeaders: true
			});
		} catch (signUpError) {
			console.warn("[demo] Demo sign-up failed, attempting credential repair:", signUpError);
			try {
				if (await repairDemoCredentialAccount()) result = await signInOnce();
				else return {
					ok: false,
					error: `Couldn't start guest demo: ${signUpError instanceof Error ? signUpError.message : "Account creation failed."}`
				};
			} catch (repairError) {
				const detail = repairError instanceof Error ? repairError.message : "Sign-in failed.";
				console.error("[demo] Demo credential repair failed:", repairError);
				return {
					ok: false,
					error: `Couldn't sign in to the guest demo: ${detail}`
				};
			}
		}
	}
	if (!result) return {
		ok: false,
		error: "Couldn't sign in to the guest demo."
	};
	const userId = result.response?.user?.id;
	const userEmail = result.response?.user?.email;
	if (!userId || userEmail !== "guest-demo@chief.internal") return {
		ok: false,
		error: "Guest demo session did not match the demo account."
	};
	await forwardAuthCookies(result.headers);
	try {
		await writeDemoWorld(userId);
	} catch (err) {
		console.error("[demo] Failed to seed demo world:", err);
		return {
			ok: false,
			error: "Signed in to the demo account, but couldn't reset its sample workspace."
		};
	}
	return {
		ok: true,
		token: result.headers.get("set-auth-token") ?? result.response?.token ?? null
	};
});
var resetDemoWorld_createServerFn_handler = createServerRpc({
	id: "52c48c30ae49de29b691f3dcb4d708832da08d012e1877da98414147c675382b",
	name: "resetDemoWorld",
	filename: "src/lib/auth/demo.ts"
}, (opts) => resetDemoWorld.__executeServer(opts));
var resetDemoWorld = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(resetDemoWorld_createServerFn_handler, async ({ context }) => {
	const { getSessionUser } = await import("./verify.server-MeWbWBlh.mjs").then((n) => n.n);
	const user = await getSessionUser(context.bearerToken);
	if (!user || user.email !== "guest-demo@chief.internal") return {
		ok: false,
		error: "Not the demo account."
	};
	await writeDemoWorld(context.userId);
	return { ok: true };
});
export { resetDemoWorld_createServerFn_handler, startGuestDemo_createServerFn_handler };
