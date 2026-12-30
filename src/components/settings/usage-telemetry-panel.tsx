import { useEffect } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTelemetry } from "@/lib/ai/telemetry-store";

export function UsageTelemetryPanel() {
  const entries = useTelemetry((s) => s.entries);
  const hydrate = useTelemetry((s) => s.hydrate);
  const clear = useTelemetry((s) => s.clear);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const totalTurns = entries.length;
  const fastHits = entries.filter((e) => e.fastLane).length;
  const errors = entries.filter((e) => !e.ok).length;
  const avgMs =
    totalTurns > 0
      ? Math.round(entries.reduce((s, e) => s + e.latencyMs, 0) / totalTurns)
      : 0;
  const estTokens = entries.reduce((s, e) => s + e.estTokens, 0);

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl">Speed &amp; usage</h2>
          <p className="mt-1 text-sm text-muted">
            Device-local summary of which route handled each turn, response speed, and fast-lane
            hits. Nothing here leaves your device.
          </p>
        </div>
        {entries.length > 0 && (
          <Button type="button" size="sm" variant="outline" onClick={clear}>
            <Trash2 className="mr-1.5 size-3.5" />
            Clear
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="text-[0.68rem] text-subtle uppercase">Turns</div>
          <div className="mt-1 font-display text-2xl">{totalTurns}</div>
        </div>
        <div className="rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="text-[0.68rem] text-subtle uppercase">Avg speed</div>
          <div className="mt-1 font-display text-2xl">{avgMs ? `${avgMs}ms` : "—"}</div>
        </div>
        <div className="rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="text-[0.68rem] text-subtle uppercase">Fast lane</div>
          <div className="mt-1 font-display text-2xl">
            {totalTurns ? `${Math.round((fastHits / totalTurns) * 100)}%` : "0%"}
          </div>
        </div>
        <div className="rounded-[var(--radius-md)] bg-surface-2 p-3">
          <div className="text-[0.68rem] text-subtle uppercase">Est. tokens</div>
          <div className="mt-1 font-display text-2xl">{estTokens.toLocaleString()}</div>
        </div>
      </div>

      {entries.length > 0 ? (
        <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1 text-xs">
          {entries
            .slice(-10)
            .reverse()
            .map((e) => (
              <li
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border px-3 py-1.5 font-mono"
              >
                <span className={e.fastLane ? "text-ok" : "text-fg"}>{e.provider}</span>
                <span className="text-muted">{e.latencyMs}ms · ~{e.estTokens} tok</span>
                <span className={e.ok ? "text-subtle" : "text-danger"}>
                  {e.ok ? new Date(e.at).toLocaleTimeString() : "error"}
                </span>
              </li>
            ))}
        </ul>
      ) : (
        <p className="text-xs text-subtle">
          No turns recorded yet. Ask Chief something or try an instant command like “start a 25 minute timer”.
        </p>
      )}
      {errors > 0 && (
        <p className="text-xs text-warn">
          {errors} failed turn{errors === 1 ? "" : "s"} recorded in recent history.
        </p>
      )}
    </section>
  );
}
