import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  Brain,
  Compass,
  LayoutGrid,
  MessageSquare,
  Mic,
  Minimize2,
  Monitor,
  Power,
  Settings,
  Terminal,
} from "lucide-react";
import { Onboarding } from "@/components/onboarding/onboarding";
import { CaptureDialog } from "@/components/capture/capture-dialog";
import { PresenceOrb, PresenceStatus } from "@/components/presence/orb";
import { LiveHudStrip } from "@/components/presence/live-hud-strip";
import { OrbStateSync } from "@/components/presence/orb-state-sync";
import { DesktopModeOverlay } from "@/components/presence/desktop-mode-overlay";
import { DesktopVoiceController } from "@/components/companion/desktop-voice-controller";
import { WakeWordListener } from "@/components/companion/wake-word-listener";
import { AmbientController } from "@/components/ambient/ambient-controller";
import { ProactiveCheckins } from "@/components/ambient/proactive-checkins";
import { RoutineScheduler } from "@/components/ambient/routine-scheduler";
import { ScreenSaver } from "@/components/ambient/screen-saver";
import { useCompanion } from "@/lib/companion/store";
import { useDesktopMode } from "@/lib/companion/desktop-mode-store";
import { useCompanionSync } from "@/lib/companion/use-companion-sync";
import { authEnabled } from "@/lib/auth/client";
import { RedirectToSignIn, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { DEMO_EMAIL } from "@/lib/auth/demo-config";
import { isElectronRuntime } from "@/lib/electron-bridge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SPLASH_EXIT_DELAY_MS = 2400;
const SPLASH_DURATION_MS = 3000;
const SPLASH_SEEN_KEY = "chief:splash-seen";

const NAV = [
  { to: "/", label: "Command", icon: LayoutGrid },
  { to: "/companion", label: "Talk", icon: MessageSquare },
  { to: "/work", label: "Work", icon: Compass },
  { to: "/missions", label: "Missions", icon: Bot },
  { to: "/pilot", label: "Pilot", icon: Terminal },
  { to: "/memory", label: "Memory", icon: Brain },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [splashPhase, setSplashPhase] = useState<"enter" | "exit" | "complete">("enter");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SPLASH_SEEN_KEY) === "1") {
        setSplashPhase("complete");
        return;
      }
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // sessionStorage unavailable — fall through to normal splash once
    }
    const exitTimeout = window.setTimeout(() => setSplashPhase("exit"), SPLASH_EXIT_DELAY_MS);
    const completeTimeout = window.setTimeout(() => setSplashPhase("complete"), SPLASH_DURATION_MS);
    return () => {
      window.clearTimeout(exitTimeout);
      window.clearTimeout(completeTimeout);
    };
  }, []);

  if (pathname === "/demo" || pathname === "/login" || pathname === "/orb") {
    return <>{children}</>;
  }
  if (splashPhase !== "complete") {
    return <StartupSplash phase={splashPhase === "enter" ? "enter" : "exit"} />;
  }

  return <AuthenticatedAppShell>{children}</AuthenticatedAppShell>;
}

function StartupSplash({ phase }: { phase: "enter" | "exit" }) {
  return (
    <main
      className="startup-splash"
      data-phase={phase}
      role="status"
      aria-label="Chief is starting"
    >
      <div className="splash-stage">
        <span className="splash-orbit splash-orbit-one" aria-hidden="true" />
        <span className="splash-orbit splash-orbit-two" aria-hidden="true" />
        <span className="splash-orbit splash-orbit-three" aria-hidden="true" />
        <PresenceOrb className="splash-orb" />
        <div className="splash-lockup">
          <div className="splash-wordmark">CHIEF</div>
          <div className="splash-caption">Initializing presence</div>
        </div>
      </div>
    </main>
  );
}

function AuthenticatedAppShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const hydrated = useCompanion((s) => s._hasHydrated);
  const onboarded = useCompanion((s) => s.onboarded);
  const presence = useCompanion((s) => s.presence);
  const desktopModeEnabled = useDesktopMode((s) => s.enabled);
  const setDesktopModeEnabled = useDesktopMode((s) => s.setEnabled);
  const setDesktopOrbOnly = useDesktopMode((s) => s.setOrbOnly);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isPending: authPending } = useCurrentUserState();

  useEffect(() => {
    void useCompanion.persist.rehydrate();
    setReady(true);
  }, []);

  useEffect(() => {
    if (!isElectronRuntime() || !window.chief?.onQuickScreenExplain) return;
    return window.chief.onQuickScreenExplain((dataUrl) => {
      try {
        sessionStorage.setItem("chief:pending-screen-explain", dataUrl);
      } catch {
        // storage quota fallback — still dispatch event below
      }
      window.dispatchEvent(new CustomEvent("chief:quick-screen-explain", { detail: dataUrl }));
      void navigate({ to: "/companion" });
    });
  }, [navigate]);

  const sync = useCompanionSync(authPending ? null : (user?.id ?? null));

  // The orb has no account data of its own, so it must render without the
  // main app's auth or storage gates.
  if (pathname === "/orb") {
    return <>{children}</>;
  }

  if (pathname === "/login") return <>{children}</>;

  if (authEnabled && authPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg">
        <PresenceOrb state="thinking" size="sm" />
      </div>
    );
  }

  if (authEnabled && !user) return <RedirectToSignIn />;

  if (!ready || !hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg">
        <PresenceOrb state="thinking" size="sm" />
      </div>
    );
  }

  if (!sync.ready) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
        <PresenceOrb state={sync.loadFailed ? "idle" : "thinking"} size="sm" />
        <p className="max-w-md text-sm text-muted">
          {sync.loadFailed
            ? `Chief couldn't load this account's workspace. ${sync.error ?? ""}`
            : "Loading your private workspace…"}
        </p>
        {sync.loadFailed && <Button onClick={sync.retry}>Try again</Button>}
      </main>
    );
  }

  if (!onboarded) return <Onboarding />;

  return (
    <div className="min-h-dvh bg-bg text-fg">
      {!isElectronRuntime() && <WakeWordListener />}
      {isElectronRuntime() && <DesktopVoiceController />}
      {!isElectronRuntime() && <DesktopModeOverlay />}
      <OrbStateSync />
      <ProactiveCheckins />
      <RoutineScheduler />
      <AmbientController />
      <ScreenSaver />
      <div className="mx-auto flex min-h-dvh max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-border px-3 py-5 md:flex">
          <Link to="/" className="flex items-center gap-3 px-2">
            <PresenceOrb state={presence} size="sm" />
            <div>
              <div className="font-display text-lg leading-none">Chief</div>
              <div className="mt-1 text-[0.65rem] tracking-[0.2em] text-subtle uppercase">
                {user?.primaryEmail === DEMO_EMAIL ? "Guest demo" : "Partner"}
              </div>
              <PresenceStatus state={presence} className="mt-2" />
            </div>
          </Link>
          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {NAV.map((item) => {
              const active =
                item.to === "/"
                  ? pathname === "/"
                  : item.to === "/work"
                    ? pathname === "/work" || pathname.startsWith("/work/") || pathname === "/world"
                    : pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm transition-colors duration-[var(--motion-quick)]",
                    active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg",
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="space-y-1">
            <div className="border-t border-border px-2 py-3">
              <UserButton />
            </div>
            <div className="px-1">
              <CaptureDialog />
            </div>
            <Link
              to="/voice"
              className={cn(
                "flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm text-muted hover:bg-surface hover:text-fg",
                pathname === "/voice" && "bg-surface-2 text-fg",
              )}
            >
              <Mic className="size-4" />
              Voice HUD
            </Link>
            <Link
              to="/settings"
              className={cn(
                "flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm text-muted hover:bg-surface hover:text-fg",
                pathname === "/settings" && "bg-surface-2 text-fg",
              )}
            >
              <Settings className="size-4" />
              Settings
            </Link>
            {isElectronRuntime() ? (
              <div className="mt-1 space-y-1 border-t border-border pt-2">
                <button
                  type="button"
                  onClick={() => window.chief?.closeToOrb()}
                  className="flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-muted hover:bg-surface hover:text-fg"
                >
                  <Minimize2 className="size-3.5" />
                  Close to orb
                </button>
                <button
                  type="button"
                  onClick={() => window.chief?.quitApp()}
                  className="flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-danger/90 hover:bg-danger/10 hover:text-danger"
                  title="Closes Chief completely until you restart or sign in again"
                >
                  <Power className="size-3.5" />
                  Quit Chief
                </button>
              </div>
            ) : (
              <div className="mt-1 space-y-1 border-t border-border pt-2">
                <button
                  type="button"
                  onClick={() => setDesktopModeEnabled(!desktopModeEnabled)}
                  className="flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-muted hover:bg-surface hover:text-fg"
                >
                  <Monitor className="size-3.5" />
                  {desktopModeEnabled ? "Exit desktop mode" : "Desktop mode"}
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopOrbOnly(true)}
                  className="flex h-10 w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-xs text-muted hover:bg-surface hover:text-fg"
                  title="Switch to ambient floating orb view (Ctrl+Shift+C)"
                >
                  <Minimize2 className="size-3.5" />
                  Orb view
                </button>
              </div>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden">
            <Link to="/" className="flex items-center gap-2">
              <PresenceOrb state={presence} size="sm" />
              <span className="font-display text-lg">Chief</span>
            </Link>
            <div className="flex items-center gap-1">
              <Link
                to="/voice"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-muted"
                aria-label="Voice HUD"
              >
                <Mic className="size-4" />
              </Link>
              <CaptureDialog compact />
              <Link
                to="/settings"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-muted"
                aria-label="Settings"
              >
                <Settings className="size-4" />
              </Link>
            </div>
          </header>
          <LiveHudStrip />
          <main className="flex-1 px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8">{children}</main>
        </div>
      </div>

      {sync.error && (
        <div
          role="alert"
          className="fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-danger/30 bg-bg p-3 text-sm shadow-lg md:bottom-4"
        >
          <span className="text-muted">Sync issue: {sync.error}</span>
          <Button size="sm" variant="outline" onClick={sync.retrySave}>
            Retry
          </Button>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 md:hidden">
        <div className="grid grid-cols-6">
          {NAV.map((item) => {
            const active =
              item.to === "/"
                ? pathname === "/"
                : item.to === "/work"
                  ? pathname === "/work" || pathname.startsWith("/work/") || pathname === "/world"
                  : pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 px-0.5 text-[0.58rem] tracking-wide",
                  active ? "text-fg" : "text-subtle",
                )}
              >
                <item.icon className="size-4" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
