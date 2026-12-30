import { useEffect, useState } from "react";
import { Clipboard, FolderOpen, Mic, MonitorUp, Play, TerminalSquare, Trash2, Waves } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DESKTOP_APP_CATALOG,
  WORKSPACE_COMMAND_CATALOG,
  isElectronRuntime,
  type DesktopAppId,
  type WakeWordStatus,
  type WorkspaceCommandId,
} from "@/lib/electron-bridge";

/**
 * Electron-only control panel for Desktop Hands: allowlisted OS apps,
 * single user-granted sandbox workspace folder, safe workspace commands,
 * clipboard assist, Push-to-Talk + Explain Screen shortcuts, and optional
 * native wake-word binary bridge status.
 */
export function DesktopHandsPanel() {
  const [allowedApps, setAllowedApps] = useState<DesktopAppId[]>([]);
  const [folder, setFolder] = useState<string | null>(null);
  const [allowBuildCommands, setAllowBuildCommands] = useState(false);
  const [wakeWord, setWakeWord] = useState<WakeWordStatus | null>(null);
  const [appVersion, setAppVersion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyApp, setBusyApp] = useState<string | null>(null);
  const [busyCommand, setBusyCommand] = useState<WorkspaceCommandId | null>(null);
  const [commandOutput, setCommandOutput] = useState<{ label: string; ok: boolean; text: string } | null>(null);
  const [clipboardPreview, setClipboardPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!isElectronRuntime() || !window.chief) return;
    const bridge = window.chief;
    void Promise.all([
      bridge.getAllowedApps(),
      bridge.getWorkspaceFolder(),
      bridge.getAllowBuildCommands ? bridge.getAllowBuildCommands() : Promise.resolve(false),
      bridge.getWakeWordStatus ? bridge.getWakeWordStatus() : Promise.resolve(null),
      bridge.getAppVersion ? bridge.getAppVersion() : Promise.resolve(null),
    ])
      .then(([apps, activeFolder, buildEnabled, wakeStatus, version]) => {
        setAllowedApps(apps);
        setFolder(activeFolder);
        setAllowBuildCommands(Boolean(buildEnabled));
        setWakeWord(wakeStatus);
        setAppVersion(version);
      })
      .catch(() => {
        toast("Could not load Desktop Hands settings.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (!isElectronRuntime()) return null;

  async function toggleApp(appId: DesktopAppId, enabled: boolean) {
    if (!window.chief) return;
    const next = enabled
      ? Array.from(new Set([...allowedApps, appId]))
      : allowedApps.filter((id) => id !== appId);
    try {
      const saved = await window.chief.setAllowedApps(next);
      setAllowedApps(saved);
    } catch {
      toast("Could not update allowed apps.");
    }
  }

  async function testLaunch(appId: DesktopAppId) {
    if (!window.chief) return;
    setBusyApp(appId);
    try {
      const res = await window.chief.launchApp(appId);
      toast(res.ok ? res.message || `Opened ${appId}.` : res.error || "Could not open app.");
    } finally {
      setBusyApp(null);
    }
  }

  async function pickFolder() {
    if (!window.chief) return;
    const res = await window.chief.pickWorkspaceFolder();
    if (res.ok) {
      setFolder(res.folder ?? null);
      toast(res.folder ? "Workspace folder granted." : "Folder selection canceled.");
    } else {
      toast(res.error || "Could not select workspace folder.");
    }
  }

  async function clearFolder() {
    if (!window.chief) return;
    await window.chief.clearWorkspaceFolder();
    setFolder(null);
    toast("Workspace folder access revoked.");
  }

  async function toggleBuildCommands(enabled: boolean) {
    if (!window.chief?.setAllowBuildCommands) return;
    try {
      const saved = await window.chief.setAllowBuildCommands(enabled);
      setAllowBuildCommands(saved);
      toast(saved ? "Opt-in test & build checks enabled." : "Test & build checks disabled.");
    } catch {
      toast("Could not update workspace command policy.");
    }
  }

  async function runCommand(cmdId: WorkspaceCommandId, label: string) {
    if (!window.chief?.runWorkspaceCommand) return;
    setBusyCommand(cmdId);
    try {
      const res = await window.chief.runWorkspaceCommand(cmdId);
      setCommandOutput({
        label,
        ok: res.ok,
        text: res.ok ? res.output || "(no output)" : res.error || "Command failed.",
      });
    } catch (err) {
      setCommandOutput({
        label,
        ok: false,
        text: err instanceof Error ? err.message : "Could not run command.",
      });
    } finally {
      setBusyCommand(null);
    }
  }

  async function toggleWakeWord(enabled: boolean) {
    if (!window.chief?.setWakeWordEnabled) return;
    try {
      const status = await window.chief.setWakeWordEnabled(enabled);
      setWakeWord(status);
      toast(status.reason);
    } catch {
      toast("Could not update wake-word helper.");
    }
  }

  async function peekClipboard() {
    if (!window.chief?.readClipboardText) return;
    const res = await window.chief.readClipboardText();
    if (res.ok && res.text) {
      setClipboardPreview(res.text.slice(0, 600));
    } else {
      setClipboardPreview(null);
      toast(res.error || "Clipboard is empty.");
    }
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div>
        <h2 className="font-display text-2xl">Desktop hands</h2>
        <p className="mt-1 text-sm text-muted">
          Choose which apps Chief may launch, the single folder it may access, and safe local checks
          with zero unrestricted shell execution.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Mic className="size-4 text-sky-300" />
              <span>Push-to-Talk voice</span>
            </div>
            <p className="text-xs text-subtle">
              Press <span className="font-mono text-fg">Ctrl+Shift+Space</span> anywhere to speak
              directly to Chief with instant barge-in.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="self-start"
            onClick={() => window.chief?.triggerVoicePtt?.()}
          >
            Start talking
          </Button>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <MonitorUp className="size-4 text-sky-300" />
              <span>Quick Explain Screen</span>
            </div>
            <p className="text-xs text-subtle">
              Press <span className="font-mono text-fg">Ctrl+Shift+S</span> (or use the tray menu)
              to capture a one-shot screenshot straight into Talk when Screen Context is enabled.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 rounded-[var(--radius-md)] border border-border p-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Waves className="size-4 text-sky-300" />
            <span>Native wake-word helper</span>
          </div>
          <p className="text-xs text-subtle">
            {wakeWord
              ? wakeWord.reason
              : "Checking for optional native wake-word binary (electron/bin/wakeword)…"}
          </p>
          {wakeWord?.binaryPath && (
            <p className="truncate font-mono text-[0.68rem] text-muted">{wakeWord.binaryPath}</p>
          )}
        </div>
        <Switch
          checked={Boolean(wakeWord?.enabled)}
          disabled={!wakeWord?.available}
          onCheckedChange={(checked) => void toggleWakeWord(checked)}
          aria-label="Enable native wake-word helper"
        />
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-medium">Approved workspace folder</div>
            <p className="text-xs text-subtle">
              {folder
                ? folder
                : "No folder granted yet. Chief cannot read or write local files until you pick one."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => void pickFolder()}>
              <FolderOpen className="mr-1.5 size-3.5" />
              {folder ? "Change folder" : "Grant folder"}
            </Button>
            {folder && (
              <Button type="button" size="sm" variant="outline" onClick={() => void clearFolder()}>
                <Trash2 className="mr-1.5 size-3.5" />
                Revoke
              </Button>
            )}
          </div>
        </div>
      </div>

      {window.chief?.runWorkspaceCommand && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium">
                <TerminalSquare className="size-4 text-sky-300" />
                <span>Safe workspace commands</span>
              </div>
              <p className="mt-0.5 text-xs text-subtle">
                Fixed allowlist run strictly inside your granted folder (15s timeout, no shell).
              </p>
            </div>
            {window.chief.setAllowBuildCommands && (
              <label className="flex items-center gap-2 text-xs text-muted">
                <span>Allow test &amp; build checks</span>
                <Switch
                  checked={allowBuildCommands}
                  disabled={loading}
                  onCheckedChange={(checked) => void toggleBuildCommands(checked)}
                  aria-label="Allow test and build checks"
                />
              </label>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {WORKSPACE_COMMAND_CATALOG.map((cmd) => {
              const locked = !cmd.readOnly && !allowBuildCommands;
              return (
                <Button
                  key={cmd.id}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!folder || locked || busyCommand !== null}
                  onClick={() => void runCommand(cmd.id, cmd.label)}
                  className="font-mono text-xs"
                >
                  {busyCommand === cmd.id ? "Running…" : cmd.label}
                </Button>
              );
            })}
          </div>
          {commandOutput && (
            <div className="space-y-1 rounded-[var(--radius-md)] bg-surface-2 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-fg">{commandOutput.label}</span>
                <span className={commandOutput.ok ? "text-ok" : "text-warn"}>
                  {commandOutput.ok ? "OK" : "Error"}
                </span>
              </div>
              <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[0.7rem] text-muted">
                {commandOutput.text}
              </pre>
            </div>
          )}
        </div>
      )}

      {window.chief?.readClipboardText && (
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium">
                <Clipboard className="size-4 text-sky-300" />
                <span>Clipboard assist</span>
              </div>
              <p className="mt-0.5 text-xs text-subtle">
                User-initiated read/write only (capped at 16 KB). Chief never watches your clipboard
                in the background.
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => void peekClipboard()}>
                Read clipboard
              </Button>
              {clipboardPreview && (
                <Button type="button" size="sm" variant="ghost" onClick={() => setClipboardPreview(null)}>
                  Clear
                </Button>
              )}
            </div>
          </div>
          {clipboardPreview && (
            <pre className="max-h-28 overflow-auto whitespace-pre-wrap rounded-[var(--radius-md)] bg-surface-2 p-2.5 font-mono text-[0.7rem] text-muted">
              {clipboardPreview}
            </pre>
          )}
        </div>
      )}

      <div className="space-y-2 border-t border-border pt-3">
        <div className="text-sm font-medium">Allowlisted desktop apps</div>
        <p className="text-xs text-subtle">
          Only toggled apps can be launched by Chief’s Pilot confirmation cards.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {DESKTOP_APP_CATALOG.map((app) => {
            const enabled = allowedApps.includes(app.id);
            return (
              <div
                key={app.id}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Switch
                    checked={enabled}
                    disabled={loading}
                    onCheckedChange={(checked) => void toggleApp(app.id, checked)}
                    aria-label={`Allow Chief to launch ${app.label}`}
                  />
                  <span className="truncate text-sm">{app.label}</span>
                </div>
                {enabled && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs text-muted hover:text-fg"
                    disabled={busyApp === app.id}
                    onClick={() => void testLaunch(app.id)}
                  >
                    <Play className="mr-1 size-3" />
                    Test
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {appVersion && (
        <div className="border-t border-border pt-2 font-mono text-[0.68rem] text-subtle">
          Desktop shell v{appVersion}
        </div>
      )}
    </section>
  );
}
