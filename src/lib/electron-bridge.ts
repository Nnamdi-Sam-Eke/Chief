// window.chief is injected by the Electron shell's preload script
// (electron/preload.js) — undefined in a normal browser tab. Declared here
// as the one canonical spot rather than duplicated per file that touches it.
declare global {
  interface Window {
    chief?: {
      openMain: () => void;
      openDemo: () => void;
      closeToOrb: () => void;
      quitApp: () => void;
      showOrbMenu: () => void;
      openExternal: (url: string) => void;
      moveTo: (x: number, y: number) => void;
      getBounds: () => { x: number; y: number; width: number; height: number };
      setMousePassthrough: (passthrough: boolean) => void;
      getLaunchOnStartup: () => Promise<boolean>;
      setLaunchOnStartup: (enabled: boolean) => Promise<boolean>;
      getBackgroundPresence: () => Promise<boolean>;
      setBackgroundPresence: (enabled: boolean) => Promise<boolean>;
      getScreenCaptureEnabled: () => Promise<boolean>;
      setScreenCaptureEnabled: (enabled: boolean) => Promise<boolean>;
      getWindowAwarenessEnabled: () => Promise<boolean>;
      setWindowAwarenessEnabled: (enabled: boolean) => Promise<boolean>;
      /**
       * Best-effort, OS-level only: the foreground app's name and how long
       * the user has been idle. Never a window title, never page/document
       * contents, never a screenshot. `appName` is null when the platform
       * has no supported way to read it (main.js currently supports macOS
       * and Windows; Linux falls back to idle-time only).
       */
      getActiveWindowContext: () => Promise<{
        appName: string | null;
        idleSeconds: number;
      } | null>;
    };
  }
}

/** True when running inside the Electron shell, false in any normal browser tab. */
export function isElectronRuntime(): boolean {
  return typeof window !== "undefined" && Boolean(window.chief);
}
