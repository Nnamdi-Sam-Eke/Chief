import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

const SAFE_REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const SAFE_SLACK_CHANNEL_RE = /^[CGD][A-Z0-9]{6,18}$/;
const SAFE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function fetchJson(url: string, init: RequestInit, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches failing GitHub Actions job logs/annotations for the configured GITHUB_REPO.
 */
export const getGitHubCiLogs = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const token = process.env.GITHUB_TOKEN?.trim();
    const repo = process.env.GITHUB_REPO?.trim();
    if (!token || !repo || !SAFE_REPO_RE.test(repo)) {
      return {
        ok: false as const,
        error: "Set GITHUB_TOKEN and GITHUB_REPO (owner/repo) on the server first.",
      };
    }
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "Chief-Companion",
    };
    const runsRes = await fetchJson(
      `https://api.github.com/repos/${repo}/actions/runs?per_page=10`,
      { headers },
    );
    if (!runsRes.ok) {
      return { ok: false as const, error: `GitHub returned ${runsRes.status}.` };
    }
    const runsBody = (await runsRes.json()) as {
      workflow_runs?: Array<{
        id: number;
        name?: string;
        head_branch?: string;
        conclusion?: string | null;
        html_url?: string;
        updated_at?: string;
      }>;
    };
    const failing = (runsBody.workflow_runs ?? []).find(
      (r) => r.conclusion === "failure" || r.conclusion === "timed_out",
    );
    if (!failing) {
      return { ok: true as const, found: false as const, message: `No failing CI runs in ${repo}.` };
    }
    const jobsRes = await fetchJson(
      `https://api.github.com/repos/${repo}/actions/runs/${failing.id}/jobs`,
      { headers },
    );
    const failedSteps: string[] = [];
    if (jobsRes.ok) {
      const jobsBody = (await jobsRes.json()) as {
        jobs?: Array<{
          name?: string;
          conclusion?: string | null;
          steps?: Array<{ name?: string; conclusion?: string | null }>;
        }>;
      };
      for (const job of jobsBody.jobs ?? []) {
        if (job.conclusion === "failure" || job.conclusion === "timed_out") {
          const bad = (job.steps ?? [])
            .filter((s) => s.conclusion === "failure")
            .map((s) => s.name || "unnamed step");
          failedSteps.push(
            `${job.name || "job"}${bad.length ? `: ${bad.join(", ")}` : ""}`,
          );
        }
      }
    }
    return {
      ok: true as const,
      found: true as const,
      repo,
      runId: failing.id,
      name: failing.name || "CI",
      branch: failing.head_branch || "main",
      url: failing.html_url || "",
      updatedAt: failing.updated_at || "",
      failedSteps,
    };
  });

/**
 * Creates a real GitHub issue on GITHUB_REPO after explicit user confirmation.
 */
export const createGitHubIssue = createServerFn({ method: "POST" })
  .validator((input: { title: string; body: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const token = process.env.GITHUB_TOKEN?.trim();
    const repo = process.env.GITHUB_REPO?.trim();
    if (!token || !repo || !SAFE_REPO_RE.test(repo)) {
      return {
        ok: false as const,
        error: "Set GITHUB_TOKEN and GITHUB_REPO (owner/repo) on the server first.",
      };
    }
    const title = data.title.trim().slice(0, 140);
    const body = data.body.trim().slice(0, 4000);
    if (!title) return { ok: false as const, error: "Issue title is required." };

    const res = await fetchJson(`https://api.github.com/repos/${repo}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "Chief-Companion",
      },
      body: JSON.stringify({ title, body }),
    });
    if (!res.ok) {
      return { ok: false as const, error: `GitHub returned ${res.status} creating issue.` };
    }
    const created = (await res.json()) as { number?: number; html_url?: string };
    return {
      ok: true as const,
      number: created.number,
      url: created.html_url || "",
    };
  });

/**
 * Posts a real Slack message to SLACK_CHANNEL_ID after explicit confirmation.
 */
export const postSlackMessage = createServerFn({ method: "POST" })
  .validator((input: { text: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const token = process.env.SLACK_BOT_TOKEN?.trim();
    const channel = process.env.SLACK_CHANNEL_ID?.trim();
    if (!token || !channel || !SAFE_SLACK_CHANNEL_RE.test(channel)) {
      return {
        ok: false as const,
        error: "Set SLACK_BOT_TOKEN and SLACK_CHANNEL_ID on the server first.",
      };
    }
    const text = data.text.trim().slice(0, 2500);
    if (!text) return { ok: false as const, error: "Message text is required." };

    const res = await fetchJson("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ channel, text }),
    });
    if (!res.ok) {
      return { ok: false as const, error: `Slack returned ${res.status}.` };
    }
    const body = (await res.json()) as { ok?: boolean; error?: string; ts?: string };
    if (!body.ok) {
      return { ok: false as const, error: `Slack error: ${body.error || "check chat:write scope."}` };
    }
    return { ok: true as const, ts: body.ts || "" };
  });

/**
 * Creates a Google Calendar event using the signed-in user's Google OAuth token.
 * Reports honestly if only read-only calendar scope is granted.
 */
export const createCalendarEvent = createServerFn({ method: "POST" })
  .validator((input: { summary: string; startIso: string; durationMinutes?: number; description?: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ access_token: string }>`
      select "access_token" from "oauth_tokens"
      where "provider" = 'google' and "user_id" = ${context.userId}
      limit 1
    `;
    const accessToken = rows[0]?.access_token;
    if (!accessToken) {
      return { ok: false as const, error: "Google Calendar is not connected yet." };
    }
    const startMs = new Date(data.startIso).getTime();
    if (Number.isNaN(startMs)) {
      return { ok: false as const, error: "Invalid event start time." };
    }
    const durationMs = Math.max(5, Math.min(480, data.durationMinutes ?? 30)) * 60_000;
    const summary = data.summary.trim().slice(0, 140);
    if (!summary) return { ok: false as const, error: "Event title is required." };

    const res = await fetchJson(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summary,
          description: (data.description ?? "").slice(0, 1200),
          start: { dateTime: new Date(startMs).toISOString() },
          end: { dateTime: new Date(startMs + durationMs).toISOString() },
        }),
      },
    );
    if (res.status === 403) {
      return {
        ok: false as const,
        error: "Your Google connection is currently read-only. Reconnect with calendar.events write scope to create events.",
      };
    }
    if (!res.ok) {
      return { ok: false as const, error: `Google Calendar returned ${res.status}.` };
    }
    const created = (await res.json()) as { htmlLink?: string; id?: string };
    return { ok: true as const, id: created.id || "", url: created.htmlLink || "" };
  });

/**
 * Sends a plain-text email via GMAIL_ACCESS_TOKEN (gmail.send scope) after
 * explicit confirmation. Zero mock sends when unconfigured.
 */
export const sendGmailMessage = createServerFn({ method: "POST" })
  .validator((input: { to: string; subject: string; body: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const token = process.env.GMAIL_ACCESS_TOKEN?.trim();
    if (!token) {
      return {
        ok: false as const,
        error: "Set GMAIL_ACCESS_TOKEN (with gmail.send scope) on the server first.",
      };
    }
    const to = data.to.trim();
    const subject = data.subject.trim().slice(0, 180);
    const body = data.body.trim().slice(0, 6000);
    if (!SAFE_EMAIL_RE.test(to)) {
      return { ok: false as const, error: "Recipient email is invalid." };
    }
    if (!subject || !body) {
      return { ok: false as const, error: "Subject and message body are required." };
    }

    const rfc822 = `To: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${body}`;
    const raw = Buffer.from(rfc822, "utf8").toString("base64url");
    const res = await fetchJson(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw }),
      },
    );
    if (res.status === 403) {
      return { ok: false as const, error: "GMAIL_ACCESS_TOKEN needs gmail.send scope." };
    }
    if (!res.ok) {
      return { ok: false as const, error: `Gmail returned ${res.status}.` };
    }
    return { ok: true as const };
  });
