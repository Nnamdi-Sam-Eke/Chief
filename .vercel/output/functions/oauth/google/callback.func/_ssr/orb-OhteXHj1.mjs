import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { T as useCompanion, c as WakeWordListener, m as PresenceOrb } from "./router-Bfx0FRCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/orb-OhteXHj1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OrbPage() {
	const presence = useCompanion((s) => s.presence);
	const dragRef = (0, import_react.useRef)(null);
	const suppressClickRef = (0, import_react.useRef)(false);
	const orbRef = (0, import_react.useRef)(null);
	const setPassthroughForPosition = (clientX, clientY) => {
		if (!window.chief || dragRef.current) return;
		const orb = orbRef.current;
		if (!orb) return;
		const bounds = orb.getBoundingClientRect();
		const radius = Math.min(bounds.width, bounds.height) / 2;
		const centerX = bounds.left + bounds.width / 2;
		const centerY = bounds.top + bounds.height / 2;
		const overOrb = (clientX - centerX) ** 2 + (clientY - centerY) ** 2 <= radius ** 2;
		window.chief.setMousePassthrough(!overOrb);
	};
	(0, import_react.useEffect)(() => {
		const { style } = document.documentElement;
		const bodyStyle = document.body.style;
		const prevHtml = style.background;
		const prevBody = bodyStyle.background;
		style.background = "transparent";
		bodyStyle.background = "transparent";
		return () => {
			style.background = prevHtml;
			bodyStyle.background = prevBody;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh w-dvw items-center justify-center bg-transparent",
		onMouseMove: (event) => {
			setPassthroughForPosition(event.clientX, event.clientY);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WakeWordListener, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			ref: orbRef,
			type: "button",
			onClick: () => {
				if (suppressClickRef.current) {
					suppressClickRef.current = false;
					return;
				}
				if (window.chief) window.chief.openMain();
				else window.location.href = "/";
			},
			onPointerDown: (event) => {
				if (!window.chief) return;
				suppressClickRef.current = false;
				const bounds = window.chief.getBounds();
				dragRef.current = {
					startScreenX: event.screenX,
					startScreenY: event.screenY,
					startWindowX: bounds.x,
					startWindowY: bounds.y,
					moved: false
				};
				window.chief.setMousePassthrough(false);
				event.currentTarget.setPointerCapture(event.pointerId);
			},
			onPointerMove: (event) => {
				const drag = dragRef.current;
				if (!drag || !window.chief) return;
				const deltaX = event.screenX - drag.startScreenX;
				const deltaY = event.screenY - drag.startScreenY;
				if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) drag.moved = true;
				window.chief.moveTo(drag.startWindowX + deltaX, drag.startWindowY + deltaY);
			},
			onPointerUp: (event) => {
				const drag = dragRef.current;
				if (!drag || !window.chief) return;
				suppressClickRef.current = drag.moved;
				event.currentTarget.releasePointerCapture(event.pointerId);
				dragRef.current = null;
				setPassthroughForPosition(event.clientX, event.clientY);
			},
			onPointerCancel: () => {
				if (!dragRef.current || !window.chief) return;
				window.chief.setMousePassthrough(true);
				dragRef.current = null;
				suppressClickRef.current = false;
			},
			className: "cursor-grab border-none bg-transparent p-0 active:cursor-grabbing",
			"aria-label": "Open Chief",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceOrb, {
				state: presence,
				className: "size-16"
			})
		})]
	});
}
//#endregion
export { OrbPage as component };
