import { create } from "zustand";

const STORAGE_KEY = "chief:browser-desktop-mode";
const ORB_POS_KEY = "chief:browser-orb-pos";

interface OrbPosition {
  x: number;
  y: number;
}

function readBool(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeBool(key: string, value: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (value) window.localStorage.setItem(key, "1");
    else window.localStorage.removeItem(key);
  } catch {
    // ignore storage failures
  }
}

function readPos(): OrbPosition | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ORB_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OrbPosition>;
    if (typeof parsed.x === "number" && typeof parsed.y === "number") {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // ignore
  }
  return null;
}

function writePos(pos: OrbPosition) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ORB_POS_KEY, JSON.stringify(pos));
  } catch {
    // ignore
  }
}

interface DesktopModeState {
  enabled: boolean;
  orbOnly: boolean;
  pos: OrbPosition | null;
  hydrate: () => void;
  setEnabled: (enabled: boolean) => void;
  setOrbOnly: (orbOnly: boolean) => void;
  toggleOrbOnly: () => void;
  setPos: (pos: OrbPosition) => void;
}

/**
 * Browser-side Desktop Mode state so web users can enjoy Chief's floating
 * draggable WebGL2 orb HUD and ambient orb-only view (matching the Electron
 * desktop shell) directly in any browser tab.
 */
export const useDesktopMode = create<DesktopModeState>((set) => ({
  enabled: false,
  orbOnly: false,
  pos: null,
  hydrate: () => set({ enabled: readBool(STORAGE_KEY), pos: readPos() }),
  setEnabled: (enabled) => {
    writeBool(STORAGE_KEY, enabled);
    set(enabled ? { enabled: true } : { enabled: false, orbOnly: false });
  },
  setOrbOnly: (orbOnly) => {
    if (orbOnly) writeBool(STORAGE_KEY, true);
    set(orbOnly ? { enabled: true, orbOnly: true } : { orbOnly: false });
  },
  toggleOrbOnly: () =>
    set((s) => {
      const next = !s.orbOnly;
      if (next) writeBool(STORAGE_KEY, true);
      return next ? { enabled: true, orbOnly: true } : { orbOnly: false };
    }),
  setPos: (pos) => {
    writePos(pos);
    set({ pos });
  },
}));

export function enableBrowserDesktopMode(orbOnly = false) {
  writeBool(STORAGE_KEY, true);
  useDesktopMode.setState({ enabled: true, orbOnly });
}
