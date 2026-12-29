import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B9u-AS0D.mjs";
import { D as createSsrRpc } from "./router-Bm2ghBHO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/google-oauth-CRJHQ3ii.js
/**
* Returns boolean configuration status for each supported AI provider.
* Never returns API keys, tokens, or internal URLs to the browser.
*/
var getModelRouterStatus = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8950127d6453d5e06d2d507617e2085df510323a4d43fb7a79098fad89e6dfae"));
var getGoogleCalendarStatus = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("048e8789dd53c633a2d8c0baf481d3ed1855191d5394840a8b77d79bef11aec8"));
var getCalendarBriefing = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e4dddaf3210233eb4534aaac66e92d5f684b5b2d3c5f93a981f9cac331df0d83"));
var disconnectGoogleCalendar = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f2de903732c2e7f5054b721d469f472d88d4e14def0b9ed4a0c57babb1212f9f"));
export { getModelRouterStatus as i, getCalendarBriefing as n, getGoogleCalendarStatus as r, disconnectGoogleCalendar as t };
