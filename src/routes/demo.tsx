import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PresenceOrb } from "@/components/presence/orb";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { resetDemoWorld } from "@/lib/auth/demo";
import { DEMO_EMAIL, DEMO_NAME, DEMO_PASSWORD } from "@/lib/auth/demo-config";

export const Route = createFileRoute("/demo")({ component: DemoPage });

/**
 * This used to be a fully static, hand-built mockup of the app (fake nav,
 * local-only useState for "projects"/"memories", no chat, no voice). That
 * meant it couldn't actually be used to test whether the real product
 * worked. This replaces it with a real signed-in session: "Continue to
 * demo" signs the browser in as one dedicated demo account (creating it the
 * first time), resets that account's world to a fresh populated seed, and
 * sends you into the ACTUAL app — Command, Talk (chat + voice both really
 * work), World, Work, Memory, Settings, all of it, exactly like signing in
 * for real. See demo-config.ts for the trade-off that comes with a
 * client-visible shared password.
 */
function DemoPage() {
  const [status, setStatus] = useState<"idle" | "starting" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function startDemo() {
    setStatus("starting");
    setError(null);
    try {
      const signInResult = await authClient.signIn.email({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      });
      if (signInResult.error) {
        // First-ever demo visit: the account doesn't exist yet. Sign-up signs
        // the browser in immediately on success, same as sign-in would.
        const signUpResult = await authClient.signUp.email({
          name: DEMO_NAME,
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
        });
        if (signUpResult.error) {
          setError(signUpResult.error.message || "Couldn't start the demo.");
          setStatus("error");
          return;
        }
      }

      const reset = await resetDemoWorld();
      if (!reset.ok) {
        setError(reset.error);
        setStatus("error");
        return;
      }

      // Hard navigation, not router.navigate(): the session cookie just
      // changed and SSR/the auth client need a fresh load to pick it up.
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
            running on a dedicated demo account. It starts fresh and populated every time.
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

        <Button className="mt-6 w-full" disabled={status === "starting"} onClick={() => void startDemo()}>
          {status === "starting" ? "Setting up your demo…" : "Continue to demo"}
          {status !== "starting" && <ArrowRight />}
        </Button>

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
