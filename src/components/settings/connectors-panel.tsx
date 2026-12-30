import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getConnectorSignals } from "@/lib/connectors/signals";
import { useProactiveStore } from "@/lib/companion/proactive-store";

const STATUS_LABEL: Record<string, string> = {
  connected: "Connected",
  unconfigured: "Not set up",
  error: "Check needed",
};

/**
 * Shows live server-side connector health (Google Calendar, GitHub, Slack,
 * Gmail) without exposing API key inputs in the browser UI.
 */
export function ConnectorsPanel() {
  const connectors = useProactiveStore((s) => s.connectors);
  const lastCheckedAt = useProactiveStore((s) => s.lastCheckedAt);
  const loading = useProactiveStore((s) => s.loading);
  const nudges = useProactiveStore((s) => s.nudges);
  const dismissedIds = useProactiveStore((s) => s.dismissedIds);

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

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Proactive connectors</h2>
          <p className="mt-1 text-sm text-muted">
            Read-only signals that pulse the floating orb and appear in the top bar before meetings,
            CI failures, or unread pile-ups.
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
