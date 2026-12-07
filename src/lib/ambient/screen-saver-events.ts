export const SCREEN_SAVER_WAKE_EVENT = "chief:screensaver-wake";

const SCREEN_SAVER_CHANNEL = "chief-ambient";

export function announceScreenSaverWake() {
  window.dispatchEvent(new Event(SCREEN_SAVER_WAKE_EVENT));

  if (typeof BroadcastChannel !== "undefined" && "chief" in window) {
    const channel = new BroadcastChannel(SCREEN_SAVER_CHANNEL);
    channel.postMessage(SCREEN_SAVER_WAKE_EVENT);
    channel.close();
  }
}

export function subscribeToScreenSaverWake(onWake: () => void) {
  window.addEventListener(SCREEN_SAVER_WAKE_EVENT, onWake);

  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel(SCREEN_SAVER_CHANNEL)
      : null;
  if (channel) {
    channel.addEventListener("message", (event: MessageEvent<unknown>) => {
      if (event.data === SCREEN_SAVER_WAKE_EVENT) onWake();
    });
  }

  return () => {
    window.removeEventListener(SCREEN_SAVER_WAKE_EVENT, onWake);
    channel?.close();
  };
}
