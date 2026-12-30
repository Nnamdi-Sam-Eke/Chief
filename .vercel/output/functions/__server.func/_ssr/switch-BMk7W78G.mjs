import { o as __toESM } from "../_runtime.mjs";
import { $t as require_react, T as require_jsx_runtime, d as require_react_dom } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as isFieldsetDisabled, C as composeEventHandlers, F as getOwnerDocument, I as getOwnerWindow, N as getFieldsets, Q as useCallbackRef, T as createContextScope, V as isFormElement, _ as addFormResetListener, b as canUseDOM, d as Primitive, et as useComposedRefs, it as useLayoutEffect2$1, tt as useControllableState } from "./router-TDE2Tk4G.mjs";
import { a as cn } from "./demo-config-COBZjCE-.mjs";
// node_modules/.nitro/vite/services/ssr/assets/switch-BMk7W78G.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
var import_jsx_runtime = require_jsx_runtime();
var __defProp$5 = Object.defineProperty;
var __name$5 = (target, value) => __defProp$5(target, "name", {
	value,
	configurable: true
});
var useLayoutEffect2 = canUseDOM ? import_react.useLayoutEffect : () => {};
function useFieldsetDisabled$2(element) {
	const [isDisabled, setIsDisabled] = import_react.useState(false);
	const isCurrentlyDisabled = isFieldsetDisabled(element);
	if (isCurrentlyDisabled !== isDisabled) setIsDisabled(isCurrentlyDisabled);
	useLayoutEffect2(() => {
		const isDisabledAfterCommit = isFieldsetDisabled(element);
		if (isDisabledAfterCommit !== isDisabled) setIsDisabled(isDisabledAfterCommit);
	});
	useLayoutEffect2(() => {
		const fieldsets = getFieldsets(element);
		if (fieldsets.length === 0) return;
		const observer = new MutationObserver(() => {
			const isDisabledAfterChange = isFieldsetDisabled(element);
			if (isDisabledAfterChange !== isDisabled) setIsDisabled(isDisabledAfterChange);
		});
		for (const fieldset of fieldsets) observer.observe(fieldset, {
			attributes: true,
			attributeFilter: ["disabled"]
		});
		return () => observer.disconnect();
	}, [element, isDisabled]);
	return isDisabled;
}
__name$5(useFieldsetDisabled$2, "useFieldsetDisabled");
var __defProp$4 = Object.defineProperty;
var __name$4 = (target, value) => __defProp$4(target, "name", {
	value,
	configurable: true
});
var useSyncExternalStore = import_react[" useSyncExternalStore ".trim().toString()];
function useFieldsetDisabled$1(element) {
	return useSyncExternalStore(import_react.useCallback((onChange) => {
		const observer = new MutationObserver(onChange);
		for (const fieldset of getFieldsets(element)) observer.observe(fieldset, {
			attributes: true,
			attributeFilter: ["disabled"]
		});
		return () => observer.disconnect();
	}, [element]), () => isFieldsetDisabled(element), () => false);
}
__name$4(useFieldsetDisabled$1, "useFieldsetDisabled");
var useFieldsetDisabled = typeof import_react[" useSyncExternalStore ".trim().toString()] === "function" ? useFieldsetDisabled$1 : useFieldsetDisabled$2;
var __defProp$3 = Object.defineProperty;
var __name$3 = (target, value) => __defProp$3(target, "name", {
	value,
	configurable: true
});
function useSyncAfterFormReset(control, form, syncControl) {
	const [resetCount, setResetCount] = import_react.useState(0);
	const lastResetCountRef = import_react.useRef(0);
	const renderedResetCountRef = import_react.useRef(0);
	import_react.useEffect(() => {
		renderedResetCountRef.current = resetCount;
	}, [resetCount]);
	import_react.useEffect(() => {
		const associatedForm = (control && "current" in control ? control.current : control)?.form;
		if (!associatedForm) return;
		let timerId;
		const handleReset = /* @__PURE__ */ __name$3(() => {
			lastResetCountRef.current += 1;
			setResetCount(lastResetCountRef.current);
			queueMicrotask(syncControl);
			window.clearTimeout(timerId);
			timerId = window.setTimeout(() => {
				timerId = void 0;
				syncControl();
			});
		}, "handleReset");
		const handleSubmit = /* @__PURE__ */ __name$3(() => {
			if (!(timerId !== void 0)) return;
			import_react_dom.flushSync(() => void 0);
			if (renderedResetCountRef.current === lastResetCountRef.current) syncControl();
		}, "handleSubmit");
		const removeResetListener = addFormResetListener(associatedForm, handleReset);
		associatedForm.addEventListener("submit", handleSubmit, { capture: true });
		return () => {
			removeResetListener();
			associatedForm.removeEventListener("submit", handleSubmit, { capture: true });
			window.clearTimeout(timerId);
		};
	}, [
		control,
		form,
		syncControl
	]);
}
__name$3(useSyncAfterFormReset, "useSyncAfterFormReset");
var __defProp$2 = Object.defineProperty;
var __name$2 = (target, value) => __defProp$2(target, "name", {
	value,
	configurable: true
});
var _isHydrated = false;
function useIsHydrated() {
	const [isHydrated, setIsHydrated] = import_react.useState(_isHydrated);
	import_react.useEffect(() => {
		if (!_isHydrated) {
			_isHydrated = true;
			setIsHydrated(true);
		}
	}, []);
	return isHydrated;
}
__name$2(useIsHydrated, "useIsHydrated");
var useReactSyncExternalStore = import_react[" useSyncExternalStore ".trim().toString()];
function subscribe() {
	return () => {};
}
__name$2(subscribe, "subscribe");
function useIsHydratedModern() {
	return useReactSyncExternalStore(subscribe, () => true, () => false);
}
__name$2(useIsHydratedModern, "useIsHydratedModern");
var useIsHydrated2 = typeof useReactSyncExternalStore === "function" ? useIsHydratedModern : useIsHydrated;
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
function useSize(element) {
	const [size, setSize] = import_react.useState(void 0);
	useLayoutEffect2$1(() => {
		if (element) {
			const initialWidth = element.offsetWidth;
			const initialHeight = element.offsetHeight;
			setSize((previousSize) => {
				if (previousSize && previousSize.width === initialWidth && previousSize.height === initialHeight) return previousSize;
				return {
					width: initialWidth,
					height: initialHeight
				};
			});
			let lastWidth = initialWidth;
			let lastHeight = initialHeight;
			let rAF = 0;
			const resizeObserver = new ResizeObserver((entries) => {
				if (!Array.isArray(entries)) return;
				if (!entries.length) return;
				const entry = entries[0];
				window.cancelAnimationFrame(rAF);
				rAF = window.requestAnimationFrame(() => {
					let width;
					let height;
					if ("borderBoxSize" in entry) {
						const borderSizeEntry = entry["borderBoxSize"];
						const borderSize = Array.isArray(borderSizeEntry) ? borderSizeEntry[0] : borderSizeEntry;
						width = borderSize["inlineSize"];
						height = borderSize["blockSize"];
					} else {
						width = element.offsetWidth;
						height = element.offsetHeight;
					}
					if (width === lastWidth && height === lastHeight) return;
					lastWidth = width;
					lastHeight = height;
					setSize({
						width,
						height
					});
				});
			});
			resizeObserver.observe(element, { box: "border-box" });
			return () => {
				window.cancelAnimationFrame(rAF);
				resizeObserver.unobserve(element);
			};
		} else setSize(void 0);
	}, [element]);
	return size;
}
__name$1(useSize, "useSize");
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var SWITCH_NAME = "Switch";
var [createSwitchContext, createSwitchScope] = createContextScope(SWITCH_NAME);
var [SwitchProviderImpl, useSwitchContext] = createSwitchContext(SWITCH_NAME);
function SwitchProvider(props) {
	const { __scopeSwitch, checked: checkedProp, children, defaultChecked, disabled: disabledProp, form, name, onCheckedChange, required, value = "on", internal_do_not_use_render } = props;
	const [checked, setChecked] = useControllableState({
		prop: checkedProp,
		defaultProp: defaultChecked ?? false,
		onChange: onCheckedChange,
		caller: SWITCH_NAME
	});
	const [initialChecked] = import_react.useState(checked);
	const resetChecked = checkedProp === void 0 ? defaultChecked ?? false : initialChecked;
	const [control, setControl] = import_react.useState(null);
	const isFieldsetDisabled = useFieldsetDisabled(control);
	const disabled = disabledProp || isFieldsetDisabled;
	const [bubbleInput, setBubbleInput] = import_react.useState(null);
	const [userClick, setUserClick] = import_react.useState(null);
	const isHydrated = useIsHydrated2();
	const context = {
		checked,
		setChecked,
		disabled,
		control,
		setControl,
		name,
		form,
		value,
		userClick,
		onUserClick: setUserClick,
		required,
		resetChecked,
		isFormControl: control ? !!form || !!control.closest("form") : !isHydrated,
		bubbleInput,
		setBubbleInput
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(SwitchProviderImpl, {
		scope: __scopeSwitch,
		...context,
		children: isFunction(internal_do_not_use_render) ? internal_do_not_use_render(context) : children
	});
}
__name(SwitchProvider, "SwitchProvider");
var TRIGGER_NAME = "SwitchTrigger";
var SwitchTrigger = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SwitchTrigger2({ __scopeSwitch, onClick, ...switchProps }, forwardedRef) {
	const { control, form, value, disabled, checked, required, setControl, setChecked, onUserClick, isFormControl, bubbleInput, resetChecked } = useSwitchContext(TRIGGER_NAME, __scopeSwitch);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const handleReset = useCallbackRef(() => setChecked(resetChecked));
	import_react.useEffect(() => {
		const associatedForm = form && control ? getOwnerDocument(control).getElementById(form) : control?.form;
		if (isFormElement(associatedForm)) return addFormResetListener(associatedForm, handleReset);
	}, [
		control,
		form,
		handleReset
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.button, {
		type: "button",
		role: "switch",
		"aria-checked": checked,
		"aria-required": required,
		"data-state": getState(checked),
		"data-disabled": disabled ? "" : void 0,
		disabled,
		value,
		...switchProps,
		ref: composedRefs,
		onClick: composeEventHandlers(onClick, (event) => {
			const hasConsumerStoppedPropagation = event.isPropagationStopped();
			onUserClick({
				requestedChecked: !checked,
				hasConsumerStoppedPropagation
			});
			setChecked((prevChecked) => !prevChecked);
			if (bubbleInput && isFormControl) {
				if (!hasConsumerStoppedPropagation) event.stopPropagation();
			}
		})
	});
}, "SwitchTrigger"));
var Switch$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function Switch2(props, forwardedRef) {
	const { __scopeSwitch, name, checked, defaultChecked, required, disabled, value, onCheckedChange, form, ...switchProps } = props;
	return /* @__PURE__ */ import_jsx_runtime.jsx(SwitchProvider, {
		__scopeSwitch,
		checked,
		defaultChecked,
		disabled,
		required,
		onCheckedChange,
		name,
		form,
		value,
		internal_do_not_use_render: ({ isFormControl }) => /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(SwitchTrigger, {
			...switchProps,
			ref: forwardedRef,
			__scopeSwitch
		}), isFormControl && /* @__PURE__ */ import_jsx_runtime.jsx(SwitchBubbleInput, { __scopeSwitch })] })
	});
}, "Switch"));
var THUMB_NAME = "SwitchThumb";
var SwitchThumb = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SwitchThumb2(props, forwardedRef) {
	const { __scopeSwitch, ...thumbProps } = props;
	const context = useSwitchContext(THUMB_NAME, __scopeSwitch);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.span, {
		"data-state": getState(context.checked),
		"data-disabled": context.disabled ? "" : void 0,
		...thumbProps,
		ref: forwardedRef
	});
}, "SwitchThumb"));
var BUBBLE_INPUT_NAME = "SwitchBubbleInput";
var SwitchBubbleInput = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SwitchBubbleInput2({ __scopeSwitch, onClick, ...props }, forwardedRef) {
	const { control, userClick, checked, resetChecked, required, disabled, name, value, form, bubbleInput, setBubbleInput } = useSwitchContext(BUBBLE_INPUT_NAME, __scopeSwitch);
	const composedRefs = useComposedRefs(forwardedRef, setBubbleInput);
	const controlSize = useSize(control);
	const shouldStopClickPropagationRef = import_react.useRef(false);
	const prevCheckedRef = import_react.useRef(checked);
	const handledUserClickRef = import_react.useRef(userClick);
	const pendingUserClickRef = import_react.useRef(null);
	import_react.useEffect(() => {
		const input = bubbleInput;
		if (!input) return;
		const inputProto = getOwnerWindow(input).HTMLInputElement.prototype;
		const setChecked = Object.getOwnPropertyDescriptor(inputProto, "checked").set;
		if (!setChecked) return;
		const checkedChanged = prevCheckedRef.current !== checked;
		prevCheckedRef.current = checked;
		const isNewUserClick = userClick !== null && userClick !== handledUserClickRef.current;
		handledUserClickRef.current = userClick;
		if (isNewUserClick) {
			pendingUserClickRef.current = checkedChanged ? null : userClick;
			if (checkedChanged) setChecked.call(input, checked);
			input.dispatchEvent(new Event("click", { bubbles: !userClick.hasConsumerStoppedPropagation }));
		} else if (checkedChanged) {
			const pendingUserClick = pendingUserClickRef.current;
			pendingUserClickRef.current = null;
			const isPendingUserChange = pendingUserClick?.requestedChecked === checked;
			shouldStopClickPropagationRef.current = true;
			setChecked.call(input, checked);
			input.dispatchEvent(new Event("click", { bubbles: !(isPendingUserChange && pendingUserClick.hasConsumerStoppedPropagation) }));
			shouldStopClickPropagationRef.current = false;
		}
	}, [
		bubbleInput,
		checked,
		userClick
	]);
	useSyncAfterFormReset(bubbleInput, form, useCallbackRef(() => {
		if (bubbleInput) bubbleInput.checked = checked;
	}));
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.input, {
		type: "checkbox",
		"aria-hidden": true,
		defaultChecked: bubbleInput ? resetChecked : checked,
		required,
		disabled,
		name,
		value,
		form,
		...props,
		tabIndex: -1,
		ref: composedRefs,
		onClick: composeEventHandlers(onClick, (event) => {
			if (shouldStopClickPropagationRef.current) event.stopPropagation();
		}),
		style: {
			...props.style,
			...controlSize,
			position: "absolute",
			pointerEvents: "none",
			opacity: 0,
			margin: 0,
			transform: "translateX(-100%)"
		}
	});
}, "SwitchBubbleInput"));
function isFunction(value) {
	return typeof value === "function";
}
__name(isFunction, "isFunction");
function getState(checked) {
	return checked ? "checked" : "unchecked";
}
__name(getState, "getState");
function Switch({ className, ...props }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(Switch$1, {
		className: cn("peer inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-surface-2 shadow-[var(--shadow-border)] transition-colors duration-[var(--motion-quick)] data-[state=checked]:bg-primary", className),
		...props,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(SwitchThumb, { className: "pointer-events-none block size-5 translate-x-0.5 rounded-full bg-fg transition-transform duration-[var(--motion-quick)] data-[state=checked]:translate-x-[1.35rem] data-[state=checked]:bg-primary-fg" })
	});
}
export { Switch as t };
