import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { PresenceOrb } from "@/components/presence/orb";
import { Button } from "@/components/ui/button";
import { authClient, authEnabled, clearBearerToken } from "@/lib/auth/client";
import { resetDemoWorld } from "@/lib/auth/demo";
import { DEMO_EMAIL, DEMO_NAME, DEMO_PASSWORD } from "@/lib/auth/demo-config";
import { sampleWorld } from "@/lib/companion/seed";
import { useCompanion } from "@/lib/companion/store";

export const Route = createFileRoute("/demo")({ component: DemoPage });

const PRE_DEMO_SIGNOUT_TIMEOUT_MS = 2000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), ms);
    void promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch(() => {
        window.clearTimeout(timer);
        resolve(null);
      });
  });
}

function isMissingAccountError(error: { code?: string; status?: number; message?: string }): boolean {
  const code = (error.code ?? "").toUpperCase();
  const message = (error.message ?? "").toLowerCase();
  return (
    error.status === 401 ||
    error.status === 404 ||
    code.includes("INVALID_EMAIL_OR_PASSWORD") ||
    code.includes("USER_NOT_FOUND") ||
    code.includes("INVALID_CREDENTIALS") ||
    message.includes("invalid email or password") ||
    message.includes("user not found")
  );
}

function isAlreadyExistsError(error: { code?: string; status?: number; message?: string }): boolean {
  const code = (error.code ?? "").toUpperCase();
  const message = (error.message ?? "").toLowerCase();
  return (
    error.status === 422 ||
    code.includes("USER_ALREADY_EXISTS") ||
    code.includes("ALREADY_EXISTS") ||
    message.includes("already exists")
  );
}

/**
 * Real signed-in Guest Demo flow shared by both web and Electron desktop shell:
 * signs in as one dedicated demo account (creating it on first visit), resets
 * only that demo account's world to a fresh populated seed, and enters the
 * actual app (Command, Talk, World, Work, Missions, Pilot, Memory, Settings).
 */
function DemoPage() {
  const [status, setStatus] = useState<"idle" | "starting" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function startDemo() {
    setStatus("starting");
    setError(null);
    try {
      // When auth is disabled (local offline dev), seed the sample world locally
      // without attempting a Better Auth sign-in against an inactive auth server.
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

      // Drop any active session/bearer token first so opening Guest Demo from
      // the Electron tray or orb menu while signed in switches identity cleanly.
      clearBearerToken();
      await withTimeout(authClient.signOut(), PRE_DEMO_SIGNOUT_TIMEOUT_MS);
      clearBearerToken();

      const signInResult = await authClient.signIn.email({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      });

      if (signInResult.error) {
        if (!isMissingAccountError(signInResult.error)) {
          setError(signInResult.error.message || "Couldn't sign in to the guest demo.");
          setStatus("error");
          return;
        }

        // First-ever demo visit: create the dedicated demo account and sign in.
        const signUpResult = await authClient.signUp.email({
          name: DEMO_NAME,
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
        });
        if (signUpResult.error) {
          if (isAlreadyExistsError(signUpResult.error)) {
            const retrySignIn = await authClient.signIn.email({
              email: DEMO_EMAIL,
              password: DEMO_PASSWORD,
            });
            if (retrySignIn.error) {
              setError(retrySignIn.error.message || "Couldn't sign in to the guest demo.");
              setStatus("error");
              return;
            }
          } else {
            setError(signUpResult.error.message || "Couldn't start the demo.");
            setStatus("error");
            return;
          }
        }
      }

      // Allow session cookie/bearer state to settle before resetting the demo row.
      await withTimeout(authClient.getSession(), PRE_DEMO_SIGNOUT_TIMEOUT_MS);

      const reset = await resetDemoWorld();
      if (!reset.ok) {
        setError(reset.error);
        setStatus("error");
        return;
      }

      // Hard navigation ensures SSR and auth hooks boot cleanly with the demo session.
      window.location.replace("/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Couldn't start the demo.");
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
            running on a dedicated demo account. Works the same on web and the desktop shell.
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

        <Button
          className="mt-6 w-full"
          disabled={status === "starting"}
          onClick={() => void startDemo()}
        >
          {status === "starting" ? "Setting up your demo…" : "Continue to demo"}
          {status !== "starting" && <ArrowRight />}
        </Button>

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
