import { useEffect, useRef, useState } from "react";
import { subscribeToScreenSaverWake } from "@/lib/ambient/screen-saver-events";
import { useCompanion } from "@/lib/companion/store";

const IDLE_TIMEOUT_MS = 5 * 60 * 1000;
const ACTIVITY_EVENTS = [
  "pointerdown",
  "pointermove",
  "keydown",
  "wheel",
  "touchstart",
  "input",
] as const;

export function ScreenSaver() {
  const presence = useCompanion((state) => state.presence);
  const voiceInputMode = useCompanion((state) => state.voiceInputMode);
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);
  const lastActivityAt = useRef(Date.now());
  const screenSaverRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const wake = () => {
      lastActivityAt.current = Date.now();
      activeRef.current = false;
      setActive(false);
    };
    const onActivity = (event: Event) => {
      if (activeRef.current && event.type === "pointermove") return;
      if (activeRef.current) wake();
      else lastActivityAt.current = Date.now();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") wake();
    };

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, onActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    const unsubscribeFromWake = subscribeToScreenSaverWake(wake);

    const interval = window.setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        presence !== "thinking" &&
        presence !== "speaking" &&
        voiceInputMode !== "conversation" &&
        Date.now() - lastActivityAt.current >= IDLE_TIMEOUT_MS
      ) {
        activeRef.current = true;
        setActive(true);
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, onActivity);
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubscribeFromWake();
    };
  }, [presence, voiceInputMode]);

  useEffect(() => {
    if (presence === "thinking" || presence === "speaking") {
      lastActivityAt.current = Date.now();
      activeRef.current = false;
      setActive(false);
    }
  }, [presence]);

  useEffect(() => {
    if (!active) return;

    const previousFocus = document.activeElement;
    const rootOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    screenSaverRef.current?.focus({ preventScroll: true });

    return () => {
      document.documentElement.style.overflow = rootOverflow;
      document.body.style.overflow = bodyOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [active]);

  if (!active) return null;

  return (
    <button
      ref={screenSaverRef}
      type="button"
      className="fixed inset-0 z-[100] flex h-dvh w-dvw items-center justify-center bg-screensaver p-0 outline-none focus-visible:outline-none"
      aria-label="Chief screensaver. Touch or press any key to wake."
      onPointerDown={() => {
        activeRef.current = false;
        lastActivityAt.current = Date.now();
        setActive(false);
      }}
    >
      <img
        src="/chief-orb.gif"
        alt=""
        aria-hidden="true"
        className="size-36 select-none object-contain"
        draggable={false}
      />
    </button>
  );
}
