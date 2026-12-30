import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Monitor, ShieldCheck } from "lucide-react";
import { PresenceOrb } from "@/components/presence/orb";
import { Button } from "@/components/ui/button";
import { authClient, authEnabled, clearBearerToken, setBearerToken } from "@/lib/auth/client";
import { startGuestDemo } from "@/lib/auth/demo";
import { DEMO_NAME } from "@/lib/auth/demo-config";
import { enableBrowserDesktopMode } from "@/lib/companion/desktop-mode-store";
import { sampleWorld } from "@/lib/companion/seed";
import { useCompanion } from "@/lib/companion/store";
import { isElectronRuntime } from "@/lib/electron-bridge";

export const Route = createFileRoute("/demo")({ component: DemoPage });

/**
 * Shared Guest Demo entry for both browser and Electron desktop shell:
 * signs in via a single-hop server function (no client Origin/CSRF mismatch,
 * auto-creates/repairs the dedicated demo account, forwards cookies AND bearer
 * token for iframe compatibility), seeds a clean workspace, and enters Chief.
 */
function DemoPage() {
  const [status, setStatus] = useState<"idle" | "starting" | "error">("idle");
  const [modeChoice, setModeChoice] = useState<"standard" | "desktop">("standard");
  const [error, setError] = useState<string | null>(null);

  async function startDemo(desktopMode: boolean) {
    setModeChoice(desktopMode ? "desktop" : "standard");
    setStatus("starting");
    setError(null);
    try {
      if (desktopMode && !isElectronRuntime()) {
        enableBrowserDesktopMode(false);
      }

      // Local offline dev without auth enabled: seed the sample world directly.
      if (!authEnabled) {
        const state = useCompanion.getState();
        const fresh = sampleWorld(DEMO_NAME);
        state.importWorld({
          ...fresh,
          ambientModeEnabled: state.ambientModeEnabled,
          launchOnStartup: state.launchOnStartup,
          screenContextEnabled: state.screenContextEnabled,
          localFileAccessEnabled: state.localFileAccessEnabled,
          activeWindowAwarenessEnabled: state.activeWindowAwarenessEnabled,
          alwaysListening: state.alwaysListening,
          ambientNudgesEnabled: state.ambientNudgesEnabled,
          tabIdlePromptsEnabled: state.tabIdlePromptsEnabled,
        });
        window.location.replace("/");
        return;
      }

      // Clear any previous bearer token before requesting a fresh demo session.
      clearBearerToken();

      const res = await startGuestDemo();
      if (!res.ok) {
        setError(res.error || "Couldn't sign in to the guest demo.");
        setStatus("error");
        return;
      }

      if (res.token) {
        setBearerToken(res.token);
      }

      // Prime Better Auth client session state before entering the workspace.
      try {
        await authClient.getSession();
      } catch {
        // Hard navigation below will re-hydrate session from cookie/bearer token.
      }

      window.location.replace("/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn't start the guest demo.");
      setStatus("error");
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bg px-6 py-12">
      <div className="grain pointer-events-none absolute inset-0 opacity-60" />
      <section className="relative w-full max-w-md rounded-[var(--radius-xl)] bg-surface p-6 shadow-[var(--shadow-border)] sm:p-8">
        <div className="flex items-center gap-3">
          <PresenceOrb size="sm" />
          <div>
            <p className="font-display text-xl">Chief</p>
            <p className="text-xs text-subtle">The real product, no account needed</p>
          </div>
        </div>

        <div className="mt-8">
          <p className="text-xs tracking-[0.24em] text-muted uppercase">Guest demo</p>
          <h1 className="mt-2 font-display text-3xl">Try the whole thing</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            This isn't a mockup — it's the actual app, including chat, voice, and your World,
            running on a dedicated demo account. Works on both browser and Electron desktop,
            including Desktop Mode.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-[var(--radius-md)] bg-danger/10 p-3 text-sm text-danger"
          >
            {error}
          </p>
        )}

        <div className="mt-6 space-y-2.5">
          <Button
            className="w-full"
            disabled={status === "starting"}
            onClick={() => void startDemo(false)}
          >
            {status === "starting" && modeChoice === "standard"
              ? "Setting up your demo…"
              : "Continue to demo"}
            {status !== "starting" && <ArrowRight />}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={status === "starting"}
            onClick={() => void startDemo(true)}
          >
            <Monitor className="size-4" />
            {status === "starting" && modeChoice === "desktop"
              ? "Launching Desktop Mode…"
              : "Continue in Desktop Mode"}
          </Button>
        </div>

        <Link
          to={authEnabled ? "/login" : "/"}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
        >
          <ArrowLeft className="size-3.5" />
          {authEnabled ? "Back to sign in" : "Back to Chief"}
        </Link>

        <div className="mt-5 flex items-start gap-2 text-xs text-subtle">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
          <p>
            Shared demo account — its workspace resets to a clean seed every time anyone clicks
            Continue, so nothing you do here is permanent, and it never touches a real account.
          </p>
        </div>
      </section>
    </main>
  );
}
