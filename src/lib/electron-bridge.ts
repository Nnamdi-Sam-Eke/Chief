import type { OrbDisplayMode, OrbStatePayload } from "@/lib/companion/types";

export const DESKTOP_APP_CATALOG = [
  { id: "vscode", label: "VS Code" },
  { id: "terminal", label: "Terminal" },
  { id: "browser", label: "Browser" },
  { id: "files", label: "Files / Finder" },
  { id: "notes", label: "Notes" },
  { id: "slack", label: "Slack" },
  { id: "spotify", label: "Spotify" },
  { id: "calculator", label: "Calculator" },
  { id: "settings", label: "System Settings" },
] as const;

export type DesktopAppId = (typeof DESKTOP_APP_CATALOG)[number]["id"];

export const WORKSPACE_COMMAND_CATALOG = [
  { id: "git-status", label: "git status", readOnly: true },
  { id: "git-diff", label: "git diff --stat", readOnly: true },
  { id: "git-log", label: "git log -n 8", readOnly: true },
  { id: "git-branch", label: "git branch", readOnly: true },
  { id: "list-scripts", label: "package.json scripts", readOnly: true },
  { id: "npm-test", label: "npm test", readOnly: false },
  { id: "npm-typecheck", label: "npm run typecheck", readOnly: false },
  { id: "npm-build", label: "npm run build", readOnly: false },
] as const;

export type WorkspaceCommandId = (typeof WORKSPACE_COMMAND_CATALOG)[number]["id"];

export interface DesktopActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export interface WorkspaceCommandResult {
  ok: boolean;
  command?: string;
  exitCode?: number | null;
  output?: string;
  error?: string;
}

export interface WakeWordStatus {
  available: boolean;
  enabled: boolean;
  running: boolean;
  binaryPath?: string | null;
  reason: string;
}

export interface DesktopWorkspaceFileList {
  ok: boolean;
  root?: string | null;
  files?: string[];
  error?: string;
}

export interface DesktopWorkspaceFileRead {
  ok: boolean;
  path?: string;
  content?: string;
  error?: string;
}

export interface DesktopSnapshotResult {
  ok: boolean;
  dataUrl?: string;
  error?: string;
}

// window.chief is injected by the Electron shell's preload script
// (electron/preload.js) — undefined in a normal browser tab.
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
      getActiveWindowContext: () => Promise<{
        appName: string | null;
        idleSeconds: number;
      } | null>;
      // Desktop Hands (allowlisted apps, user-granted folder, safe commands, clipboard, screenshot)
      getAllowedApps: () => Promise<DesktopAppId[]>;
      setAllowedApps: (apps: DesktopAppId[]) => Promise<DesktopAppId[]>;
      launchApp: (appId: string) => Promise<DesktopActionResult>;
      pickWorkspaceFolder: () => Promise<{ ok: boolean; folder?: string | null; error?: string }>;
      getWorkspaceFolder: () => Promise<string | null>;
      clearWorkspaceFolder: () => Promise<boolean>;
      listWorkspaceFiles: () => Promise<DesktopWorkspaceFileList>;
      readWorkspaceFile: (relPath: string) => Promise<DesktopWorkspaceFileRead>;
      writeWorkspaceFile: (relPath: string, content: string) => Promise<DesktopActionResult>;
      runWorkspaceCommand?: (commandId: WorkspaceCommandId) => Promise<WorkspaceCommandResult>;
      getAllowBuildCommands?: () => Promise<boolean>;
      setAllowBuildCommands?: (enabled: boolean) => Promise<boolean>;
      readClipboardText?: () => Promise<{ ok: boolean; text?: string; error?: string }>;
      writeClipboardText?: (text: string) => Promise<boolean>;
      captureScreenSnapshot: () => Promise<DesktopSnapshotResult>;
      // Optional native wake-word binary bridge
      getWakeWordStatus?: () => Promise<WakeWordStatus>;
      setWakeWordEnabled?: (enabled: boolean) => Promise<WakeWordStatus>;
      getAppVersion?: () => Promise<string>;
      // Live Orb state sync, Push-to-Talk & quick screen explain hotkeys
      setOrbState: (payload: OrbStatePayload) => void;
      onOrbState?: (cb: (payload: { mode: OrbDisplayMode; label?: string }) => void) => () => void;
      onVoicePtt?: (cb: () => void) => () => void;
      triggerVoicePtt?: () => void;
      onQuickScreenExplain?: (cb: (dataUrl: string) => void) => () => void;
    };
  }
}

/** True when running inside the Electron shell, false in any normal browser tab. */
export function isElectronRuntime(): boolean {
  return typeof window !== "undefined" && Boolean(window.chief);
}
