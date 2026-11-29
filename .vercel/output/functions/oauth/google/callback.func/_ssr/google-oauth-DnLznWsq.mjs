import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-C9cSsqEb.mjs";
import { r as getSql } from "./db-C_NKhwvc.mjs";
import { t as getUpcomingEvents } from "./google-calendar.server-txSusycK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/google-oauth-DnLznWsq.js
var getGoogleCalendarStatus_createServerFn_handler = createServerRpc({
	id: "048e8789dd53c633a2d8c0baf481d3ed1855191d5394840a8b77d79bef11aec8",
	name: "getGoogleCalendarStatus",
	filename: "src/lib/integrations/google-oauth.ts"
}, (opts) => getGoogleCalendarStatus.__executeServer(opts));
var getGoogleCalendarStatus = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getGoogleCalendarStatus_createServerFn_handler, async ({ context }) => {
	return { connected: (await (await getSql())`
      select "provider" from "oauth_tokens"
      where "provider" = 'google' and "user_id" = ${context.userId}
    `).length > 0 };
});
var getCalendarBriefing_createServerFn_handler = createServerRpc({
	id: "e4dddaf3210233eb4534aaac66e92d5f684b5b2d3c5f93a981f9cac331df0d83",
	name: "getCalendarBriefing",
	filename: "src/lib/integrations/google-oauth.ts"
}, (opts) => getCalendarBriefing.__executeServer(opts));
var getCalendarBriefing = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getCalendarBriefing_createServerFn_handler, async ({ context }) => {
	if ((await (await getSql())`
      select "provider" from "oauth_tokens"
      where "provider" = 'google' and "user_id" = ${context.userId}
    `).length === 0) return {
		connected: false,
		events: []
	};
	const events = await getUpcomingEvents(context.userId);
	if (!events) return {
		connected: true,
		events: [],
		error: "Chief couldn't refresh your calendar. Try again in a moment."
	};
	return {
		connected: true,
		events
	};
});
var disconnectGoogleCalendar_createServerFn_handler = createServerRpc({
	id: "f2de903732c2e7f5054b721d469f472d88d4e14def0b9ed4a0c57babb1212f9f",
	name: "disconnectGoogleCalendar",
	filename: "src/lib/integrations/google-oauth.ts"
}, (opts) => disconnectGoogleCalendar.__executeServer(opts));
var disconnectGoogleCalendar = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(disconnectGoogleCalendar_createServerFn_handler, async ({ context }) => {
	await (await getSql())`
    delete from "oauth_tokens"
    where "provider" = 'google' and "user_id" = ${context.userId}
  `;
	return { ok: true };
});
//#endregion
export { disconnectGoogleCalendar_createServerFn_handler, getCalendarBriefing_createServerFn_handler, getGoogleCalendarStatus_createServerFn_handler };
