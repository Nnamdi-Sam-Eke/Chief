// Chief's desktop shell. This process owns NO application logic — Chief
// itself is the deployed/dev web app; this file just gives it a persistent
// floating presence outside a browser tab: a tray icon, an always-on-top
// transparent draggable orb window (loads /orb — see src/routes/orb.tsx in the
// main app), a full window opened on demand, and a global keyboard shortcut.
//
// CONFIGURE BEFORE RUNNING: set CHIEF_APP_URL to wherever the app is
// actually reachable — your deployed URL for real use, or
// http://localhost:3000 for local development. In unpackaged development,
// the main project server is started automatically when this URL is down.
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  globalShortcut,
  screen,
  ipcMain,
  nativeImage,
  shell,
  desktopCapturer,
  dialog,
  powerMonitor,
  session,
} = require("electron");
const { spawn, execFileSync, execFile } = require("node:child_process");
const { promisify } = require("node:util");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const execFileAsync = promisify(execFile);

const APP_URL = process.env.CHIEF_APP_URL || "https://chief-rho.vercel.app";
const APP_ORIGIN = new URL(APP_URL).origin;
const APP_ROOT = path.resolve(__dirname, "..");
const LOCAL_ORB_PATH = path.join(__dirname, "orb.html");
const LOCAL_ORB_URL = pathToFileURL(LOCAL_ORB_PATH).href;
const USE_LOCAL_ORB = process.env.CHIEF_LOCAL_ORB === "1";
// Large enough for the 96px WebGL2 orb plus its outer rotating HUD rings without clipping.
const ORB_SIZE = 148;
const GLOBAL_SHORTCUT = "CommandOrControl+Shift+C";
const SHOULD_START_HIDDEN = process.argv.includes("--hidden");
const SERVER_START_TIMEOUT_MS = 60000;

// Tiny 1x1-independent SVG -> PNG fallback icon isn't guaranteed on all builds,
// so embed a crisp 16x16 luminous ring PNG for Windows/Linux/macOS tray support.
const FALLBACK_TRAY_ICON_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAWElEQVR42mNgGAUDBfz//5+BgeE/ELMAsSgQcwIxMxAzAzELET4AasCmEajwPxAzkmIINnUYhhM1jCBL4tKIbgi2kCCWQXQNIMsQohphY3AZQEwYDQMAACvLDo7L9eC8AAAAAElFTkSuQmCC";

/** @type {BrowserWindow | null} */
let orbWindow = null;
/** @type {BrowserWindow | null} */
let mainWindow = null;
/** @type {Tray | null} */
let tray = null;
let orbReady = false;
let isQuitting = false;
let backgroundPresenceEnabled = true;
let windowAwarenessEnabled = false;
let screenCaptureEnabled = false;
let backgroundPresenceMenuItem = null;
let ownedDevServer = null;
let orbPositionSaveTimer = null;
let pendingOrbPosition = null;

function flushOrbPositionSave() {
  if (orbPositionSaveTimer) {
    clearTimeout(orbPositionSaveTimer);
    orbPositionSaveTimer = null;
  }
  if (pendingOrbPosition) {
    writeDeviceSettings({ orbX: pendingOrbPosition.x, orbY: pendingOrbPosition.y });
    pendingOrbPosition = null;
  }
}

function scheduleOrbPositionSave(pos) {
  pendingOrbPosition = pos;
  if (orbPositionSaveTimer) clearTimeout(orbPositionSaveTimer);
  orbPositionSaveTimer = setTimeout(() => {
    flushOrbPositionSave();
  }, 150);
}

function isTrustedAppSender(event) {
  try {
    const frame = event.senderFrame;
    if (!frame || frame !== event.sender.mainFrame) return false;
    if (frame.url === LOCAL_ORB_URL && isOrbSender(event)) return true;
    return new URL(frame.url).origin === APP_ORIGIN;
  } catch {
    return false;
  }
}

function isOrbSender(event) {
  return Boolean(orbWindow && !orbWindow.isDestroyed() && event.sender === orbWindow.webContents);
}

function isSafeHttpUrl(raw) {
  if (typeof raw !== "string") return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function isLocalDevelopmentTarget() {
  const target = new URL(APP_URL);
  return (
    !app.isPackaged &&
    (target.hostname === "localhost" || target.hostname === "127.0.0.1") &&
    (target.port === "3000" || target.port === "8080")
  );
}

function isAppServerReady() {
  return new Promise((resolve) => {
    const target = new URL(APP_URL);
    const transport = target.protocol === "https:" ? https : http;
    const request = transport.get(target, (response) => {
      response.resume();
      resolve((response.statusCode ?? 500) < 500);
    });
    request.setTimeout(2000, () => {
      request.destroy();
      resolve(false);
    });
    request.on("error", () => resolve(false));
  });
}

function startLocalDevServer() {
  if (process.platform === "win32") {
    ownedDevServer = spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", "npm run dev"], {
      cwd: APP_ROOT,
      detached: true,
      stdio: "ignore",
      windowsHide: true,
      shell: false,
    });
  } else {
    ownedDevServer = spawn("npm", ["run", "dev"], {
      cwd: APP_ROOT,
      detached: true,
      stdio: "ignore",
      windowsHide: true,
      shell: false,
    });
  }
  ownedDevServer.on("error", (error) => {
    console.error("[chief-shell] Could not start the local Chief server:", error);
  });
  ownedDevServer.unref();
}

function stopOwnedDevServer() {
  if (!ownedDevServer?.pid) return;
  const pid = ownedDevServer.pid;
  ownedDevServer = null;
  try {
    if (process.platform === "win32") {
      execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      process.kill(-pid, "SIGTERM");
    }
  } catch {
    // The server may already have exited.
  }
}

async function waitForAppServer() {
  if (await isAppServerReady()) return;
  if (isLocalDevelopmentTarget()) {
    console.info("[chief-shell] Starting the local Chief server before creating windows.");
    startLocalDevServer();
  }

  const deadline = Date.now() + SERVER_START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await isAppServerReady()) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Chief's app server did not become available at ${APP_URL}.`);
}

function setOrbVisible(visible) {
  if (isQuitting || !orbWindow || orbWindow.isDestroyed()) return;
  if (visible) {
    if (orbReady) orbWindow.show();
  } else {
    orbWindow.hide();
  }
}

function readDeviceSettings() {
  const settingsPath = path.join(app.getPath("userData"), "ambient-settings.json");
  let contents;
  try {
    contents = fs.readFileSync(settingsPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return {};
    console.error("[chief-shell] Could not read desktop privacy settings:", error);
    return {};
  }
  try {
    const settings = JSON.parse(contents);
    if (settings && typeof settings === "object" && !Array.isArray(settings)) return settings;
    console.error("[chief-shell] Desktop privacy settings must be a JSON object.");
  } catch (error) {
    console.error("[chief-shell] Could not parse desktop privacy settings:", error);
  }
  return {};
}

function writeDeviceSettings(patch) {
  try {
    const settingsPath = path.join(app.getPath("userData"), "ambient-settings.json");
    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    fs.writeFileSync(
      settingsPath,
      JSON.stringify({ ...readDeviceSettings(), ...patch }),
      "utf8",
    );
    return true;
  } catch (error) {
    console.error("[chief-shell] Could not save desktop privacy settings:", error);
    return false;
  }
}

function setBackgroundPresence(enabled) {
  const nextEnabled = Boolean(enabled);
  if (!writeDeviceSettings({ backgroundPresenceEnabled: nextEnabled })) return false;
  backgroundPresenceEnabled = nextEnabled;
  if (backgroundPresenceMenuItem) {
    backgroundPresenceMenuItem.checked = backgroundPresenceEnabled;
  }
  if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.isVisible()) {
    setOrbVisible(backgroundPresenceEnabled);
  }
  return true;
}

function setWindowAwarenessEnabled(enabled) {
  const nextEnabled = Boolean(enabled);
  if (!writeDeviceSettings({ windowAwarenessEnabled: nextEnabled })) return false;
  windowAwarenessEnabled = nextEnabled;
  return true;
}

function setScreenCaptureEnabled(enabled) {
  const nextEnabled = Boolean(enabled);
  if (!writeDeviceSettings({ screenCaptureEnabled: nextEnabled })) return false;
  screenCaptureEnabled = nextEnabled;
  return true;
}

function loadDeviceState() {
  const settings = readDeviceSettings();
  windowAwarenessEnabled = settings.windowAwarenessEnabled === true;
  screenCaptureEnabled = settings.screenCaptureEnabled === true;
  backgroundPresenceEnabled =
    typeof settings.backgroundPresenceEnabled === "boolean"
      ? settings.backgroundPresenceEnabled
      : true;
  return settings;
}

function clampOrbPosition(x, y) {
  const display = screen.getDisplayNearestPoint({ x: Math.round(x), y: Math.round(y) });
  const area = display.workArea;
  const maxX = area.x + area.width - ORB_SIZE;
  const maxY = area.y + area.height - ORB_SIZE;
  return {
    x: Math.round(Math.max(area.x, Math.min(maxX, x))),
    y: Math.round(Math.max(area.y, Math.min(maxY, y))),
  };
}

function getInitialOrbPosition(settings) {
  const { workArea } = screen.getPrimaryDisplay();
  const fallback = {
    x: workArea.x + workArea.width - ORB_SIZE - 20,
    y: workArea.y + workArea.height - ORB_SIZE - 20,
  };
  if (
    typeof settings?.orbX === "number" &&
    Number.isFinite(settings.orbX) &&
    typeof settings?.orbY === "number" &&
    Number.isFinite(settings.orbY)
  ) {
    return clampOrbPosition(settings.orbX, settings.orbY);
  }
  return fallback;
}

function createOrbWindow(initialSettings) {
  const pos = getInitialOrbPosition(initialSettings);
  orbReady = false;
  let loadedLocalFallback = false;
  orbWindow = new BrowserWindow({
    width: ORB_SIZE,
    height: ORB_SIZE,
    x: pos.x,
    y: pos.y,
    show: false,
    frame: false,
    transparent: true,
    thickFrame: false,
    backgroundColor: "#00000000",
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      // Mic access (if user enables wake-word) is granted strictly via
      // setPermissionRequestHandler below, never by relaxing isolation.
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });
  orbWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // Forward mouse movement so the renderer enables interaction only over the
  // orb and its HUD rings; transparent corners remain click-through.
  orbWindow.setIgnoreMouseEvents(true, { forward: true });

  const injectTransparency = () => {
    if (!orbWindow || orbWindow.isDestroyed()) return;
    void orbWindow.webContents
      .insertCSS(
        "html, body, #root, #app { background: transparent !important; background-color: transparent !important; min-height: 0 !important; overflow: hidden !important; }",
      )
      .catch(() => {});
  };
  orbWindow.webContents.on("dom-ready", injectTransparency);
  orbWindow.webContents.on("did-finish-load", injectTransparency);

  const loadLocalFallbackOrb = (reason) => {
    if (loadedLocalFallback || !orbWindow || orbWindow.isDestroyed()) return;
    loadedLocalFallback = true;
    console.warn(`[chief-shell] Using local orb fallback (${reason}).`);
    void orbWindow.loadFile(LOCAL_ORB_PATH);
  };

  orbWindow.once("ready-to-show", () => {
    orbReady = true;
    if (!isQuitting && backgroundPresenceEnabled && (!mainWindow || !mainWindow.isVisible())) {
      orbWindow?.show();
    }
  });
  orbWindow.webContents.on(
    "did-fail-load",
    (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
      if (!isMainFrame || errorCode === -3) return;
      console.error(
        `[chief-shell] Could not load orb from ${validatedURL}: ${errorDescription} (${errorCode}).`,
      );
      loadLocalFallbackOrb(`load error ${errorCode}`);
    },
  );
  orbWindow.webContents.on("render-process-gone", (_event, details) => {
    console.error(`[chief-shell] Orb renderer exited: ${details.reason}`);
    loadLocalFallbackOrb(details.reason);
  });

  if (USE_LOCAL_ORB) {
    loadedLocalFallback = true;
    void orbWindow.loadFile(LOCAL_ORB_PATH);
  } else {
    void orbWindow.loadURL(buildAppUrl("/orb"));
  }
  orbWindow.on("closed", () => {
    orbWindow = null;
    orbReady = false;
  });
  if (!backgroundPresenceEnabled) orbWindow.hide();
}

function buildAppUrl(targetPath = "/") {
  const safePath = targetPath === "/demo" || targetPath === "/orb" ? targetPath : "/";
  return new URL(safePath, APP_ORIGIN).toString();
}

function openMainAtPath(targetPath = "/", options = { navigateIfOpen: false }) {
  if (isQuitting) return;
  const targetUrl = buildAppUrl(targetPath);
  setOrbVisible(false);
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (options.navigateIfOpen && mainWindow.webContents.getURL() !== targetUrl) {
      void mainWindow.loadURL(targetUrl);
    }
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    return;
  }
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  void mainWindow.loadURL(targetUrl);
  mainWindow.on("hide", () => {
    if (!isQuitting) setOrbVisible(backgroundPresenceEnabled);
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
    if (!isQuitting) setOrbVisible(backgroundPresenceEnabled);
  });
}

function showMainWindow() {
  openMainAtPath("/", { navigateIfOpen: false });
}

function openDemo() {
  openMainAtPath("/demo", { navigateIfOpen: true });
}

/**
 * Closes and destroys the main Electron window so memory is freed while the
 * tray icon and floating orb stay running.
 */
function closeToOrb() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.close();
  }
  if (!isQuitting) {
    setOrbVisible(backgroundPresenceEnabled);
  }
}

/**
 * Closes Chief completely (orb, main window, tray, shortcut, and owned dev
 * server). Does not disable the OS login item, so Chief stays closed until the
 * user restarts/signs back in or launches it manually.
 */
function quitPermanently() {
  if (isQuitting) return;
  isQuitting = true;
  flushOrbPositionSave();
  globalShortcut.unregisterAll();
  stopOwnedDevServer();
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.destroy();
    mainWindow = null;
  }
  if (orbWindow && !orbWindow.isDestroyed()) {
    orbWindow.destroy();
    orbWindow = null;
  }
  if (tray) {
    tray.destroy();
    tray = null;
  }
  app.quit();
}

function toggleMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible() && mainWindow.isFocused()) {
    closeToOrb();
  } else {
    showMainWindow();
  }
}

function updateLaunchOnStartup(enabled) {
  if (typeof app.setLoginItemSettings !== "function") return false;

  const appPath = app.getAppPath();
  const settings = {
    openAtLogin: Boolean(enabled),
    openAsHidden: true,
    path: app.getPath("exe"),
    args: app.isPackaged ? ["--hidden"] : [appPath, "--hidden"],
  };

  app.setLoginItemSettings(settings);

  return Boolean(app.getLoginItemSettings(settings).openAtLogin) === Boolean(enabled);
}

function getLaunchOnStartup() {
  if (typeof app.getLoginItemSettings !== "function") return false;
  const appPath = app.getAppPath();
  const settings = {
    path: app.getPath("exe"),
    args: app.isPackaged ? ["--hidden"] : [appPath, "--hidden"],
  };
  return Boolean(app.getLoginItemSettings(settings).openAtLogin);
}

const ACTIVE_WINDOW_TIMEOUT_MS = 1500;

async function getForegroundAppName() {
  try {
    if (process.platform === "darwin") {
      const { stdout } = await execFileAsync(
        "osascript",
        [
          "-e",
          'tell application "System Events" to get name of first application process whose frontmost is true',
        ],
        { timeout: ACTIVE_WINDOW_TIMEOUT_MS },
      );
      return stdout.trim() || null;
    }
    if (process.platform === "win32") {
      const script = [
        "Add-Type -Name W -Namespace W -MemberDefinition '",
        '[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow();',
        '[DllImport("user32.dll")] public static extern int GetWindowThreadProcessId(System.IntPtr hWnd, out int pid);',
        "';",
        "$h = [W.W]::GetForegroundWindow(); $procId = 0;",
        "[W.W]::GetWindowThreadProcessId($h, [ref]$procId) | Out-Null;",
        "(Get-Process -Id $procId).ProcessName",
      ].join(" ");
      const { stdout } = await execFileAsync(
        "powershell.exe",
        ["-NoProfile", "-NonInteractive", "-Command", script],
        { timeout: ACTIVE_WINDOW_TIMEOUT_MS },
      );
      return stdout.trim() || null;
    }
    return null;
  } catch {
    return null;
  }
}

function buildShellMenu() {
  const menu = Menu.buildFromTemplate([
    { label: "Open Chief (Ctrl+Shift+C)", click: showMainWindow },
    { label: "Open Guest Demo", click: openDemo },
    {
      label: "Close to Orb",
      enabled: Boolean(mainWindow && !mainWindow.isDestroyed()),
      click: closeToOrb,
    },
    { type: "separator" },
    {
      label: "Launch on startup",
      type: "checkbox",
      checked: getLaunchOnStartup(),
      click: (item) => {
        updateLaunchOnStartup(item.checked);
      },
    },
    {
      label: "Background presence",
      type: "checkbox",
      checked: backgroundPresenceEnabled,
      click: (item) => setBackgroundPresence(item.checked),
      id: "background-presence",
    },
    { type: "separator" },
    { label: "Quit Chief (until restart)", click: quitPermanently },
  ]);
  backgroundPresenceMenuItem = menu.getMenuItemById("background-presence");
  return menu;
}

function createTrayIcon() {
  const iconPath = path.join(__dirname, "icon.png");
  if (fs.existsSync(iconPath)) {
    const fileIcon = nativeImage.createFromPath(iconPath);
    if (!fileIcon.isEmpty()) return fileIcon;
  }
  if (process.platform === "darwin") {
    const macIcon = nativeImage.createFromNamedImage("NSStatusAvailable", [16, 16]);
    if (!macIcon.isEmpty()) return macIcon;
  }
  return nativeImage.createFromDataURL(FALLBACK_TRAY_ICON_DATA_URL);
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip("Chief (Ctrl+Shift+C)");
  tray.setContextMenu(buildShellMenu());
  tray.on("click", toggleMainWindow);
  tray.on("right-click", () => {
    tray?.popUpContextMenu(buildShellMenu());
  });
}

// Enforce a single running instance so launching Chief again focuses the
// existing window instead of creating duplicate orbs or shortcut conflicts.
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    showMainWindow();
  });
}

app.whenReady().then(async () => {
  if (!gotSingleInstanceLock) return;

  const initialSettings = loadDeviceState();

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    let trustedApp = false;
    try {
      trustedApp = new URL(webContents.getURL()).origin === APP_ORIGIN;
    } catch {
      trustedApp = false;
    }
    callback(
      trustedApp &&
        (permission === "media" || permission === "notifications" || permission === "display-capture"),
    );
  });

  session.defaultSession.setDisplayMediaRequestHandler(async (request, callback) => {
    const respond = (streams) => {
      try {
        callback(streams);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`[chief-shell] Display capture was denied: ${message}`);
      }
    };

    if (
      !screenCaptureEnabled ||
      !request.videoRequested ||
      request.securityOrigin !== APP_ORIGIN
    ) {
      respond({});
      return;
    }

    let source;
    try {
      const sources = await desktopCapturer.getSources({ types: ["screen"] });
      const primaryId = String(screen.getPrimaryDisplay().id);
      source = sources.find((candidate) => candidate.display_id === primaryId) ?? sources[0];
    } catch (error) {
      console.error("[chief-shell] Could not capture the requested screen:", error);
    }
    respond(source ? { video: source } : {});
  });

  try {
    await waitForAppServer();
  } catch (error) {
    stopOwnedDevServer();
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[chief-shell] ${message}`);
    dialog.showErrorBox("Chief could not start", message);
    app.quit();
    return;
  }

  createTray();
  createOrbWindow(initialSettings);

  const registered = globalShortcut.register(GLOBAL_SHORTCUT, toggleMainWindow);
  if (!registered) {
    console.warn(`[chief-shell] Could not register ${GLOBAL_SHORTCUT} — another app may already use it.`);
  }

  ipcMain.on("open-main", (event) => {
    if (!isTrustedAppSender(event)) return;
    showMainWindow();
  });
  ipcMain.on("open-demo", (event) => {
    if (!isTrustedAppSender(event)) return;
    openDemo();
  });
  ipcMain.on("close-to-orb", (event) => {
    if (!isTrustedAppSender(event)) return;
    closeToOrb();
  });
  ipcMain.on("quit-app", (event) => {
    if (!isTrustedAppSender(event)) return;
    quitPermanently();
  });
  ipcMain.on("orb-show-menu", (event) => {
    if (!isTrustedAppSender(event) || !isOrbSender(event) || !orbWindow) return;
    buildShellMenu().popup({ window: orbWindow });
  });
  ipcMain.on("open-external", (event, url) => {
    if (!isTrustedAppSender(event)) return;
    const safeUrl = isSafeHttpUrl(url);
    if (safeUrl) {
      void shell.openExternal(safeUrl);
    }
  });
  ipcMain.on("orb-move-by", (event, dx, dy) => {
    if (!isTrustedAppSender(event) || !isOrbSender(event) || !orbWindow) return;
    if (typeof dx !== "number" || typeof dy !== "number" || !Number.isFinite(dx) || !Number.isFinite(dy)) {
      return;
    }
    const [x, y] = orbWindow.getPosition();
    const next = clampOrbPosition(x + dx, y + dy);
    orbWindow.setPosition(next.x, next.y);
    scheduleOrbPositionSave(next);
  });
  ipcMain.on("orb-move-to", (event, x, y) => {
    if (!isTrustedAppSender(event) || !isOrbSender(event) || !orbWindow) return;
    if (typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Number.isFinite(y)) {
      return;
    }
    const next = clampOrbPosition(x, y);
    orbWindow.setPosition(next.x, next.y);
    scheduleOrbPositionSave(next);
  });
  ipcMain.on("orb-set-mouse-passthrough", (event, passthrough) => {
    if (!isTrustedAppSender(event) || !isOrbSender(event) || !orbWindow) return;
    orbWindow.setIgnoreMouseEvents(Boolean(passthrough), { forward: true });
  });
  ipcMain.on("orb-get-bounds", (event) => {
    if (!isTrustedAppSender(event) || !isOrbSender(event) || !orbWindow) {
      event.returnValue = { x: 0, y: 0, width: ORB_SIZE, height: ORB_SIZE };
      return;
    }
    const { x, y, width, height } = orbWindow.getBounds();
    event.returnValue = { x, y, width, height };
  });

  ipcMain.handle("get-launch-on-startup", (event) =>
    isTrustedAppSender(event) ? getLaunchOnStartup() : false,
  );
  ipcMain.handle("set-launch-on-startup", (event, enabled) =>
    isTrustedAppSender(event) && typeof enabled === "boolean" ? updateLaunchOnStartup(enabled) : false,
  );
  ipcMain.handle("get-background-presence", (event) =>
    isTrustedAppSender(event) ? backgroundPresenceEnabled : false,
  );
  ipcMain.handle("set-background-presence", (event, enabled) =>
    isTrustedAppSender(event) && typeof enabled === "boolean" ? setBackgroundPresence(enabled) : false,
  );
  ipcMain.handle("get-screen-capture-enabled", (event) =>
    isTrustedAppSender(event) && screenCaptureEnabled,
  );
  ipcMain.handle("set-screen-capture-enabled", (event, enabled) =>
    isTrustedAppSender(event) && typeof enabled === "boolean" && setScreenCaptureEnabled(enabled),
  );
  ipcMain.handle("get-window-awareness-enabled", (event) =>
    isTrustedAppSender(event) && windowAwarenessEnabled,
  );
  ipcMain.handle("set-window-awareness-enabled", (event, enabled) =>
    isTrustedAppSender(event) && typeof enabled === "boolean" && setWindowAwarenessEnabled(enabled),
  );
  ipcMain.handle("get-active-window-context", async (event) => {
    if (!isTrustedAppSender(event) || !windowAwarenessEnabled) return null;
    const idleSeconds = powerMonitor.getSystemIdleTime();
    const appName = await getForegroundAppName();
    return { appName, idleSeconds };
  });

  if (SHOULD_START_HIDDEN) {
    setOrbVisible(backgroundPresenceEnabled);
  }

  app.on("activate", () => {
    if (!isQuitting && BrowserWindow.getAllWindows().length === 0) createOrbWindow(readDeviceSettings());
  });
});

app.on("before-quit", () => {
  isQuitting = true;
});

// Stay running in the tray/orb unless quitting permanently.
app.on("window-all-closed", (event) => {
  if (!isQuitting) {
    event.preventDefault();
  }
});

app.on("will-quit", () => {
  isQuitting = true;
  flushOrbPositionSave();
  globalShortcut.unregisterAll();
  stopOwnedDevServer();
});
