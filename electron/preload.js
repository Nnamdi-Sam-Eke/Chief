const { contextBridge, ipcRenderer } = require("electron");

// Exposed as window.chief in the renderer (see src/lib/electron-bridge.ts).
// Every handler in electron/main.js strictly validates sender origin, app
// allowlists, sandboxed folder boundaries, and explicit privacy flags.
contextBridge.exposeInMainWorld("chief", {
  openMain: () => ipcRenderer.send("open-main"),
  openDemo: () => ipcRenderer.send("open-demo"),
  closeToOrb: () => ipcRenderer.send("close-to-orb"),
  quitApp: () => ipcRenderer.send("quit-app"),
  showOrbMenu: () => ipcRenderer.send("orb-show-menu"),
  openExternal: (url) => ipcRenderer.send("open-external", url),
  moveBy: (dx, dy) => ipcRenderer.send("orb-move-by", dx, dy),
  moveTo: (x, y) => ipcRenderer.send("orb-move-to", x, y),
  getBounds: () => ipcRenderer.sendSync("orb-get-bounds"),
  setMousePassthrough: (passthrough) => ipcRenderer.send("orb-set-mouse-passthrough", passthrough),
  getLaunchOnStartup: () => ipcRenderer.invoke("get-launch-on-startup"),
  setLaunchOnStartup: (enabled) => ipcRenderer.invoke("set-launch-on-startup", enabled),
  getBackgroundPresence: () => ipcRenderer.invoke("get-background-presence"),
  setBackgroundPresence: (enabled) => ipcRenderer.invoke("set-background-presence", enabled),
  getScreenCaptureEnabled: () => ipcRenderer.invoke("get-screen-capture-enabled"),
  setScreenCaptureEnabled: (enabled) => ipcRenderer.invoke("set-screen-capture-enabled", enabled),
  getWindowAwarenessEnabled: () => ipcRenderer.invoke("get-window-awareness-enabled"),
  setWindowAwarenessEnabled: (enabled) => ipcRenderer.invoke("set-window-awareness-enabled", enabled),
  getActiveWindowContext: () => ipcRenderer.invoke("get-active-window-context"),
  // Desktop Hands
  getAllowedApps: () => ipcRenderer.invoke("desktop-get-allowed-apps"),
  setAllowedApps: (apps) => ipcRenderer.invoke("desktop-set-allowed-apps", apps),
  launchApp: (appId) => ipcRenderer.invoke("desktop-launch-app", appId),
  pickWorkspaceFolder: () => ipcRenderer.invoke("workspace-pick-folder"),
  getWorkspaceFolder: () => ipcRenderer.invoke("workspace-get-folder"),
  clearWorkspaceFolder: () => ipcRenderer.invoke("workspace-clear-folder"),
  listWorkspaceFiles: () => ipcRenderer.invoke("workspace-list-files"),
  readWorkspaceFile: (relPath) => ipcRenderer.invoke("workspace-read-file", relPath),
  writeWorkspaceFile: (relPath, content) => ipcRenderer.invoke("workspace-write-file", relPath, content),
  captureScreenSnapshot: () => ipcRenderer.invoke("capture-screen-snapshot"),
  // Live orb state sync & desktop Push-to-Talk hotkey
  setOrbState: (payload) => ipcRenderer.send("set-orb-state", payload),
  onOrbState: (cb) => {
    if (typeof cb !== "function") return () => {};
    const listener = (_event, payload) => cb(payload);
    ipcRenderer.on("orb-state-changed", listener);
    return () => ipcRenderer.removeListener("orb-state-changed", listener);
  },
  onVoicePtt: (cb) => {
    if (typeof cb !== "function") return () => {};
    const listener = () => cb();
    ipcRenderer.on("voice-ptt-trigger", listener);
    return () => ipcRenderer.removeListener("voice-ptt-trigger", listener);
  },
  triggerVoicePtt: () => ipcRenderer.send("trigger-voice-ptt"),
});
