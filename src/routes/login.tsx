import { useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, KeyRound, ScanEye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PresenceOrb } from "@/components/presence/orb";
import { authClient, authEnabled } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { user, isPending: sessionPending } = useCurrentUserState();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authEnabled) return <Navigate to="/" />;
  if (!sessionPending && user) return <Navigate to="/" />;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === "sign-up"
          ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
          : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || "We couldn't complete that request.");
        return;
      }
      window.location.replace("/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't complete that request.");
    } finally {
      setBusy(false);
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
            <p className="text-xs text-subtle">Your private workspace, wherever you are</p>
          </div>
        </div>

        <div className="mt-8">
          <p className="text-xs tracking-[0.24em] text-muted uppercase">Your account</p>
          <h1 className="mt-2 font-display text-3xl">
            {mode === "sign-in" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sign in on each device to keep your Chief world in sync.
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={(event) => void submit(event)}>
          {mode === "sign-up" && (
            <label className="block space-y-2">
              <span className="text-xs tracking-wide text-subtle uppercase">Name</span>
              <Input
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </label>
          )}
          <label className="block space-y-2">
            <span className="text-xs tracking-wide text-subtle uppercase">Email</span>
            <Input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-xs tracking-wide text-subtle uppercase">Password</span>
            <Input
              type="password"
              autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
              minLength={mode === "sign-up" ? 8 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "sign-up" ? "At least 8 characters" : "Your password"}
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-[var(--radius-md)] bg-danger/10 p-3 text-sm text-danger"
            >
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}
            {!busy && <ArrowRight />}
          </Button>
        </form>

        <Link
          to="/demo"
          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-surface-2 px-4 text-sm font-medium text-fg transition-colors hover:bg-surface"
        >
          <ScanEye className="size-4" />
          Explore a clean demo
        </Link>
        <p className="mt-2 text-center text-xs text-subtle">
          The real app, on a shared demo account that resets each time — not your workspace.
        </p>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-subtle">
          <KeyRound className="size-3.5" />
          Your workspace is private to your account.
        </div>
        <p className="mt-5 text-center text-sm text-muted">
          {mode === "sign-in" ? "New to Chief?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="font-medium text-fg underline underline-offset-4"
            onClick={() => {
              setMode((current) => (current === "sign-in" ? "sign-up" : "sign-in"));
              setError(null);
            }}
          >
            {mode === "sign-in" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
    </main>
  );
}
