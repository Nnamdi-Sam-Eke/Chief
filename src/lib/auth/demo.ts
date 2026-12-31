import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { sampleWorld } from "@/lib/companion/seed";
import { DEMO_EMAIL, DEMO_NAME, DEMO_PASSWORD } from "./demo-config";

type DemoStartResult =
  | { ok: true; token: string | null }
  | { ok: false; error: string };

async function writeDemoWorld(userId: string) {
  const { getSql } = await import("@/lib/db");
  const world = sampleWorld("Guest");
  const sql = await getSql();
  await sql`
    insert into "companion_world" ("id", "user_id", "world", "updated_at")
    values (${userId}, ${userId}, ${JSON.stringify(world)}::jsonb, current_timestamp)
    on conflict ("user_id") where "user_id" is not null
    do update set "world" = excluded."world", "updated_at" = excluded."updated_at"
  `;
}

/**
 * Ensures the dedicated guest demo account exists and its credential password
 * matches DEMO_PASSWORD. Strictly scoped to DEMO_EMAIL — never touches any
 * other user account.
 */
async function repairDemoCredentialAccount(): Promise<boolean> {
  const { randomUUID } = await import("node:crypto");
  const { auth } = await import("@/lib/auth/server");
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();

  const users = await sql<{ id: string }>`
    select "id" from "user" where "email" = ${DEMO_EMAIL} limit 1
  `;
  const demoUser = users[0];
  if (!demoUser) return false;

  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(DEMO_PASSWORD);
  const accounts = await sql<{ id: string }>`
    select "id" from "account"
    where "userId" = ${demoUser.id} and "providerId" = 'credential'
    limit 1
  `;

  if (accounts[0]) {
    await sql`
      update "account"
      set "password" = ${passwordHash}, "accountId" = ${demoUser.id}, "updatedAt" = current_timestamp
      where "id" = ${accounts[0].id} and "userId" = ${demoUser.id}
    `;
  } else {
    await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", "password", "createdAt", "updatedAt")
      values (${randomUUID()}, ${demoUser.id}, 'credential', ${demoUser.id}, ${passwordHash}, current_timestamp, current_timestamp)
    `;
  }
  return true;
}

async function forwardAuthCookies(headers: Headers) {
  try {
    const { appendResponseHeader } = await import("@tanstack/react-start/server");
    const getSetCookie = (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
    const cookies =
      typeof getSetCookie === "function"
        ? getSetCookie.call(headers)
        : headers.get("set-cookie")
          ? [headers.get("set-cookie") as string]
          : [];
    for (const cookie of cookies) {
      appendResponseHeader("set-cookie", cookie);
    }
  } catch (err) {
    console.error("[demo] Could not forward auth cookies:", err);
  }
}

/**
 * Single-hop server-side Guest Demo launcher shared by browser and Electron.
 *
 * Running sign-in / sign-up inside a server function avoids browser-side
 * Origin/CSRF mismatches across Vercel, Cloud Run previews, localhost, and
 * Electron, repairs stale demo credential rows automatically (strictly for
 * DEMO_EMAIL), forwards real Better Auth cookies, AND returns the signed
 * bearer token so partitioned iframes stay signed in cleanly.
 */
export const startGuestDemo = createServerFn({ method: "POST" }).handler(
  async (): Promise<DemoStartResult> => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();

    const { ensureDbReady } = await import("@/lib/db");
    const { auth } = await import("@/lib/auth/server");

    try {
      await ensureDbReady();
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Database unavailable.";
      console.error("[demo] DB init failed:", err);
      return { ok: false, error: `Guest demo couldn't reach the database (${detail}).` };
    }

    type AuthCallResult = {
      headers: Headers;
      response?: {
        token?: string | null;
        user?: { id?: string; email?: string | null };
      };
    };

    const signInOnce = async (): Promise<AuthCallResult> =>
      auth.api.signInEmail({
        body: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
        returnHeaders: true,
      });

    const signUpDemo = async (): Promise<AuthCallResult> =>
      auth.api.signUpEmail({
        body: { name: DEMO_NAME, email: DEMO_EMAIL, password: DEMO_PASSWORD },
        returnHeaders: true,
      });

    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const existingUsers = await sql<{ id: string }>`
      select "id" from "user" where "email" = ${DEMO_EMAIL} limit 1
    `;

    let result: AuthCallResult | null = null;

    if (existingUsers.length === 0) {
      try {
        result = await signUpDemo();
      } catch (signUpError) {
        // Handle a concurrent first-visit sign-up or partially created row cleanly.
        try {
          result = await signInOnce();
        } catch {
          try {
            const repaired = await repairDemoCredentialAccount();
            if (repaired) {
              result = await signInOnce();
            } else {
              const detail =
                signUpError instanceof Error ? signUpError.message : "Account creation failed.";
              console.error("[demo] Demo account creation failed:", signUpError);
              return { ok: false, error: `Couldn't start guest demo: ${detail}` };
            }
          } catch (repairError) {
            const detail =
              repairError instanceof Error ? repairError.message : "Sign-in failed.";
            console.error("[demo] Demo credential repair failed:", repairError);
            return { ok: false, error: `Couldn't sign in to the guest demo: ${detail}` };
          }
        }
      }
    } else {
      try {
        result = await signInOnce();
      } catch {
        // Self-heal stale demo credential rows silently (strictly scoped to DEMO_EMAIL).
        try {
          const repaired = await repairDemoCredentialAccount();
          if (repaired) {
            result = await signInOnce();
          } else {
            result = await signUpDemo();
          }
        } catch (repairError) {
          const detail =
            repairError instanceof Error ? repairError.message : "Sign-in failed.";
          console.error("[demo] Demo credential repair failed:", repairError);
          return { ok: false, error: `Couldn't sign in to the guest demo: ${detail}` };
        }
      }
    }

    if (!result) {
      return { ok: false, error: "Couldn't sign in to the guest demo." };
    }

    const userId = result.response?.user?.id;
    const userEmail = result.response?.user?.email;
    if (!userId || userEmail !== DEMO_EMAIL) {
      return { ok: false, error: "Guest demo session did not match the demo account." };
    }

    await forwardAuthCookies(result.headers);

    try {
      await writeDemoWorld(userId);
    } catch (err) {
      console.error("[demo] Failed to seed demo world:", err);
      return {
        ok: false,
        error: "Signed in to the demo account, but couldn't reset its sample workspace.",
      };
    }

    const bearer =
      result.headers.get("set-auth-token") ??
      result.response?.token ??
      null;
    return { ok: true, token: bearer };
  },
);

/**
 * Overwrites the SIGNED-IN account's companion_world row with a fresh
 * populated sample world, so every "Continue to demo" click starts from
 * the same known-good, fully-featured state regardless of what a previous
 * demo session left behind.
 *
 * Safety: refuses to run unless the signed-in account's email is DEMO_EMAIL.
 */
export const resetDemoWorld = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSessionUser } = await import("@/lib/auth/verify.server");
    const user = await getSessionUser(context.bearerToken);
    if (!user || user.email !== DEMO_EMAIL) {
      return { ok: false as const, error: "Not the demo account." };
    }
    await writeDemoWorld(context.userId);
    return { ok: true as const };
  });
