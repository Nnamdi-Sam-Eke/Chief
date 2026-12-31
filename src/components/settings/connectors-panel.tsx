import { useState } from "react";
import { CalendarPlus, GitPullRequest, Mail, MessageSquarePlus, RefreshCw, TerminalSquare } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createCalendarEvent,
  createGitHubIssue,
  getGitHubCiLogs,
  postSlackMessage,
  sendGmailMessage,
} from "@/lib/connectors/actions";
import { getConnectorSignals } from "@/lib/connectors/signals";
import { useProactiveStore } from "@/lib/companion/proactive-store";

const STATUS_LABEL: Record<string, string> = {
  connected: "Connected",
  unconfigured: "Not set up",
  error: "Check needed",
};

type ActionPanel = "none" | "github-issue" | "slack" | "calendar" | "gmail";

type ConnectorsPanelProps = {
  googleConnected?: boolean | null;
  googleBusy?: boolean;
  onConnectGoogle?: () => void;
  onDisconnectGoogle?: () => void;
};

/**
 * Shows live server-side connector health (Google Calendar, GitHub, Slack,
 * Gmail) plus explicitly confirmed two-way quick actions. Zero mock sends.
 */
export function ConnectorsPanel({
  googleConnected = null,
  googleBusy = false,
  onConnectGoogle,
  onDisconnectGoogle,
}: ConnectorsPanelProps = {}) {
  const connectors = useProactiveStore((s) => s.connectors);
  const lastCheckedAt = useProactiveStore((s) => s.lastCheckedAt);
  const loading = useProactiveStore((s) => s.loading);
  const nudges = useProactiveStore((s) => s.nudges);
  const dismissedIds = useProactiveStore((s) => s.dismissedIds);

  const [openAction, setOpenAction] = useState<ActionPanel>("none");
  const [busy, setBusy] = useState(false);
  const [actionResult, setActionResult] = useState<{ ok: boolean; message: string } | null>(null);

  const [issueTitle, setIssueTitle] = useState("");
  const [issueBody, setIssueBody] = useState("");
  const [slackText, setSlackText] = useState("");
  const [eventSummary, setEventSummary] = useState("");
  const [eventStart, setEventStart] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  });
  const [eventMinutes, setEventMinutes] = useState("30");
  const [mailTo, setMailTo] = useState("");
  const [mailSubject, setMailSubject] = useState("");
  const [mailBody, setMailBody] = useState("");

  const activeCount = nudges.filter((n) => !dismissedIds.includes(n.id)).length;

  async function refresh() {
    useProactiveStore.getState().setLoading(true);
    try {
      const res = await getConnectorSignals();
      useProactiveStore.getState().setSignals(res.connectors, res.nudges);
      toast("Connectors checked.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not refresh connectors.";
      useProactiveStore.getState().setError(message);
      toast(message);
    }
  }

  async function checkCiLogs() {
    setBusy(true);
    setActionResult(null);
    try {
      const res = await getGitHubCiLogs();
      if (!res.ok) {
        setActionResult({ ok: false, message: res.error });
        toast(res.error);
      } else if (!res.found) {
        setActionResult({ ok: true, message: res.message });
      } else {
        const steps = res.failedSteps.length ? ` Failed: ${res.failedSteps.join(" | ")}.` : "";
        setActionResult({
          ok: true,
          message: `Failing run "${res.name}" on ${res.branch}.${steps}`,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not inspect CI logs.";
      setActionResult({ ok: false, message });
    } finally {
      setBusy(false);
    }
  }

  async function submitGitHubIssue() {
    setBusy(true);
    setActionResult(null);
    try {
      const res = await createGitHubIssue({ data: { title: issueTitle, body: issueBody } });
      if (res.ok) {
        setActionResult({ ok: true, message: `Created GitHub issue #${res.number ?? ""}.` });
        setIssueTitle("");
        setIssueBody("");
        setOpenAction("none");
        toast("GitHub issue created.");
      } else {
        setActionResult({ ok: false, message: res.error });
        toast(res.error);
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitSlackMessage() {
    setBusy(true);
    setActionResult(null);
    try {
      const res = await postSlackMessage({ data: { text: slackText } });
      if (res.ok) {
        setActionResult({ ok: true, message: "Posted message to Slack." });
        setSlackText("");
        setOpenAction("none");
        toast("Slack message posted.");
      } else {
        setActionResult({ ok: false, message: res.error });
        toast(res.error);
      }
    } finally {
      setBusy(false);
    }
  }

  async function submitCalendarEvent() {
    setBusy(true);
    setActionResult(null);
    try {
      const startIso = new Date(eventStart).toISOString();
      const res = await createCalendarEvent({
        data: {
          summary: eventSummary,
          startIso,
          durationMinutes: Number(eventMinutes) || 30,
        },
      });
      if (res.ok) {
        setActionResult({ ok: true, message: "Calendar event created." });
        setEventSummary("");
        setOpenAction("none");
        toast("Event added to Google Calendar.");
      } else {
        setActionResult({ ok: false, message: res.error });
        toast(res.error);
      }
    } catch (err) {
      setActionResult({ ok: false, message: err instanceof Error ? err.message : "Invalid date." });
    } finally {
      setBusy(false);
    }
  }

  async function submitGmail() {
    setBusy(true);
    setActionResult(null);
    try {
      const res = await sendGmailMessage({
        data: { to: mailTo, subject: mailSubject, body: mailBody },
      });
      if (res.ok) {
        setActionResult({ ok: true, message: `Email sent to ${mailTo}.` });
        setMailTo("");
        setMailSubject("");
        setMailBody("");
        setOpenAction("none");
        toast("Email sent.");
      } else {
        setActionResult({ ok: false, message: res.error });
        toast(res.error);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Proactive connectors</h2>
          <p className="mt-1 text-sm text-muted">
            Live signals that pulse the floating orb before meetings, CI failures, or unread
            pile-ups — plus confirmed two-way actions when configured on the server.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={() => void refresh()}
        >
          <RefreshCw className={`mr-1.5 size-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {(onConnectGoogle || onDisconnectGoogle) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface-2/60 px-3 py-2.5">
          <div className="min-w-0">
            <div className="text-sm font-medium">Google Calendar</div>
            <p className="mt-0.5 text-xs text-subtle">
              {googleConnected === null && "Checking connection…"}
              {googleConnected === false &&
                "Connect to see upcoming events and create events when write access is granted."}
              {googleConnected === true &&
                "Connected. Chief can read upcoming events and create events when write access is granted."}
            </p>
          </div>
          {googleConnected ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={googleBusy}
              onClick={() => onDisconnectGoogle?.()}
            >
              Disconnect
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={googleConnected === null || !onConnectGoogle}
              onClick={() => onConnectGoogle?.()}
            >
              Connect
            </Button>
          )}
        </div>
      )}

      {connectors.length === 0 ? (
        <p className="text-xs text-subtle">
          {loading ? "Checking configured connectors…" : "Tap Refresh to check connector status."}
        </p>
      ) : (
        <ul className="space-y-2">
          {connectors.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-md)] border border-border px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium">{c.label}</div>
                <p className="mt-0.5 text-xs text-subtle">{c.summary}</p>
                {c.envVar && c.status === "unconfigured" && (
                  <p className="mt-1 font-mono text-[0.68rem] text-muted">
                    Server env: {c.envVar}
                  </p>
                )}
              </div>
              <span
                className={`shrink-0 text-xs font-medium ${
                  c.status === "connected"
                    ? "text-ok"
                    : c.status === "error"
                      ? "text-danger"
                      : "text-subtle"
                }`}
              >
                {STATUS_LABEL[c.status] ?? c.status}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 border-t border-border pt-3">
        <div>
          <div className="text-sm font-medium">Two-way quick actions</div>
          <p className="mt-0.5 text-xs text-subtle">
            Every write sends directly through your real server credentials only when you confirm
            below. Unconfigured integrations report what is missing instead of simulating a send.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void checkCiLogs()}>
            <TerminalSquare className="mr-1.5 size-3.5" />
            Check failing CI
          </Button>
          <Button
            type="button"
            size="sm"
            variant={openAction === "github-issue" ? "default" : "outline"}
            onClick={() => setOpenAction(openAction === "github-issue" ? "none" : "github-issue")}
          >
            <GitPullRequest className="mr-1.5 size-3.5" />
            GitHub issue
          </Button>
          <Button
            type="button"
            size="sm"
            variant={openAction === "slack" ? "default" : "outline"}
            onClick={() => setOpenAction(openAction === "slack" ? "none" : "slack")}
          >
            <MessageSquarePlus className="mr-1.5 size-3.5" />
            Post Slack
          </Button>
          <Button
            type="button"
            size="sm"
            variant={openAction === "calendar" ? "default" : "outline"}
            onClick={() => setOpenAction(openAction === "calendar" ? "none" : "calendar")}
          >
            <CalendarPlus className="mr-1.5 size-3.5" />
            Calendar event
          </Button>
          <Button
            type="button"
            size="sm"
            variant={openAction === "gmail" ? "default" : "outline"}
            onClick={() => setOpenAction(openAction === "gmail" ? "none" : "gmail")}
          >
            <Mail className="mr-1.5 size-3.5" />
            Send Gmail
          </Button>
        </div>

        {openAction === "github-issue" && (
          <div className="space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3">
            <Input
              placeholder="Issue title"
              value={issueTitle}
              onChange={(e) => setIssueTitle(e.target.value)}
            />
            <Textarea
              rows={2}
              placeholder="Context or reproduction steps"
              value={issueBody}
              onChange={(e) => setIssueBody(e.target.value)}
            />
            <Button type="button" size="sm" disabled={busy || !issueTitle.trim()} onClick={() => void submitGitHubIssue()}>
              Confirm &amp; create issue
            </Button>
          </div>
        )}

        {openAction === "slack" && (
          <div className="space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3">
            <Textarea
              rows={2}
              placeholder="Message for SLACK_CHANNEL_ID"
              value={slackText}
              onChange={(e) => setSlackText(e.target.value)}
            />
            <Button type="button" size="sm" disabled={busy || !slackText.trim()} onClick={() => void submitSlackMessage()}>
              Confirm &amp; post to Slack
            </Button>
          </div>
        )}

        {openAction === "calendar" && (
          <div className="space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3">
            <Input
              placeholder="Event title"
              value={eventSummary}
              onChange={(e) => setEventSummary(e.target.value)}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                type="datetime-local"
                value={eventStart}
                onChange={(e) => setEventStart(e.target.value)}
              />
              <Input
                type="number"
                min={5}
                max={480}
                value={eventMinutes}
                onChange={(e) => setEventMinutes(e.target.value)}
                placeholder="Minutes"
              />
            </div>
            <Button
              type="button"
              size="sm"
              disabled={busy || !eventSummary.trim()}
              onClick={() => void submitCalendarEvent()}
            >
              Confirm &amp; create event
            </Button>
          </div>
        )}

        {openAction === "gmail" && (
          <div className="space-y-2 rounded-[var(--radius-md)] bg-surface-2 p-3">
            <Input
              type="email"
              placeholder="Recipient email"
              value={mailTo}
              onChange={(e) => setMailTo(e.target.value)}
            />
            <Input
              placeholder="Subject"
              value={mailSubject}
              onChange={(e) => setMailSubject(e.target.value)}
            />
            <Textarea
              rows={2}
              placeholder="Plain-text message body"
              value={mailBody}
              onChange={(e) => setMailBody(e.target.value)}
            />
            <Button
              type="button"
              size="sm"
              disabled={busy || !mailTo.trim() || !mailSubject.trim() || !mailBody.trim()}
              onClick={() => void submitGmail()}
            >
              Confirm &amp; send email
            </Button>
          </div>
        )}

        {actionResult && (
          <p className={`text-xs ${actionResult.ok ? "text-ok" : "text-warn"}`} role="status">
            {actionResult.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-subtle">
        <span>
          {activeCount > 0
            ? `${activeCount} active check-in${activeCount === 1 ? "" : "s"}`
            : "No active check-ins"}
        </span>
        {lastCheckedAt && (
          <span>Last checked {new Date(lastCheckedAt).toLocaleTimeString()}</span>
        )}
      </div>
    </section>
  );
}
