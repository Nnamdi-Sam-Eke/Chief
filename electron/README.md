# Chief desktop shell

A thin Electron wrapper — no UI logic of its own. It loads the real Chief web
app (your dev server or your deployed URL) into two places:

- an always-on-top, frameless, transparent, draggable **orb window** (loads `/orb`)
- a normal **main window** (loads `/`), opened on demand

and adds what a browser tab can't: a tray icon, staying alive after you close
the window, a global keyboard shortcut (`Ctrl+Shift+C` / `Cmd+Shift+C`),
position persistence for the floating orb, and clean separate commands to
**Close to Orb** or **Quit Chief (until restart)**.

## Run it

```
cd electron
npm install
CHIEF_APP_URL=http://localhost:3000 npm start   # starts local `npm run dev` when needed
# or, against your deployed app:
CHIEF_APP_URL=https://your-deployed-url.vercel.app npm start
```

In an unpackaged development run, Electron accepts localhost ports `3000` and
`8080` and automatically starts the main project's `npm run dev` command if it
is unavailable. A packaged app should use a deployed `CHIEF_APP_URL`.

## Controls

- **Orb**: runs Chief's WebGL2 Neural Orb HUD autonomously (smooth plasma &
  rotating rings, no audio reaction). Its glow and ring color reflect Chief's
  live state (`idle`, `listening`, `thinking`, `speaking`, `mission`, `alert`).
  Drag anywhere to reposition (position is remembered across restarts). Click to
  open the main app. Right-click for the quick menu.
- **Ctrl+Shift+C (Cmd+Shift+C on macOS)**: opens/focuses Chief on the desktop,
  or closes back to the orb if Chief is already focused.
- **Ctrl+Shift+Space (Cmd+Shift+Space on macOS)**: global Push-to-Talk voice
  command with instant TTS barge-in. Records your clip, transcribes via Chief's
  server-side Whisper route, speaks the answer, and animates the orb live.
- **Ctrl+Shift+S (Cmd+Shift+S on macOS)**: global **Explain Screen** shortcut.
  When Screen Context is enabled in Settings, captures a one-shot primary display
  snapshot, opens Chief to Talk, and attaches it with `"What's on my screen?"`
  ready to send.
- **Optional native wake-word helper**: Electron looks for an executable at
  `electron/bin/wakeword` (or `wakeword.exe` on Windows, or `CHIEF_WAKEWORD_BIN`)
  that listens locally and prints `WAKE` on its own line to `stdout` whenever the
  wake phrase is detected. Each line triggers Push-to-Talk automatically. When no
  binary is installed, **Settings → Desktop hands** reports that honestly and
  Push-to-Talk (`Ctrl+Shift+Space`) remains active.
- **Desktop Hands** (configured in **Settings → Desktop hands**): allowlisted OS
  app launcher (`vscode`, `terminal`, `browser`, `files`, `notes`, `slack`,
  `spotify`, `calculator`, `settings`), a single user-granted workspace folder
  for read/write text files, **safe workspace commands** (`git status`,
  `git diff --stat`, `git log -n 8`, `git branch`, `package.json scripts`, plus
  opt-in `npm test`, `npm run typecheck`, `npm run build` with `shell: false`,
  15s timeout, 32 KB output cap), user-initiated **clipboard assist** (16 KB
  cap), and one-shot screenshot capture straight into Talk.
- **Open Guest Demo**: opens `/demo` directly in the desktop window from the
  tray menu, the orb right-click menu, Settings, or the sign-in screen, using
  the dedicated guest demo account without touching real accounts.
- **Close to Orb**: destroys the main window to free memory while keeping the
  floating orb and tray icon active. Available from the sidebar, Settings, tray
  menu, and orb right-click menu.
- **Quit Chief (until restart)**: closes the orb, main window, tray icon, and
  global shortcuts completely without respawning until your next PC restart /
  sign-in (if **Launch on startup** is enabled) or manual launch.

## Packaging & before shipping a real build

- **Targets** (`npm run dist` inside `electron/`): configured for macOS
  (`dmg`, `zip`), Windows (`nsis`), and Linux (`AppImage`).
- **Auto-updates**: `electron/main.js` loads `electron-updater` when packaged if
  it is installed and configured with a publish feed; otherwise it skips quietly.
- **Code signing**: configure Apple Developer notarization or Windows signing
  certificates in your release CI before distributing installers publicly.
- **Icon**: place a real `icon.png` inside `electron/` to override the built-in
  fallback tray icon before running `npm run dist`.
- **CHIEF_APP_URL**: set your production URL before packaging.
