import { r as defineHandler } from "../../../_libs/h3+rou3.mjs";
import { t as auth } from "../../../_chunks/server.mjs";
import { randomBytes } from "node:crypto";
//#region server/routes/oauth/google/start.get.ts
var STATE_COOKIE = "__Host-chief-google-oauth-state";
/**
* GET /oauth/google/start — redirects to Google's consent screen.
* Linked from Settings ("Connect Google Calendar"). See callback.get.ts for
* the other half of this flow, and google-calendar.server.ts for how the
* resulting token gets used.
*/
var start_get_default = defineHandler(async (event) => {
	if (!(await auth.api.getSession({ headers: event.req.headers }))?.user) return Response.redirect("/login", 302);
	const clientId = process.env.GOOGLE_CLIENT_ID;
	const redirectUri = process.env.GOOGLE_REDIRECT_URI;
	if (!clientId || !redirectUri) return new Response("Google Calendar isn't configured yet — GOOGLE_CLIENT_ID / GOOGLE_REDIRECT_URI missing.", { status: 500 });
	const state = randomBytes(32).toString("hex");
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		response_type: "code",
		scope: "https://www.googleapis.com/auth/calendar.readonly",
		access_type: "offline",
		prompt: "consent",
		state
	});
	const headers = new Headers({ Location: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
	headers.append("Set-Cookie", `${STATE_COOKIE}=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
	return new Response(null, {
		status: 302,
		headers
	});
});
//#endregion
export { start_get_default as default };
