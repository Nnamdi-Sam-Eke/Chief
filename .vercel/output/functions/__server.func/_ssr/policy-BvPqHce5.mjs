import { r as PERMISSION_ORDER } from "./types-BtN4Sy_G.mjs";
// node_modules/.nitro/vite/services/ssr/assets/policy-BvPqHce5.js
function permissionAtLeast(level, required) {
	return PERMISSION_ORDER.indexOf(level) >= PERMISSION_ORDER.indexOf(required);
}
export { permissionAtLeast as t };
