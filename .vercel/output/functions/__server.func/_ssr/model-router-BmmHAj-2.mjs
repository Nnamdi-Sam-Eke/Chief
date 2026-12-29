import { t as createServerRpc } from "./createServerRpc-4IU9UdN_.mjs";
import { i as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B9u-AS0D.mjs";
import { r as listProviderStatuses } from "./model-router.server-BAuxJiT9.mjs";
// node_modules/.nitro/vite/services/ssr/assets/model-router-BmmHAj-2.js
/**
* Returns boolean configuration status for each supported AI provider.
* Never returns API keys, tokens, or internal URLs to the browser.
*/
var getModelRouterStatus_createServerFn_handler = createServerRpc({
	id: "8950127d6453d5e06d2d507617e2085df510323a4d43fb7a79098fad89e6dfae",
	name: "getModelRouterStatus",
	filename: "src/lib/ai/model-router.ts"
}, (opts) => getModelRouterStatus.__executeServer(opts));
var getModelRouterStatus = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getModelRouterStatus_createServerFn_handler, async () => {
	const providers = listProviderStatuses();
	return {
		providers,
		anyConfigured: providers.some((p) => p.configured)
	};
});
export { getModelRouterStatus_createServerFn_handler };
