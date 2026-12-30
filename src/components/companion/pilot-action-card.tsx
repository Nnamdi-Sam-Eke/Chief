import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, LoaderCircle, Play, ShieldAlert, Terminal, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompanion } from "@/lib/companion/store";
import type { PilotAction, PilotRiskLevel } from "@/lib/companion/types";
import { PILOT_KIND_META } from "@/lib/pilot/engine";
import { runPilotAction } from "@/lib/pilot/run-action";

function riskTone(risk: PilotRiskLevel): "ok" | "warn" | "danger" {
  if (risk === "high") return "danger";
  if (risk === "medium") return "warn";
  return "ok";
}

function summarizeParams(action: PilotAction): string | null {
  const entries = Object.entries(action.params ?? {})
    .filter(([, value]) => Boolean(value?.trim()))
    .slice(0, 3);
  if (entries.length === 0) return null;
  return entries.map(([key, value]) => `${key}: ${value.slice(0, 80)}`).join(" · ");
}

export function InlinePilotActionCard({ action }: { action: PilotAction }) {
  const [busy, setBusy] = useState(false);
  const meta = PILOT_KIND_META[action.kind];
  const paramSummary = summarizeParams(action);

  async function approve() {
    if (busy || action.status !== "pending") return;
    setBusy(true);
    try {
      const result = await runPilotAction(action);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not run action.";
      useCompanion.getState().resolvePilotAction(action.id, "failed", message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  function dismiss() {
    useCompanion.getState().resolvePilotAction(action.id, "rejected", "Dismissed in Talk.");
    toast("Action dismissed.");
  }

  return (
    <div className="mt-2 rounded-[var(--radius-lg)] border border-border bg-surface-2 p-3 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[0.65rem] tracking-[0.14em] text-subtle uppercase">
          <Terminal className="size-3 text-sky-300" />
          <span>{meta?.label ?? action.kind}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge tone={riskTone(action.risk)}>{action.risk} risk</Badge>
          {action.status !== "pending" && (
            <Badge
              tone={
                action.status === "executed"
                  ? "ok"
                  : action.status === "failed"
                    ? "danger"
                    : "default"
              }
            >
              {action.status}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-1.5 text-sm font-medium text-fg">{action.title}</div>
      <p className="mt-1 text-xs leading-relaxed text-muted">{action.summary}</p>
      {paramSummary && (
        <p className="mt-1.5 truncate font-mono text-[0.65rem] text-subtle">{paramSummary}</p>
      )}

      {action.status === "pending" ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm" disabled={busy} onClick={() => void approve()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Play />}
            {action.kind === "mission.launch" ? "Approve & launch" : "Approve & run"}
          </Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={dismiss}>
            <X />
            Dismiss
          </Button>
          <Link
            to="/pilot"
            className="ml-auto inline-flex items-center gap-1 text-[0.7rem] text-subtle hover:text-fg"
          >
            <ShieldAlert className="size-3" />
            Pilot
          </Link>
        </div>
      ) : (
        action.result && (
          <div className="mt-2 flex items-start gap-1.5 text-xs text-muted">
            {action.status === "executed" && <Check className="mt-0.5 size-3.5 shrink-0 text-ok" />}
            <span>{action.result}</span>
          </div>
        )
      )}
    </div>
  );
}
