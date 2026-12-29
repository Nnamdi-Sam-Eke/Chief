const { contextBridge, ipcRenderer } = require("electron");

// Exposed as window.chief in the renderer (see src/lib/electron-bridge.ts).
// Keep it limited to UI window controls, external OAuth, and explicit
// desktop privacy settings/context.
contextBridge.exposeInMainWorld("chief", {
  openMain: () => ipcRenderer.send("open-main"),
  openDemo: () => ipcRenderer.send("open-demo"),
  closeToOrb: () => ipcRenderer.send("close-to-orb"),
  quitApp: () => ipcRenderer.send("quit-app"),
  showOrbMenu: () => ipcRenderer.send("orb-show-menu"),
  // OAuth providers block sign-in inside embedded app windows, so open the
  // flow in the user's real default browser instead.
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
});
