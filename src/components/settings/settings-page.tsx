import { useEffect, useRef, useState, type ReactNode } from "react";
import { PERMISSION_ORDER } from "@/lib/companion/types";
import type { PermissionLevel, PermissionPolicy } from "@/lib/companion/types";
import { useCompanion } from "@/lib/companion/store";
import { useDesktopMode } from "@/lib/companion/desktop-mode-store";
import { usePushSubscription } from "@/lib/push/use-push-subscription";
import { getGoogleCalendarStatus, disconnectGoogleCalendar } from "@/lib/integrations/google-oauth";
import { isElectronRuntime } from "@/lib/electron-bridge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ResearchWatchlist } from "@/components/ambient/research-watchlist";
import { ModelRouterPanel } from "@/components/settings/model-router-panel";
import { UsageTelemetryPanel } from "@/components/settings/usage-telemetry-panel";
import { SpeakerLockPanel } from "@/components/settings/speaker-lock-panel";
import { DesktopHandsPanel } from "@/components/settings/desktop-hands-panel";
import { ConnectorsPanel } from "@/components/settings/connectors-panel";
import { RoutinesPanel } from "@/components/settings/routines-panel";
import { toast } from "sonner";
import {
  applyThemePreference,
  persistThemePreference,
  readStoredThemePreference,
  type ThemePreference,
} from "@/lib/theme";
import { UserButton } from "@/lib/auth/gates";
import { encodeWorldExport, decodeWorldExport } from "@/lib/companion/world-data";
import { toPersistedWorld } from "@/lib/companion/store";
import { getLocalSpeechAvailability, installLocalSpeechModel } from "@/lib/voice/local-speech-api";
import type { LocalSpeechAvailability } from "@/lib/voice/local-speech-api";

const POLICY_KEYS: Array<{ key: keyof PermissionPolicy; label: string; hint: string }> = [
  { key: "memoryExtract", label: "Memory", hint: "What Chief may write into durable memory." },
  {
    key: "decisions",
    label: "Decisions",
    hint: "Recording or changing decisions and their rationale.",
  },
  {
    key: "commitments",
    label: "Commitments",
    hint: "Adding, completing, or dropping commitments.",
  },
  { key: "ideas", label: "Ideas", hint: "Capturing ideas and changing their status." },
  { key: "projectUpdate", label: "Projects", hint: "Updating status, tasks, next actions." },
  { key: "goalUpdate", label: "Goals", hint: "Creating goals or changing progress and priority." },
  {
    key: "profileUpdate",
    label: "Profile",
    hint: "Changing your focus, working style, response preference, or principles.",
  },
  { key: "drafts", label: "Drafts", hint: "Preparing messages, plans, and task lists." },
  {
    key: "emailSend",
    label: "Email drafts",
    hint: "Whether proposed emails can be prepared as drafts. Sending always requires a separate click in Memory → Drafts.",
  },
];

type LocalSpeechSetupStatus = LocalSpeechAvailability | "checking" | "error";

const LOCAL_SPEECH_STATUS_TEXT: Record<LocalSpeechSetupStatus, string> = {
  checking: "Checking whether this browser supports on-device English speech.",
  available: "The on-device English speech model is ready.",
  downloadable: "Prepare the model once; the browser may download its English language pack.",
  downloading: "The browser is downloading the English speech model.",
  unavailable:
    "On-device English speech is unavailable here. Wake-word listening stays off; remote speech recognition is never used.",
  unsupported: "This browser does not support on-device speech recognition.",
  error: "Could not check or prepare the on-device speech model.",
};

export function SettingsPage() {
  const world = useCompanion();
  const desktopModeEnabled = useDesktopMode((s) => s.enabled);
  const setDesktopModeEnabled = useDesktopMode((s) => s.setEnabled);
  const setDesktopOrbOnly = useDesktopMode((s) => s.setOrbOnly);
  const push = usePushSubscription();
  const [googleConnected, setGoogleConnected] = useState<boolean | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [launchOnStartup, setLaunchOnStartup] = useState(false);
  const [startupReady, setStartupReady] = useState(false);
  const [devicePrivacyReady, setDevicePrivacyReady] = useState(false);
  const [backgroundPresence, setBackgroundPresence] = useState(world.ambientModeEnabled);
  const [presenceReady, setPresenceReady] = useState(false);
  const [theme, setTheme] = useState<ThemePreference>(() => readStoredThemePreference());
  const [localSpeechStatus, setLocalSpeechStatus] = useState<LocalSpeechSetupStatus>("checking");
  const [localSpeechBusy, setLocalSpeechBusy] = useState(false);
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    persistThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    void getLocalSpeechAvailability()
      .then((status) => {
        if (active) setLocalSpeechStatus(status);
      })
      .catch((error: unknown) => {
        console.error("[settings] Could not check on-device speech availability:", error);
        if (active) setLocalSpeechStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void getGoogleCalendarStatus().then((res) => setGoogleConnected(res.connected));

    const params = new URLSearchParams(window.location.search);
    const result = params.get("google");
    if (result === "connected") {
      toast("Google Calendar connected.");
      setGoogleConnected(true);
      window.history.replaceState({}, "", window.location.pathname);
    } else if (result === "error") {
      toast(`Couldn't connect Google Calendar (${params.get("reason") || "unknown error"}).`);
      window.history.replaceState({}, "", window.location.pathname);
    }

    // In Electron, OAuth happens in the external default browser, so re-check
    // when focus returns after the approval flow.
    const onFocus = () => {
      void getGoogleCalendarStatus().then((res) => setGoogleConnected(res.connected));
      if (isElectronRuntime()) {
        void window.chief?.getLaunchOnStartup().then(setLaunchOnStartup);
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  useEffect(() => {
    if (!isElectronRuntime()) {
      setDevicePrivacyReady(true);
      setPresenceReady(true);
      return;
    }
    void window
      .chief!.getBackgroundPresence()
      .then((enabled) => {
        setBackgroundPresence(enabled);
        setPresenceReady(true);
      })
      .catch(() => setPresenceReady(true));
  }, []);

  useEffect(() => {
    if (!isElectronRuntime()) {
      setDevicePrivacyReady(true);
      return;
    }
    const bridge = window.chief;
    if (!bridge) {
      setDevicePrivacyReady(true);
      return;
    }
    void Promise.all([bridge.getScreenCaptureEnabled(), bridge.getWindowAwarenessEnabled()])
      .then(([screenContextEnabled, activeWindowAwarenessEnabled]) => {
        useCompanion.getState().setAmbientSettings({
          screenContextEnabled,
          activeWindowAwarenessEnabled,
        });
      })
      .catch((error: unknown) => {
        console.error("[settings] Could not load desktop privacy settings:", error);
        toast("Could not load desktop privacy settings.");
      })
      .finally(() => setDevicePrivacyReady(true));
  }, []);

  useEffect(() => {
    if (!isElectronRuntime()) return;
    void window
      .chief!.getLaunchOnStartup()
      .then((enabled) => {
        setLaunchOnStartup(enabled);
        setStartupReady(true);
      })
      .catch(() => setStartupReady(true));
  }, []);

  function connectGoogle() {
    const url = `${window.location.origin}/oauth/google/start`;
    if (isElectronRuntime()) {
      window.chief?.openExternal(url);
    } else {
      window.location.href = url;
    }
  }

  async function disconnectGoogle() {
    setGoogleBusy(true);
    try {
      await disconnectGoogleCalendar();
      setGoogleConnected(false);
      toast("Google Calendar disconnected.");
    } finally {
      setGoogleBusy(false);
    }
  }

  async function prepareLocalSpeechModel() {
    const installation = installLocalSpeechModel();
    setLocalSpeechBusy(true);
    try {
      const installed = await installation;
      if (installed) {
        setLocalSpeechStatus("available");
        toast("On-device English speech is ready.");
      } else {
        setLocalSpeechStatus("unavailable");
        toast("This browser could not install on-device English speech.");
      }
    } catch (error) {
      console.error("[settings] Could not install on-device speech:", error);
      setLocalSpeechStatus("error");
      toast("Could not prepare the on-device speech model.");
    } finally {
      setLocalSpeechBusy(false);
    }
  }

  async function setScreenContextEnabled(enabled: boolean) {
    if (isElectronRuntime()) {
      try {
        const saved = await window.chief?.setScreenCaptureEnabled(enabled);
        if (!saved) {
          toast("Could not update screen capture permission.");
          return;
        }
      } catch (error) {
        console.error("[settings] Could not update screen capture permission:", error);
        toast("Could not update screen capture permission.");
        return;
      }
    }
    world.setAmbientSettings({ screenContextEnabled: enabled });
  }

  async function setWindowAwarenessEnabled(enabled: boolean) {
    if (!isElectronRuntime()) return;
    try {
      const saved = await window.chief?.setWindowAwarenessEnabled(enabled);
      if (!saved) {
        toast("Could not update window awareness permission.");
        return;
      }
    } catch (error) {
      console.error("[settings] Could not update window awareness permission:", error);
      toast("Could not update window awareness permission.");
      return;
    }
    world.setAmbientSettings({ activeWindowAwarenessEnabled: enabled });
  }

  function exportWorld() {
    const blob = new Blob([encodeWorldExport(toPersistedWorld(useCompanion.getState()))], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chief-world.json";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importWorldFile(file: File | undefined) {
    if (!file) return;
    try {
      const imported = decodeWorldExport(await file.text());
      if (
        !confirm(
          "Replace this workspace with the imported data? Export the current workspace first if you may need it.",
        )
      ) {
        return;
      }
      world.importWorld(imported);
      toast("Workspace imported.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Couldn't import this workspace.");
    } finally {
      if (importFileRef.current) importFileRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <header>
        <p className="text-xs tracking-[0.28em] text-muted uppercase">Control</p>
        <h1 className="mt-2 font-display text-4xl">Settings</h1>
        <p className="mt-2 text-sm text-muted">
          Capability is not authority. You inspect the model and set the boundaries.
        </p>
      </header>

      <section className="space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div>
          <h2 className="font-display text-2xl">Account</h2>
          <p className="mt-1 text-sm text-muted">
            Your Chief workspace follows this account across your devices.
          </p>
        </div>
        <UserButton />
      </section>

      <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div>
          <h2 className="font-display text-2xl">Appearance</h2>
          <p className="mt-1 text-sm text-muted">Pick the surface Chief should live on.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["dark", "light"] as const).map((mode) => (
            <Button
              key={mode}
              size="sm"
              variant={theme === mode ? "default" : "outline"}
              onClick={() => {
                setTheme(mode);
                applyThemePreference(mode);
              }}
            >
              {mode === "dark" ? "Dark" : "Light"}
            </Button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">You</h2>
        <Field label="Name">
          <Input
            value={world.profile.name}
            onChange={(e) => world.setProfile({ name: e.target.value })}
          />
        </Field>
        <Field label="Role">
          <Input
            value={world.profile.role}
            onChange={(e) => world.setProfile({ role: e.target.value })}
          />
        </Field>
        <Field label="Current focus">
          <Input
            value={world.profile.currentFocus ?? ""}
            onChange={(e) => world.setProfile({ currentFocus: e.target.value })}
            placeholder="What you’re actually doing right now"
          />
        </Field>
        <Field label="Working style">
          <Textarea
            value={world.profile.workingStyle}
            onChange={(e) => world.setProfile({ workingStyle: e.target.value })}
            rows={3}
          />
        </Field>
        <div className="space-y-2">
          <div className="text-sm font-medium">Response detail</div>
          <p className="text-xs text-subtle">
            Choose how much context Chief uses in written replies. Spoken summaries stay brief.
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Response detail">
            {(
              [
                ["concise", "Concise"],
                ["balanced", "Balanced"],
                ["detailed", "Detailed"],
              ] as const
            ).map(([style, label]) => (
              <Button
                key={style}
                size="sm"
                variant={world.profile.responseStyle === style ? "default" : "outline"}
                aria-pressed={world.profile.responseStyle === style}
                onClick={() => world.setProfile({ responseStyle: style })}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Permissions</h2>
        <p className="text-sm text-muted">
          Observe → Suggest → Prepare → Ask → Execute → Autonomous.
        </p>
        {POLICY_KEYS.map((p) => (
          <div
            key={p.key}
            className="rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]"
          >
            <div className="text-sm font-medium">{p.label}</div>
            <p className="mt-1 text-xs text-subtle">{p.hint}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PERMISSION_ORDER.map((level) => (
                <Button
                  key={level}
                  size="sm"
                  variant={world.policy[p.key] === level ? "default" : "outline"}
                  onClick={() => world.setPolicy({ [p.key]: level as PermissionLevel })}
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <ModelRouterPanel />

      <UsageTelemetryPanel />

      <section className="flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div>
          <div className="text-sm font-medium">Voice replies</div>
          <p className="mt-1 text-xs text-subtle">Chief speaks summaries after answering.</p>
        </div>
        <Switch
          checked={world.voiceEnabled}
          onCheckedChange={(v) => world.setVoiceEnabled(v)}
          aria-label="Voice replies"
        />
      </section>

      <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div>
          <h2 className="font-display text-2xl">Ambient OS</h2>
          <p className="mt-1 text-sm text-muted">
            Ambient, not invasive. Start quietly, stay useful, and keep power in the user’s hands.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">In-app reminders</div>
            <p className="mt-1 text-xs text-subtle">
              Show occasional reminders for due commitments and active blockers while Chief is open.
              These stay in the app; they do not send push notifications.
            </p>
          </div>
          <Switch
            checked={world.ambientNudgesEnabled}
            onCheckedChange={(v) => world.setAmbientSettings({ ambientNudgesEnabled: v })}
            aria-label="In-app reminders"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Tab idle prompts</div>
            <p className="mt-1 text-xs text-subtle">
              After 20 minutes without tab activity, offer a gentle check-in. Uses activity
              timestamps only; it never reads typed text, page content, or your screen.
            </p>
          </div>
          <Switch
            checked={world.tabIdlePromptsEnabled}
            onCheckedChange={(v) => world.setAmbientSettings({ tabIdlePromptsEnabled: v })}
            aria-label="Tab idle prompts"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Background presence</div>
            <p className="mt-1 text-xs text-subtle">
              {isElectronRuntime()
                ? "Keep the orb available when the main window is hidden. The tray menu stays in sync."
                : "Desktop shell only; a browser cannot keep a floating orb above other apps."}
            </p>
          </div>
          <Switch
            checked={backgroundPresence}
            disabled={!isElectronRuntime() || !presenceReady}
            onCheckedChange={(v) => {
              void window.chief
                ?.setBackgroundPresence(v)
                .then((saved) => {
                  if (saved) setBackgroundPresence(v);
                  else toast("Could not save background presence on this device.");
                })
                .catch(() => toast("Could not update background presence."));
            }}
            aria-label="Background presence"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Launch on startup</div>
            <p className="mt-1 text-xs text-subtle">
              {isElectronRuntime()
                ? "Starts Chief in the background when your device boots."
                : "Desktop shell only — this setting is available in the Electron app."}
            </p>
          </div>
          <Switch
            checked={launchOnStartup}
            disabled={!isElectronRuntime() || !startupReady}
            onCheckedChange={(v) => {
              void window.chief
                ?.setLaunchOnStartup(v)
                .then((enabled) => {
                  setLaunchOnStartup(enabled);
                  toast(
                    enabled === v
                      ? "Startup setting updated."
                      : "Could not update startup setting.",
                  );
                })
                .catch(() => toast("Could not update startup setting."));
            }}
            aria-label="Launch on startup"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div>
            <div className="text-sm font-medium">Desktop mode &amp; window controls</div>
            <p className="mt-0.5 text-xs text-subtle">
              {isElectronRuntime()
                ? "Shortcut: Ctrl+Shift+C (Cmd+Shift+C on macOS). Close to orb frees the main window; Quit Chief stops everything until your next sign-in or restart."
                : "Available in your browser too — show the draggable floating orb overlay, switch to ambient orb view (Ctrl+Shift+C), or open the guest demo."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                if (isElectronRuntime() && window.chief?.openDemo) {
                  window.chief.openDemo();
                } else {
                  window.location.href = "/demo";
                }
              }}
            >
              Open Guest Demo
            </Button>
            {isElectronRuntime() ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.chief?.closeToOrb()}
                >
                  Close to orb
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-danger/40 text-danger hover:bg-danger/10"
                  onClick={() => window.chief?.quitApp()}
                >
                  Quit Chief
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant={desktopModeEnabled ? "default" : "outline"}
                  onClick={() => setDesktopModeEnabled(!desktopModeEnabled)}
                >
                  {desktopModeEnabled ? "Desktop mode on" : "Enable Desktop mode"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setDesktopOrbOnly(true)}
                >
                  Orb view
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Screen context</div>
            <p className="mt-1 text-xs text-subtle">
              One-shot capture in Talk. Preview or remove the image before sending; it reaches your
              configured AI service only with that message and is not saved in Chief's workspace.
            </p>
          </div>
          <Switch
            checked={world.screenContextEnabled}
            disabled={isElectronRuntime() && !devicePrivacyReady}
            onCheckedChange={(v) => void setScreenContextEnabled(v)}
            aria-label="Screen context"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Local file access</div>
            <p className="mt-1 text-xs text-subtle">
              Read-only, one-time selection of text files from a folder. Selected contents go to
              your configured AI service with your next message and are not saved in Chief's
              workspace.
            </p>
          </div>
          <Switch
            checked={world.localFileAccessEnabled}
            onCheckedChange={(v) => world.setAmbientSettings({ localFileAccessEnabled: v })}
            aria-label="Local file access"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Window awareness</div>
            <p className="mt-1 text-xs text-subtle">
              {isElectronRuntime()
                ? "When enabled, Chief checks the foreground app name and idle time every 20 seconds. It never reads window titles or content; this signal stays on this device and is not saved."
                : "Desktop shell only; a browser cannot see which app is in the foreground."}
            </p>
          </div>
          <Switch
            checked={world.activeWindowAwarenessEnabled}
            disabled={!isElectronRuntime() || !devicePrivacyReady}
            onCheckedChange={(v) => void setWindowAwarenessEnabled(v)}
            aria-label="Window awareness"
          />
        </div>
      </section>

      <DesktopHandsPanel />

      <ResearchWatchlist />

      <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Hey Chief listening</div>
            <p className="mt-1 text-xs text-subtle">
              The wake phrase is recognized on this device using its local English speech model.
              Audio before “Hey Chief” is discarded locally; only the recognized command text is
              sent to Chief’s AI. Listening never syncs to your other devices.
            </p>
          </div>
          <Switch
            checked={world.alwaysListening}
            disabled={localSpeechStatus !== "available" || localSpeechBusy}
            onCheckedChange={(v) => world.setAlwaysListening(v)}
            aria-label="Hey Chief listening"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted" role="status">
            {LOCAL_SPEECH_STATUS_TEXT[localSpeechStatus]}
          </p>
          {(localSpeechStatus === "downloadable" || localSpeechStatus === "error") && (
            <Button
              type="button"
              size="sm"
              disabled={localSpeechBusy}
              onClick={() => void prepareLocalSpeechModel()}
            >
              {localSpeechBusy ? "Preparing…" : "Prepare local model"}
            </Button>
          )}
        </div>
      </section>

      <SpeakerLockPanel />

      <section className="flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div>
          <div className="text-sm font-medium">Notifications</div>
          <p className="mt-1 text-xs text-subtle">
            {push.status === "unsupported" &&
              "Not available in this browser (or the app isn't configured for it yet)."}
            {push.status === "denied" &&
              "Blocked at the browser level — re-enable notifications for this site in your browser settings."}
            {push.status === "unsubscribed" &&
              "Get notified when Chief's background check finds something, even with the app closed."}
            {push.status === "subscribed" &&
              "This browser will get notified when Chief notices something."}
          </p>
        </div>
        {push.status === "subscribed" ? (
          <Button
            variant="outline"
            size="sm"
            disabled={push.busy}
            onClick={() => void push.disable()}
          >
            Turn off
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={push.busy || push.status === "unsupported" || push.status === "denied"}
            onClick={() => void push.enable()}
          >
            Turn on
          </Button>
        )}
      </section>

      <ConnectorsPanel />

      <RoutinesPanel />

      <section className="flex items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div>
          <div className="text-sm font-medium">Google Calendar</div>
          <p className="mt-1 text-xs text-subtle">
            {googleConnected === null && "Checking connection…"}
            {googleConnected === false &&
              "Read-only — lets Chief see what's on your calendar. It can't create or change events."}
            {googleConnected === true && "Connected. Chief can see your upcoming events."}
          </p>
        </div>
        {googleConnected ? (
          <Button
            variant="outline"
            size="sm"
            disabled={googleBusy}
            onClick={() => void disconnectGoogle()}
          >
            Disconnect
          </Button>
        ) : (
          <Button size="sm" disabled={googleConnected === null} onClick={connectGoogle}>
            Connect
          </Button>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl">World data</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportWorld}>
            Export full workspace
          </Button>
          <Button variant="outline" onClick={() => importFileRef.current?.click()}>
            Import workspace
          </Button>
          <input
            ref={importFileRef}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            aria-label="Choose a Chief workspace export"
            onChange={(event) => void importWorldFile(event.currentTarget.files?.[0])}
          />
          <Button
            variant="outline"
            onClick={() => {
              world.refreshInsights();
              toast("Insights rebuilt from the world model");
            }}
          >
            Rebuild insights
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (confirm("Clear conversation but keep the world model?")) {
                useCompanion.setState({ messages: [] });
              }
            }}
          >
            Clear chat
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (confirm("Reset everything, including memory?")) world.resetWorld();
            }}
          >
            Reset workspace
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-display text-2xl">Recent Chief changes</h2>
          <p className="mt-1 text-sm text-muted">
            AI-applied workspace changes and approvals. Undo is available only while the affected
            data has not changed since.
          </p>
        </div>
        {world.activityLog?.length ? (
          <ul className="space-y-2">
            {world.activityLog.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]"
              >
                <div className="min-w-0">
                  <p className="text-sm text-fg">{entry.summary}</p>
                  <p className="mt-1 text-xs text-subtle">
                    {new Date(entry.created).toLocaleString()}
                    {entry.undoneAt ? " · undone" : ""}
                  </p>
                </div>
                {!entry.undoneAt && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      toast(
                        world.undoMutation(entry.id)
                          ? "Change undone."
                          : "This change can't be undone because the affected data has changed.",
                      )
                    }
                  >
                    Undo
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No AI-applied changes yet.</p>
        )}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-xs tracking-wide text-subtle uppercase">{label}</span>
      {children}
    </label>
  );
}
