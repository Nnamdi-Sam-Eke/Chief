import { defineHandler } from "nitro";
import { timingSafeEqual } from "node:crypto";
import { getSql } from "@/lib/db";
import { auth } from "@/lib/auth/server";

const STATE_COOKIE = "__Host-chief-google-oauth-state";
const CLEAR_STATE_COOKIE = `${STATE_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

function redirect(location: string) {
  return new Response(null, {
    status: 302,
    headers: { Location: location, "Set-Cookie": CLEAR_STATE_COOKIE },
  });
}

function stateCookie(headers: Headers): string | null {
  const cookie = headers.get("cookie");
  if (!cookie) return null;
  const prefix = `${STATE_COOKIE}=`;
  const entry = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return entry ? entry.slice(prefix.length) : null;
}

function stateMatches(expected: string | null, actual: string | null): boolean {
  if (!expected || !actual) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(actual);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * GET /oauth/google/callback — Google redirects here with ?code=... after
 * the user approves the consent screen. Exchanges the code for tokens,
 * stores them, sends them back to Settings.
 */
export default defineHandler(async (event) => {
  const url = new URL(event.req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const session = await auth.api.getSession({ headers: event.req.headers });
  if (!session?.user) return redirect("/login");
  if (!stateMatches(stateCookie(event.req.headers), url.searchParams.get("state"))) {
    return redirect("/settings?google=error&reason=invalid_state");
  }
  if (error) return redirect(`/settings?google=error&reason=${encodeURIComponent(error)}`);
  if (!code) {
    return redirect("/settings?google=error&reason=missing_code");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    return new Response("Google Calendar isn't configured yet.", { status: 500 });
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) {
    return redirect("/settings?google=error&reason=token_exchange_failed");
  }

  const body = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!body.access_token || !body.refresh_token) {
    // No refresh_token usually means the account already granted access
    // before without `prompt=consent` taking effect — reconnecting from
    // Settings (which always sends prompt=consent) should fix it.
    return redirect("/settings?google=error&reason=no_refresh_token");
  }

  const expiresAt = new Date(Date.now() + (body.expires_in ?? 3600) * 1000).toISOString();
  const sql = await getSql();
  await sql`
    insert into "oauth_tokens" ("provider", "user_id", "access_token", "refresh_token", "expires_at")
    values ('google', ${session.user.id}, ${body.access_token}, ${body.refresh_token}, ${expiresAt})
    on conflict ("user_id", "provider") where "user_id" is not null
    do update set
      "access_token" = excluded."access_token",
      "refresh_token" = excluded."refresh_token",
      "expires_at" = excluded."expires_at"
  `;

  return redirect("/settings?google=connected");
});
