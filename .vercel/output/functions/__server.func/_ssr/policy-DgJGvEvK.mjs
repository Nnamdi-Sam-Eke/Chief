import { i as PERMISSION_ORDER } from "./types-DOZnX5bG.mjs";
// node_modules/.nitro/vite/services/ssr/assets/policy-DgJGvEvK.js
function permissionAtLeast(level, required) {
	return PERMISSION_ORDER.indexOf(level) >= PERMISSION_ORDER.indexOf(required);
}
export { permissionAtLeast as t };
