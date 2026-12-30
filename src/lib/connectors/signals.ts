import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getUpcomingEvents } from "@/lib/integrations/google-calendar.server";
import type { ConnectorStatus, ProactiveNudge } from "@/lib/companion/proactive-store";

const SAFE_REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const SAFE_SLACK_CHANNEL_RE = /^[CGD][A-Z0-9]{6,18}$/;

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export interface ConnectorSignalsResult {
  connectors: ConnectorStatus[];
  nudges: ProactiveNudge[];
  checkedAt: string;
}

/**
 * Reads real, configured server-side signals across Google Calendar, GitHub,
 * Slack, and Gmail. Unconfigured connectors are reported honestly with the
 * expected server env var — never mocked.
 */
export const getConnectorSignals = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ConnectorSignalsResult> => {
    const connectors: ConnectorStatus[] = [];
    const nudges: ProactiveNudge[] = [];
    const now = Date.now();

    // 1. Google Calendar (reuses existing per-user OAuth token)
    try {
      const events = await getUpcomingEvents(context.userId, 5);
      if (events === null) {
        connectors.push({
          id: "google_calendar",
          label: "Google Calendar",
          status: "unconfigured",
          summary: "Not connected yet. Connect below for read-only meeting awareness.",
        });
      } else {
        connectors.push({
          id: "google_calendar",
          label: "Google Calendar",
          status: "connected",
          summary:
            events.length === 0
              ? "Connected · no upcoming events."
              : `Connected · ${events.length} upcoming event${events.length === 1 ? "" : "s"}.`,
        });

        for (const event of events) {
          if (!event.start) continue;
          const startMs = new Date(event.start).getTime();
          if (Number.isNaN(startMs)) continue;
          const minsAway = Math.round((startMs - now) / 60_000);
          if (minsAway >= -5 && minsAway <= 60) {
            const label =
              minsAway <= 1
                ? "starting now"
                : `in ${minsAway} min`;
            nudges.push({
              id: `cal:${event.summary}:${event.start}`,
              source: "google_calendar",
              severity: minsAway <= 15 ? "urgent" : "attention",
              title: `${event.summary} (${label})`,
              detail: "Upcoming meeting from Google Calendar.",
              prompt: `My meeting "${event.summary}" starts ${label}. Give me a quick 3-bullet prep brief and any open commitments related to it.`,
              timestamp: event.start,
            });
            break;
          }
        }
      }
    } catch {
      connectors.push({
        id: "google_calendar",
        label: "Google Calendar",
        status: "error",
        summary: "Could not reach Google Calendar right now.",
      });
    }

    // 2. GitHub (optional server-side GITHUB_TOKEN + GITHUB_REPO)
    const githubToken = process.env.GITHUB_TOKEN?.trim();
    const githubRepo = process.env.GITHUB_REPO?.trim();
    if (!githubToken) {
      connectors.push({
        id: "github",
        label: "GitHub",
        status: "unconfigured",
        summary: "Optional server connector for CI failures and open PR checks.",
        envVar: "GITHUB_TOKEN",
      });
    } else if (githubRepo && SAFE_REPO_RE.test(githubRepo)) {
      try {
        const headers = {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "Chief-Companion",
        };
        const [runsRes, prsRes] = await Promise.all([
          fetchWithTimeout(
            `https://api.github.com/repos/${githubRepo}/actions/runs?per_page=3`,
            { headers },
          ),
          fetchWithTimeout(
            `https://api.github.com/repos/${githubRepo}/pulls?state=open&per_page=5`,
            { headers },
          ),
        ]);
        if (!runsRes.ok) {
          connectors.push({
            id: "github",
            label: "GitHub",
            status: "error",
            summary: `GitHub API returned ${runsRes.status} for ${githubRepo}.`,
          });
        } else {
          const runsBody = (await runsRes.json()) as {
            workflow_runs?: Array<{
              id: number;
              name?: string;
              head_branch?: string;
              conclusion?: string | null;
              updated_at?: string;
            }>;
          };
          const prsBody = prsRes.ok
            ? ((await prsRes.json()) as Array<{ number: number; title?: string }>)
            : [];
          const latestRun = runsBody.workflow_runs?.[0];
          const failedRun = runsBody.workflow_runs?.find(
            (r) => r.conclusion === "failure" || r.conclusion === "timed_out",
          );
          connectors.push({
            id: "github",
            label: "GitHub",
            status: "connected",
            summary: `Connected · ${githubRepo} · ${prsBody.length} open PR${prsBody.length === 1 ? "" : "s"}${latestRun?.conclusion ? ` · CI ${latestRun.conclusion}` : ""}.`,
          });
          if (failedRun) {
            nudges.push({
              id: `gh:run:${failedRun.id}`,
              source: "github",
              severity: "urgent",
              title: `CI failed on ${failedRun.head_branch || githubRepo}`,
              detail: failedRun.name || "Recent GitHub Actions run failed.",
              prompt: `GitHub Actions run "${failedRun.name || "CI"}" failed on branch "${failedRun.head_branch || "main"}" in ${githubRepo}. Help me triage what to check first and propose a Pilot investigation mission.`,
              timestamp: failedRun.updated_at || new Date().toISOString(),
            });
          } else if (prsBody.length > 0) {
            nudges.push({
              id: `gh:prs:${githubRepo}:${prsBody.length}`,
              source: "github",
              severity: "info",
              title: `${prsBody.length} open PR${prsBody.length === 1 ? "" : "s"} in ${githubRepo}`,
              detail: prsBody[0]?.title || "Pull requests awaiting review.",
              prompt: `I have ${prsBody.length} open pull request(s) in ${githubRepo}. What should I review first?`,
              timestamp: new Date().toISOString(),
            });
          }
        }
      } catch {
        connectors.push({
          id: "github",
          label: "GitHub",
          status: "error",
          summary: "Could not reach GitHub API right now.",
        });
      }
    } else {
      connectors.push({
        id: "github",
        label: "GitHub",
        status: "unconfigured",
        summary: "GITHUB_TOKEN is set — add GITHUB_REPO (owner/repo) to monitor CI & PRs.",
        envVar: "GITHUB_REPO",
      });
    }

    // 3. Slack (optional server-side SLACK_BOT_TOKEN + SLACK_CHANNEL_ID)
    const slackToken = process.env.SLACK_BOT_TOKEN?.trim();
    const slackChannel = process.env.SLACK_CHANNEL_ID?.trim();
    if (!slackToken) {
      connectors.push({
        id: "slack",
        label: "Slack",
        status: "unconfigured",
        summary: "Optional server connector for recent team channel activity.",
        envVar: "SLACK_BOT_TOKEN",
      });
    } else if (!slackChannel || !SAFE_SLACK_CHANNEL_RE.test(slackChannel)) {
      connectors.push({
        id: "slack",
        label: "Slack",
        status: "unconfigured",
        summary: "SLACK_BOT_TOKEN is set — add SLACK_CHANNEL_ID to monitor a channel.",
        envVar: "SLACK_CHANNEL_ID",
      });
    } else {
      try {
        const res = await fetchWithTimeout(
          `https://slack.com/api/conversations.history?channel=${encodeURIComponent(slackChannel)}&limit=5`,
          { headers: { Authorization: `Bearer ${slackToken}` } },
        );
        if (!res.ok) {
          connectors.push({
            id: "slack",
            label: "Slack",
            status: "error",
            summary: `Slack API returned ${res.status}.`,
          });
        } else {
          const body = (await res.json()) as {
            ok?: boolean;
            error?: string;
            messages?: Array<{ ts?: string; text?: string }>;
          };
          if (!body.ok) {
            connectors.push({
              id: "slack",
              label: "Slack",
              status: "error",
              summary: `Slack error: ${body.error || "check bot scope"}.`,
            });
          } else {
            const count = body.messages?.length ?? 0;
            const latestTs = body.messages?.[0]?.ts
              ? Number(body.messages[0].ts) * 1000
              : 0;
            connectors.push({
              id: "slack",
              label: "Slack",
              status: "connected",
              summary: `Connected · ${count} recent message${count === 1 ? "" : "s"} in monitored channel.`,
            });
            if (latestTs > 0 && now - latestTs < 30 * 60_000) {
              nudges.push({
                id: `slack:${slackChannel}:${body.messages?.[0]?.ts}`,
                source: "slack",
                severity: "info",
                title: "Recent activity in Slack",
                detail: (body.messages?.[0]?.text || "New channel message").slice(0, 90),
                prompt: `There is recent activity in our Slack channel: "${(body.messages?.[0]?.text || "").slice(0, 180)}". Do I need to respond or track a commitment?`,
                timestamp: new Date(latestTs).toISOString(),
              });
            }
          }
        }
      } catch {
        connectors.push({
          id: "slack",
          label: "Slack",
          status: "error",
          summary: "Could not reach Slack right now.",
        });
      }
    }

    // 4. Gmail (optional server-side GMAIL_ACCESS_TOKEN with read-only metadata scope)
    const gmailToken = process.env.GMAIL_ACCESS_TOKEN?.trim();
    if (!gmailToken) {
      connectors.push({
        id: "gmail",
        label: "Gmail",
        status: "unconfigured",
        summary: "Optional read-only inbox count connector (requires Gmail read token).",
        envVar: "GMAIL_ACCESS_TOKEN",
      });
    } else {
      try {
        const res = await fetchWithTimeout(
          "https://gmail.googleapis.com/gmail/v1/users/me/messages?q=is:unread&maxResults=10",
          { headers: { Authorization: `Bearer ${gmailToken}` } },
        );
        if (!res.ok) {
          connectors.push({
            id: "gmail",
            label: "Gmail",
            status: "error",
            summary: `Gmail API returned ${res.status}.`,
          });
        } else {
          const body = (await res.json()) as {
            resultSizeEstimate?: number;
            messages?: Array<{ id: string }>;
          };
          const unread = body.messages?.length ?? body.resultSizeEstimate ?? 0;
          connectors.push({
            id: "gmail",
            label: "Gmail",
            status: "connected",
            summary: `Connected · ${unread} unread message${unread === 1 ? "" : "s"}.`,
          });
          if (unread >= 5) {
            nudges.push({
              id: `gmail:unread:${unread}`,
              source: "gmail",
              severity: "attention",
              title: `${unread} unread emails in inbox`,
              detail: "Consider a quick triage pass.",
              prompt: `I have ${unread} unread emails in Gmail. Help me plan a quick 10-minute triage block.`,
              timestamp: new Date().toISOString(),
            });
          }
        }
      } catch {
        connectors.push({
          id: "gmail",
          label: "Gmail",
          status: "error",
          summary: "Could not reach Gmail right now.",
        });
      }
    }

    return {
      connectors,
      nudges,
      checkedAt: new Date().toISOString(),
    };
  });
