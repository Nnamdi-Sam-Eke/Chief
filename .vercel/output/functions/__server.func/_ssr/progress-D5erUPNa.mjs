import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as cn } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/progress-D5erUPNa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Progress({ value, className }) {
	const v = Math.max(0, Math.min(100, value));
	const [display, setDisplay] = import_react.useState(0);
	import_react.useEffect(() => {
		const frame = requestAnimationFrame(() => setDisplay(v));
		return () => cancelAnimationFrame(frame);
	}, [v]);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: cn("h-1 w-full overflow-hidden rounded-full bg-surface-2", className),
		role: "progressbar",
		"aria-valuenow": v,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "h-full rounded-full bg-primary transition-[width] duration-700 ease-[var(--ease-out)]",
			style: { width: `${display}%` }
		})
	});
}
export { Progress as t };
