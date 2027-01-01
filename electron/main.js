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
  clipboard,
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
const PTT_SHORTCUT = "CommandOrControl+Shift+Space";
const SCREEN_SHORTCUT = "CommandOrControl+Shift+S";
const MAX_CLIPBOARD_BYTES = 16 * 1024;
const MAX_CMD_OUTPUT_BYTES = 32 * 1024;
const CMD_TIMEOUT_MS = 15000;
const WORKSPACE_COMMANDS = {
  "git-status": { cmd: "git", args: ["status", "--short"], build: false },
  "git-diff": { cmd: "git", args: ["diff", "--stat"], build: false },
  "git-log": { cmd: "git", args: ["log", "-n", "8", "--oneline"], build: false },
  "git-branch": { cmd: "git", args: ["branch", "--show-current"], build: false },
  "npm-test": { cmd: process.platform === "win32" ? "npm.cmd" : "npm", args: ["test"], build: true },
  "npm-typecheck": { cmd: process.platform === "win32" ? "npm.cmd" : "npm", args: ["run", "typecheck"], build: true },
  "npm-build": { cmd: process.platform === "win32" ? "npm.cmd" : "npm", args: ["run", "build"], build: true },
};
let allowBuildCommands = false;
let wakeWordEnabled = false;
let wakeWordProcess = null;
const SHOULD_START_HIDDEN = process.argv.includes("--hidden");
const SERVER_START_TIMEOUT_MS = 60000;
const ORB_STATES = new Set(["idle", "listening", "thinking", "speaking", "mission", "alert"]);
const ORB_STATE_LABELS = {
  idle: "Ready",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
  mission: "Mission running",
  alert: "Check-in waiting",
};
const ALLOWED_APP_IDS = [
  "vscode",
  "terminal",
  "browser",
  "files",
  "notes",
  "slack",
  "spotify",
  "calculator",
  "settings",
];
const DEFAULT_ALLOWED_APPS = ["vscode", "terminal", "browser", "files", "notes"];
const MAX_WORKSPACE_FILE_BYTES = 256 * 1024;
const ALLOWED_TEXT_EXT =
  /\.(txt|md|csv|json|ya?ml|toml|js|jsx|ts|tsx|css|html|xml|log|py|go|rs|java|c|cpp|h|sql|sh)$/i;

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
let allowedApps = [...DEFAULT_ALLOWED_APPS];
let workspaceFolder = null;
let currentOrbState = { mode: "idle", label: "Ready" };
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

function sanitizeAllowedApps(input) {
  if (!Array.isArray(input)) return [...DEFAULT_ALLOWED_APPS];
  const valid = input.filter((id) => typeof id === "string" && ALLOWED_APP_IDS.includes(id));
  return [...new Set(valid)];
}

function setAllowedApps(next) {
  const sanitized = sanitizeAllowedApps(next);
  if (!writeDeviceSettings({ desktopAllowedApps: sanitized })) return allowedApps;
  allowedApps = sanitized;
  return allowedApps;
}

function resolveInsideWorkspace(rootDir, relPath) {
  if (typeof rootDir !== "string" || !rootDir || typeof relPath !== "string") return null;
  if (relPath.includes("\0") || path.isAbsolute(relPath)) return null;
  const trimmed = relPath.trim();
  if (!trimmed || trimmed.startsWith("..") || trimmed.includes("../") || trimmed.includes("..\\")) {
    return null;
  }
  try {
    const realRoot = fs.realpathSync(rootDir);
    const candidate = path.resolve(realRoot, trimmed);
    const rel = path.relative(realRoot, candidate);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
    if (fs.existsSync(candidate)) {
      const realCandidate = fs.realpathSync(candidate);
      const realRel = path.relative(realRoot, realCandidate);
      if (!realRel || realRel.startsWith("..") || path.isAbsolute(realRel)) return null;
      return realCandidate;
    }
    const parentReal = fs.realpathSync(path.dirname(candidate));
    const parentRel = path.relative(realRoot, parentReal);
    if (parentRel.startsWith("..") || path.isAbsolute(parentRel)) return null;
    return path.join(parentReal, path.basename(candidate));
  } catch {
    return null;
  }
}

function listWorkspaceFilesRecursive(rootDir, maxFiles = 120) {
  const out = [];
  let realRoot;
  try {
    realRoot = fs.realpathSync(rootDir);
  } catch {
    return out;
  }
  function walk(dir, depth) {
    if (depth > 3 || out.length >= maxFiles) return;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (out.length >= maxFiles) break;
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (entry.isFile() && ALLOWED_TEXT_EXT.test(entry.name)) {
        const rel = path.relative(realRoot, full).split(path.sep).join("/");
        out.push(rel);
      }
    }
  }
  walk(realRoot, 0);
  return out;
}

function launchCommandDetached(cmd, args) {
  return new Promise((resolve) => {
    try {
      const child = spawn(cmd, args, {
        detached: true,
        stdio: "ignore",
        windowsHide: true,
        shell: false,
      });
      let settled = false;
      child.once("error", (err) => {
        if (settled) return;
        settled = true;
        resolve({ ok: false, error: `Could not launch ${cmd}: ${err.message}` });
      });
      child.once("spawn", () => {
        if (settled) return;
        settled = true;
        child.unref();
        resolve({ ok: true });
      });
    } catch (err) {
      resolve({ ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  });
}

async function launchAllowlistedApp(rawId) {
  if (typeof rawId !== "string") return { ok: false, error: "Invalid app identifier." };
  const id = rawId.trim().toLowerCase();
  if (!ALLOWED_APP_IDS.includes(id)) {
    return { ok: false, error: `"${id}" is not in the supported desktop app catalog.` };
  }
  if (!allowedApps.includes(id)) {
    return { ok: false, error: `"${id}" is disabled. Enable it under Settings → Desktop Hands.` };
  }

  const p = process.platform;
  if (id === "browser") {
    await shell.openExternal("https://www.google.com");
    return { ok: true, message: "Opened default browser." };
  }
  if (id === "files") {
    const targetDir = workspaceFolder || app.getPath("home");
    const err = await shell.openPath(targetDir);
    return err ? { ok: false, error: err } : { ok: true, message: "Opened file manager." };
  }
  if (id === "settings") {
    if (p === "win32") return { ...(await launchCommandDetached("cmd.exe", ["/c", "start", "ms-settings:"])), message: "Opened Windows Settings." };
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "System Settings"])), message: "Opened System Settings." };
    return { ...(await launchCommandDetached("gnome-control-center", [])), message: "Opened Settings." };
  }
  if (id === "vscode") {
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "Visual Studio Code"])), message: "Launched VS Code." };
    if (p === "win32") return { ...(await launchCommandDetached("cmd.exe", ["/c", "code"])), message: "Launched VS Code." };
    return { ...(await launchCommandDetached("code", [])), message: "Launched VS Code." };
  }
  if (id === "terminal") {
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "Terminal"])), message: "Launched Terminal." };
    if (p === "win32") return { ...(await launchCommandDetached("wt.exe", [])), message: "Launched Windows Terminal." };
    return { ...(await launchCommandDetached("x-terminal-emulator", [])), message: "Launched Terminal." };
  }
  if (id === "notes") {
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "Notes"])), message: "Launched Notes." };
    if (p === "win32") return { ...(await launchCommandDetached("notepad.exe", [])), message: "Launched Notepad." };
    return { ...(await launchCommandDetached("gedit", [])), message: "Launched Notes." };
  }
  if (id === "slack") {
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "Slack"])), message: "Launched Slack." };
    if (p === "win32") return { ...(await launchCommandDetached("cmd.exe", ["/c", "start", "slack:"])), message: "Launched Slack." };
    return { ...(await launchCommandDetached("slack", [])), message: "Launched Slack." };
  }
  if (id === "spotify") {
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "Spotify"])), message: "Launched Spotify." };
    if (p === "win32") return { ...(await launchCommandDetached("cmd.exe", ["/c", "start", "spotify:"])), message: "Launched Spotify." };
    return { ...(await launchCommandDetached("spotify", [])), message: "Launched Spotify." };
  }
  if (id === "calculator") {
    if (p === "darwin") return { ...(await launchCommandDetached("open", ["-a", "Calculator"])), message: "Launched Calculator." };
    if (p === "win32") return { ...(await launchCommandDetached("calc.exe", [])), message: "Launched Calculator." };
    return { ...(await launchCommandDetached("gnome-calculator", [])), message: "Launched Calculator." };
  }
  return { ok: false, error: "Unsupported desktop app." };
}

function setOrbState(raw) {
  if (!raw || typeof raw !== "object") return;
  const mode = typeof raw.mode === "string" && ORB_STATES.has(raw.mode) ? raw.mode : "idle";
  const label =
    typeof raw.label === "string" && raw.label.trim()
      ? raw.label.trim().slice(0, 80)
      : ORB_STATE_LABELS[mode];
  currentOrbState = { mode, label };
  if (tray && !tray.isDestroyed()) {
    tray.setToolTip(`Chief · ${label} (Ctrl+Shift+C)`);
  }
  if (orbWindow && !orbWindow.isDestroyed()) {
    orbWindow.webContents.send("orb-state-changed", currentOrbState);
  }
}

function triggerVoicePtt() {
  if (isQuitting) return;
  if (!mainWindow || mainWindow.isDestroyed()) {
    openMainAtPath("/companion", { navigateIfOpen: false });
    mainWindow?.webContents.once("did-finish-load", () => {
      mainWindow?.webContents.send("voice-ptt-trigger");
    });
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
  mainWindow.webContents.send("voice-ptt-trigger");
}

function loadDeviceState() {
  const settings = readDeviceSettings();
  windowAwarenessEnabled = settings.windowAwarenessEnabled === true;
  screenCaptureEnabled = settings.screenCaptureEnabled === true;
  allowedApps = sanitizeAllowedApps(settings.desktopAllowedApps);
  workspaceFolder =
    typeof settings.workspaceFolder === "string" && fs.existsSync(settings.workspaceFolder)
      ? settings.workspaceFolder
      : null;
  backgroundPresenceEnabled =
    typeof settings.backgroundPresenceEnabled === "boolean"
      ? settings.backgroundPresenceEnabled
      : true;
  allowBuildCommands = settings.allowBuildCommands === true;
  wakeWordEnabled = settings.wakeWordEnabled === true;
  return settings;
}

function resolveWakeWordBinary() {
  const candidates = [
    process.env.CHIEF_WAKEWORD_BIN,
    path.join(__dirname, "bin", process.platform === "win32" ? "wakeword.exe" : "wakeword"),
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      const resolved = path.resolve(candidate);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) return resolved;
    } catch {
      // ignore invalid path
    }
  }
  return null;
}

function stopWakeWordHelper() {
  if (wakeWordProcess) {
    try {
      wakeWordProcess.kill();
    } catch {
      // ignore
    }
    wakeWordProcess = null;
  }
}

function syncWakeWordHelper() {
  stopWakeWordHelper();
  const bin = resolveWakeWordBinary();
  if (!wakeWordEnabled || !bin) return getWakeWordStatus();
  try {
    const child = spawn(bin, [], {
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
      shell: false,
    });
    wakeWordProcess = child;
    child.stdout?.on("data", (chunk) => {
      if (/\bWAKE\b/i.test(String(chunk))) {
        triggerVoicePtt();
      }
    });
    child.on("exit", () => {
      if (wakeWordProcess === child) wakeWordProcess = null;
    });
    child.on("error", () => {
      if (wakeWordProcess === child) wakeWordProcess = null;
    });
  } catch {
    wakeWordProcess = null;
  }
  return getWakeWordStatus();
}

function getWakeWordStatus() {
  const bin = resolveWakeWordBinary();
  if (!bin) {
    return {
      available: false,
      enabled: false,
      running: false,
      binaryPath: null,
      reason:
        "Push-to-Talk (Ctrl+Shift+Space) is active. To enable hands-free wake-word detection, place a local helper binary at electron/bin/wakeword (or set CHIEF_WAKEWORD_BIN) that prints WAKE to stdout.",
    };
  }
  return {
    available: true,
    enabled: wakeWordEnabled,
    running: Boolean(wakeWordProcess),
    binaryPath: bin,
    reason: wakeWordProcess
      ? "Local wake-word helper is listening."
      : "Local wake-word binary detected — toggle on to start hands-free listening.",
  };
}

async function capturePrimarySnapshot() {
  const sources = await desktopCapturer.getSources({
    types: ["screen"],
    thumbnailSize: { width: 1280, height: 720 },
  });
  const primaryId = String(screen.getPrimaryDisplay().id);
  const source = sources.find((c) => c.display_id === primaryId) ?? sources[0];
  if (!source || source.thumbnail.isEmpty()) {
    return { ok: false, error: "No display available to capture." };
  }
  const jpeg = source.thumbnail.toJPEG(62);
  const dataUrl = `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  if (dataUrl.length > 850000) {
    return { ok: false, error: "Screenshot exceeded size limit." };
  }
  return { ok: true, dataUrl };
}

async function triggerQuickScreenExplain() {
  if (isQuitting || !screenCaptureEnabled) return;
  try {
    const snap = await capturePrimarySnapshot();
    if (!snap.ok || !snap.dataUrl) return;
    if (!mainWindow || mainWindow.isDestroyed()) {
      openMainAtPath("/companion", { navigateIfOpen: false });
      mainWindow?.webContents.once("did-finish-load", () => {
        mainWindow?.webContents.send("quick-screen-explain", snap.dataUrl);
      });
      return;
    }
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    mainWindow.webContents.send("quick-screen-explain", snap.dataUrl);
  } catch (err) {
    console.warn("[chief-shell] Quick screen explain failed:", err);
  }
}

function runAllowlistedWorkspaceCommand(commandId) {
  return new Promise((resolve) => {
    if (!workspaceFolder) {
      resolve({ ok: false, error: "No workspace folder granted in Settings → Desktop hands." });
      return;
    }
    if (commandId === "list-scripts") {
      const pkgPath = resolveInsideWorkspace(workspaceFolder, "package.json");
      if (!pkgPath || !fs.existsSync(pkgPath)) {
        resolve({ ok: false, error: "No package.json found in the approved workspace folder." });
        return;
      }
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
        const scripts = pkg.scripts && typeof pkg.scripts === "object" ? Object.keys(pkg.scripts) : [];
        resolve({
          ok: true,
          command: "package.json scripts",
          exitCode: 0,
          output: scripts.length ? scripts.map((s) => `${s}: ${pkg.scripts[s]}`).join("\n") : "(no scripts)",
        });
      } catch (err) {
        resolve({ ok: false, error: err instanceof Error ? err.message : "Could not parse package.json." });
      }
      return;
    }

    const spec = WORKSPACE_COMMANDS[commandId];
    if (!spec) {
      resolve({ ok: false, error: `Command "${String(commandId)}" is not allowlisted.` });
      return;
    }
    if (spec.build && !allowBuildCommands) {
      resolve({
        ok: false,
        error: "Enable 'Allow test & build checks' in Settings → Desktop hands to run npm commands.",
      });
      return;
    }

    let output = "";
    let settled = false;
    const finish = (payload) => {
      if (settled) return;
      settled = true;
      resolve(payload);
    };

    try {
      const child = spawn(spec.cmd, spec.args, {
        cwd: workspaceFolder,
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
      const append = (chunk) => {
        if (output.length < MAX_CMD_OUTPUT_BYTES) {
          output += String(chunk).slice(0, MAX_CMD_OUTPUT_BYTES - output.length);
        }
      };
      child.stdout?.on("data", append);
      child.stderr?.on("data", append);
      const timer = setTimeout(() => {
        try {
          child.kill();
        } catch {
          // ignore
        }
        finish({
          ok: true,
          command: `${spec.cmd} ${spec.args.join(" ")}`,
          exitCode: null,
          output: `${output}\n[timed out after ${CMD_TIMEOUT_MS / 1000}s]`,
        });
      }, CMD_TIMEOUT_MS);

      child.on("error", (err) => {
        clearTimeout(timer);
        finish({ ok: false, error: err.message });
      });
      child.on("close", (code) => {
        clearTimeout(timer);
        finish({
          ok: true,
          command: `${spec.cmd} ${spec.args.join(" ")}`,
          exitCode: code,
          output: output.trim() || "(no output)",
        });
      });
    } catch (err) {
      finish({ ok: false, error: err instanceof Error ? err.message : "Failed to run command." });
    }
  });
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
  orbWindow.webContents.on("did-finish-load", () => {
    injectTransparency();
    orbWindow?.webContents.send("orb-state-changed", currentOrbState);
  });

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

function quoteWinArg(value) {
  if (process.platform !== "win32") return value;
  const str = String(value);
  if (!/[\s"]/.test(str)) return str;
  return `"${str.replace(/"/g, '\\"').replace(/(\\+)$/, "$1$1")}"`;
}

function buildLoginItemSettings(enabled) {
  const appPath = path.resolve(app.getAppPath());
  const args = app.isPackaged
    ? ["--hidden"]
    : [process.platform === "win32" ? quoteWinArg(appPath) : appPath, "--hidden"];
  const settings = {
    path: app.getPath("exe"),
    args,
  };
  if (enabled !== undefined) {
    settings.openAtLogin = Boolean(enabled);
    settings.openAsHidden = true;
  }
  return settings;
}

function buildLegacyWindowsLoginItemSettings(enabled) {
  if (process.platform !== "win32" || app.isPackaged) return null;
  const rawAppPath = app.getAppPath();
  const quotedAppPath = quoteWinArg(path.resolve(rawAppPath));
  if (quotedAppPath === rawAppPath) return null;
  const settings = {
    path: app.getPath("exe"),
    args: [rawAppPath, "--hidden"],
  };
  if (enabled !== undefined) {
    settings.openAtLogin = Boolean(enabled);
    settings.openAsHidden = true;
  }
  return settings;
}

function isLegacyWindowsLoginItemEnabled() {
  if (typeof app.getLoginItemSettings !== "function") return false;
  const legacyRead = buildLegacyWindowsLoginItemSettings();
  if (!legacyRead) return false;
  return Boolean(app.getLoginItemSettings(legacyRead).openAtLogin);
}

function repairLegacyWindowsLoginItem() {
  if (typeof app.setLoginItemSettings !== "function") return;
  try {
    if (isLegacyWindowsLoginItemEnabled()) {
      updateLaunchOnStartup(true);
    }
  } catch (error) {
    console.warn("[chief-shell] Could not repair legacy Windows startup entry:", error);
  }
}

function updateLaunchOnStartup(enabled) {
  if (typeof app.setLoginItemSettings !== "function") return false;

  const desired = Boolean(enabled);
  const legacyRead = buildLegacyWindowsLoginItemSettings();
  if (legacyRead && (!desired || isLegacyWindowsLoginItemEnabled())) {
    app.setLoginItemSettings(buildLegacyWindowsLoginItemSettings(false));
  }

  app.setLoginItemSettings(buildLoginItemSettings(desired));

  if (typeof app.getLoginItemSettings !== "function") return desired;
  return Boolean(app.getLoginItemSettings(buildLoginItemSettings()).openAtLogin) === desired;
}

function getLaunchOnStartup() {
  if (typeof app.getLoginItemSettings !== "function") return false;
  if (app.getLoginItemSettings(buildLoginItemSettings()).openAtLogin) return true;
  return isLegacyWindowsLoginItemEnabled();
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
    { label: "Push-to-Talk (Ctrl+Shift+Space)", click: triggerVoicePtt },
    { label: "Explain Screen (Ctrl+Shift+S)", enabled: screenCaptureEnabled, click: () => void triggerQuickScreenExplain() },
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
  repairLegacyWindowsLoginItem();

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
  const pttRegistered = globalShortcut.register(PTT_SHORTCUT, triggerVoicePtt);
  if (!pttRegistered) {
    console.warn(`[chief-shell] Could not register ${PTT_SHORTCUT} — another app may already use it.`);
  }
  const screenRegistered = globalShortcut.register(SCREEN_SHORTCUT, () => {
    void triggerQuickScreenExplain();
  });
  if (!screenRegistered) {
    console.warn(`[chief-shell] Could not register ${SCREEN_SHORTCUT} — another app may already use it.`);
  }
  syncWakeWordHelper();
  // Safe optional auto-updater hook for packaged installers when electron-updater is installed.
  if (app.isPackaged) {
    try {
      const { autoUpdater } = require("electron-updater");
      autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    } catch {
      // electron-updater is optional until configured for a release build
    }
  }

  ipcMain.on("open-main", (event) => {
    if (!isTrustedAppSender(event)) return;
    showMainWindow();
  });
  ipcMain.on("open-demo", (event) => {
    if (!isTrustedAppSender(event)) return;
    openDemo();
  });
  ipcMain.on("set-orb-state", (event, payload) => {
    if (!isTrustedAppSender(event)) return;
    setOrbState(payload);
  });
  ipcMain.on("trigger-voice-ptt", (event) => {
    if (!isTrustedAppSender(event)) return;
    triggerVoicePtt();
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

  // Desktop Hands IPC handlers
  ipcMain.handle("desktop-get-allowed-apps", (event) =>
    isTrustedAppSender(event) ? [...allowedApps] : [],
  );
  ipcMain.handle("desktop-set-allowed-apps", (event, nextApps) =>
    isTrustedAppSender(event) ? setAllowedApps(nextApps) : [...allowedApps],
  );
  ipcMain.handle("desktop-launch-app", async (event, appId) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    return launchAllowlistedApp(appId);
  });
  ipcMain.handle("workspace-pick-folder", async (event) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    const parent = mainWindow && !mainWindow.isDestroyed() ? mainWindow : undefined;
    const result = await dialog.showOpenDialog(parent, {
      title: "Select workspace folder for Chief",
      properties: ["openDirectory", "createDirectory"],
    });
    if (result.canceled || !result.filePaths[0]) {
      return { ok: true, folder: workspaceFolder };
    }
    const chosen = path.resolve(result.filePaths[0]);
    if (!writeDeviceSettings({ workspaceFolder: chosen })) {
      return { ok: false, error: "Could not save workspace folder setting." };
    }
    workspaceFolder = chosen;
    return { ok: true, folder: workspaceFolder };
  });
  ipcMain.handle("workspace-get-folder", (event) =>
    isTrustedAppSender(event) ? workspaceFolder : null,
  );
  ipcMain.handle("workspace-clear-folder", (event) => {
    if (!isTrustedAppSender(event)) return false;
    workspaceFolder = null;
    return writeDeviceSettings({ workspaceFolder: null });
  });
  ipcMain.handle("workspace-list-files", (event) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    if (!workspaceFolder) return { ok: false, root: null, files: [], error: "No workspace folder granted." };
    return { ok: true, root: workspaceFolder, files: listWorkspaceFilesRecursive(workspaceFolder) };
  });
  ipcMain.handle("workspace-read-file", (event, relPath) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    if (!workspaceFolder) return { ok: false, error: "No workspace folder granted." };
    if (!ALLOWED_TEXT_EXT.test(String(relPath || ""))) {
      return { ok: false, error: "Only text/code files are readable in the workspace folder." };
    }
    const resolved = resolveInsideWorkspace(workspaceFolder, relPath);
    if (!resolved) return { ok: false, error: "Path is outside the approved workspace folder." };
    try {
      const stat = fs.statSync(resolved);
      if (!stat.isFile() || stat.size > MAX_WORKSPACE_FILE_BYTES) {
        return { ok: false, error: "File is missing or exceeds the 256 KB limit." };
      }
      return { ok: true, path: relPath, content: fs.readFileSync(resolved, "utf8") };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Could not read file." };
    }
  });
  ipcMain.handle("workspace-write-file", (event, relPath, content) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    if (!workspaceFolder) return { ok: false, error: "No workspace folder granted." };
    if (typeof content !== "string" || Buffer.byteLength(content, "utf8") > MAX_WORKSPACE_FILE_BYTES) {
      return { ok: false, error: "Content must be UTF-8 text under 256 KB." };
    }
    if (!ALLOWED_TEXT_EXT.test(String(relPath || ""))) {
      return { ok: false, error: "Only safe text/code extensions can be written." };
    }
    const resolved = resolveInsideWorkspace(workspaceFolder, relPath);
    if (!resolved) return { ok: false, error: "Path is outside the approved workspace folder." };
    try {
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
      fs.writeFileSync(resolved, content, "utf8");
      return { ok: true, message: `Saved ${relPath} in workspace folder.` };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Could not write file." };
    }
  });
  ipcMain.handle("capture-screen-snapshot", async (event) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    if (!screenCaptureEnabled) {
      return { ok: false, error: "Screen context is disabled in Settings → Desktop Hands." };
    }
    try {
      return await capturePrimarySnapshot();
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Screen capture failed." };
    }
  });
  ipcMain.handle("workspace-run-command", async (event, commandId) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    return runAllowlistedWorkspaceCommand(String(commandId || ""));
  });
  ipcMain.handle("workspace-get-allow-build", (event) =>
    isTrustedAppSender(event) ? allowBuildCommands : false,
  );
  ipcMain.handle("workspace-set-allow-build", (event, enabled) => {
    if (!isTrustedAppSender(event) || typeof enabled !== "boolean") return allowBuildCommands;
    allowBuildCommands = enabled;
    writeDeviceSettings({ allowBuildCommands });
    return allowBuildCommands;
  });
  ipcMain.handle("clipboard-read-text", (event) => {
    if (!isTrustedAppSender(event)) return { ok: false, error: "Untrusted sender." };
    try {
      const text = clipboard.readText();
      return { ok: true, text: text.slice(0, MAX_CLIPBOARD_BYTES) };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Could not read clipboard." };
    }
  });
  ipcMain.handle("clipboard-write-text", (event, text) => {
    if (!isTrustedAppSender(event) || typeof text !== "string") return false;
    try {
      clipboard.writeText(text.slice(0, MAX_CLIPBOARD_BYTES));
      return true;
    } catch {
      return false;
    }
  });
  ipcMain.handle("wakeword-get-status", (event) =>
    isTrustedAppSender(event)
      ? getWakeWordStatus()
      : { available: false, enabled: false, running: false, reason: "Untrusted sender." },
  );
  ipcMain.handle("wakeword-set-enabled", (event, enabled) => {
    if (!isTrustedAppSender(event) || typeof enabled !== "boolean") return getWakeWordStatus();
    wakeWordEnabled = enabled;
    writeDeviceSettings({ wakeWordEnabled });
    return syncWakeWordHelper();
  });
  ipcMain.handle("get-app-version", (event) =>
    isTrustedAppSender(event) ? app.getVersion() : "unknown",
  );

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
  stopWakeWordHelper();
  flushOrbPositionSave();
  globalShortcut.unregisterAll();
  stopOwnedDevServer();
});
