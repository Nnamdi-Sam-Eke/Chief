import { useEffect, useState } from "react";
import { FolderOpen, Mic, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DESKTOP_APP_CATALOG,
  isElectronRuntime,
  type DesktopAppId,
} from "@/lib/electron-bridge";

/**
 * Electron-only control panel for Desktop Hands: allowlisted OS apps,
 * single user-granted sandbox workspace folder, and Push-to-Talk voice info.
 */
export function DesktopHandsPanel() {
  const [allowedApps, setAllowedApps] = useState<DesktopAppId[]>([]);
  const [folder, setFolder] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyApp, setBusyApp] = useState<string | null>(null);

  useEffect(() => {
    if (!isElectronRuntime() || !window.chief) return;
    void Promise.all([
      window.chief.getAllowedApps(),
      window.chief.getWorkspaceFolder(),
    ])
      .then(([apps, activeFolder]) => {
        setAllowedApps(apps);
        setFolder(activeFolder);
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

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div>
        <h2 className="font-display text-2xl">Desktop hands</h2>
        <p className="mt-1 text-sm text-muted">
          Choose which apps Chief may launch and the single folder it may read or write from Talk and
          Pilot.
        </p>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 rounded-[var(--radius-md)] bg-surface-2 p-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Mic className="size-4 text-sky-300" />
            <span>Push-to-Talk voice</span>
          </div>
          <p className="text-xs text-subtle">
            Press <span className="font-mono text-fg">Ctrl+Shift+Space</span> anywhere (or pick
            Push-to-Talk from the orb menu) to speak directly to Chief with instant barge-in.
            Continuous offline wake-word listening requires a native desktop wake-word binary and
            stays off inside Electron.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => window.chief?.triggerVoicePtt?.()}
        >
          Start talking
        </Button>
      </div>

      <div className="space-y-2">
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
    </section>
  );
}
