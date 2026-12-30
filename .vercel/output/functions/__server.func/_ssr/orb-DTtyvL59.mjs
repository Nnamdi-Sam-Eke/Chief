import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { $ as useCompanion, g as WakeWordListener, l as PresenceOrb } from "./router-BTXWSBjY.mjs";
// node_modules/.nitro/vite/services/ssr/assets/orb-DTtyvL59.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OrbPage() {
	const presence = useCompanion((s) => s.presence);
	const [liveState, setLiveState] = import_react.useState(null);
	const [browserOffset, setBrowserOffset] = import_react.useState({
		x: 0,
		y: 0
	});
	const dragRef = import_react.useRef(null);
	const suppressClickRef = import_react.useRef(false);
	const orbRef = import_react.useRef(null);
	const setPassthroughForPosition = (clientX, clientY) => {
		if (!window.chief || dragRef.current) return;
		const orb = orbRef.current;
		if (!orb) return;
		const bounds = orb.getBoundingClientRect();
		const radius = Math.min(bounds.width, bounds.height) / 2 * 1.18;
		const centerX = bounds.left + bounds.width / 2;
		const centerY = bounds.top + bounds.height / 2;
		const overOrb = (clientX - centerX) ** 2 + (clientY - centerY) ** 2 <= radius ** 2;
		window.chief.setMousePassthrough(!overOrb);
	};
	import_react.useLayoutEffect(() => {
		const html = document.documentElement;
		const body = document.body;
		const prevHtml = html.style.background;
		const prevBody = body.style.background;
		html.classList.add("orb-document");
		body.classList.add("orb-document");
		html.style.background = "transparent";
		body.style.background = "transparent";
		return () => {
			html.classList.remove("orb-document");
			body.classList.remove("orb-document");
			html.style.background = prevHtml;
			body.style.background = prevBody;
		};
	}, []);
	import_react.useEffect(() => {
		if (!window.chief?.onOrbState) return;
		return window.chief.onOrbState((payload) => {
			if (payload && payload.mode) setLiveState({
				mode: payload.mode,
				label: payload.label
			});
		});
	}, []);
	const effectiveMode = liveState?.mode ?? presence;
	const statusLabel = liveState?.label ? ` · ${liveState.label}` : "";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex h-dvh w-dvw items-center justify-center overflow-hidden bg-transparent select-none",
		onMouseMove: (event) => {
			setPassthroughForPosition(event.clientX, event.clientY);
		},
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(WakeWordListener, {}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
			ref: orbRef,
			type: "button",
			style: browserOffset.x !== 0 || browserOffset.y !== 0 ? { transform: `translate3d(${browserOffset.x}px, ${browserOffset.y}px, 0)` } : void 0,
			onClick: () => {
				if (suppressClickRef.current) {
					suppressClickRef.current = false;
					return;
				}
				if (window.chief) window.chief.openMain();
				else window.location.href = "/";
			},
			onContextMenu: (event) => {
				if (!window.chief) return;
				event.preventDefault();
				window.chief.setMousePassthrough(false);
				window.chief.showOrbMenu();
			},
			onPointerDown: (event) => {
				if (event.button !== 0) return;
				suppressClickRef.current = false;
				if (window.chief) {
					const bounds = window.chief.getBounds();
					dragRef.current = {
						startScreenX: event.screenX,
						startScreenY: event.screenY,
						startX: bounds.x,
						startY: bounds.y,
						moved: false,
						electron: true
					};
					window.chief.setMousePassthrough(false);
				} else dragRef.current = {
					startScreenX: event.screenX,
					startScreenY: event.screenY,
					startX: browserOffset.x,
					startY: browserOffset.y,
					moved: false,
					electron: false
				};
				event.currentTarget.setPointerCapture(event.pointerId);
			},
			onPointerMove: (event) => {
				const drag = dragRef.current;
				if (!drag) return;
				const deltaX = event.screenX - drag.startScreenX;
				const deltaY = event.screenY - drag.startScreenY;
				if (Math.hypot(deltaX, deltaY) > 4) drag.moved = true;
				if (drag.electron && window.chief) window.chief.moveTo(drag.startX + deltaX, drag.startY + deltaY);
				else setBrowserOffset({
					x: drag.startX + deltaX,
					y: drag.startY + deltaY
				});
			},
			onPointerUp: (event) => {
				const drag = dragRef.current;
				if (!drag) return;
				suppressClickRef.current = drag.moved;
				if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
				dragRef.current = null;
				if (drag.electron) setPassthroughForPosition(event.clientX, event.clientY);
			},
			onPointerCancel: () => {
				const drag = dragRef.current;
				if (!drag) return;
				if (drag.electron && window.chief) window.chief.setMousePassthrough(true);
				dragRef.current = null;
				suppressClickRef.current = false;
			},
			className: "cursor-grab touch-none border-none bg-transparent p-2 active:cursor-grabbing focus:outline-none",
			"aria-label": `Open Chief${statusLabel} (drag to move, right-click for menu)`,
			title: `Chief${statusLabel} · Drag to move · Click to open (Ctrl+Shift+C) · Right-click for menu`,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(PresenceOrb, {
				state: presence,
				mode: effectiveMode,
				size: "lg",
				showHudRings: true,
				audioReactive: false,
				className: "size-24"
			})
		})]
	});
}
export { OrbPage as component };
