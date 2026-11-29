import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { E as cn } from "./router-Bfx0FRCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/progress-fQS0Vn-v.js
var import_jsx_runtime = require_jsx_runtime();
function Progress({ value, className }) {
	const v = Math.max(0, Math.min(100, value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("h-1 w-full overflow-hidden rounded-full bg-surface-2", className),
		role: "progressbar",
		"aria-valuenow": v,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-full bg-primary transition-[width] duration-[var(--motion-fast)] ease-[var(--ease-out)]",
			style: { width: `${v}%` }
		})
	});
}
//#endregion
export { Progress as t };
