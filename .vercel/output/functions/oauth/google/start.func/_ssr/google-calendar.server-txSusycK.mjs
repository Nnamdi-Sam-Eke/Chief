import { r as getSql } from "./db-C_NKhwvc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/google-calendar.server-txSusycK.js
async function getValidAccessToken(userId) {
	const sql = await getSql();
	const row = (await sql`
    select "access_token", "refresh_token", "expires_at" from "oauth_tokens"
    where "provider" = 'google' and "user_id" = ${userId}
  `)[0];
	if (!row) return null;
	if (new Date(row.expires_at).getTime() - 6e4 > Date.now()) return row.access_token;
	const clientId = process.env.GOOGLE_CLIENT_ID;
	const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
	if (!clientId || !clientSecret) return null;
	const res = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			client_id: clientId,
			client_secret: clientSecret,
			refresh_token: row.refresh_token,
			grant_type: "refresh_token"
		})
	});
	if (!res.ok) return null;
	const body = await res.json();
	if (!body.access_token) return null;
	const expiresAt = new Date(Date.now() + (body.expires_in ?? 3600) * 1e3).toISOString();
	await sql`
    update "oauth_tokens"
    set "access_token" = ${body.access_token}, "expires_at" = ${expiresAt}
    where "provider" = 'google' and "user_id" = ${userId}
  `;
	return body.access_token;
}
/** Upcoming events, or null if Google Calendar isn't connected / token refresh failed. */
async function getUpcomingEvents(userId, maxResults = 5) {
	const accessToken = await getValidAccessToken(userId);
	if (!accessToken) return null;
	const params = new URLSearchParams({
		timeMin: (/* @__PURE__ */ new Date()).toISOString(),
		maxResults: String(maxResults),
		singleEvents: "true",
		orderBy: "startTime"
	});
	const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`, { headers: { Authorization: `Bearer ${accessToken}` } });
	if (!res.ok) return null;
	return ((await res.json()).items ?? []).map((item) => ({
		summary: item.summary || "(untitled event)",
		start: item.start?.dateTime || item.start?.date || "",
		end: item.end?.dateTime || item.end?.date || ""
	}));
}
//#endregion
export { getUpcomingEvents as t };
