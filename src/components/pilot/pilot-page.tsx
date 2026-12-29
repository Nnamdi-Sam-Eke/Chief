import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  ExternalLink,
  LoaderCircle,
  Play,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createMissionPlan } from "@/lib/ai/missions";
import { launchParallelMission } from "@/lib/companion/mission-runner";
import { useCompanion } from "@/lib/companion/store";
import {
  PILOT_ACTION_KINDS,
  type Mission,
  type PilotAction,
  type PilotActionKind,
  type PilotRiskLevel,
} from "@/lib/companion/types";
import {
  PILOT_KIND_META,
  createPilotAction,
  executePilotAction,
  riskRequiresConfirmation,
  validateSafeHttpUrl,
} from "@/lib/pilot/engine";
import { uid } from "@/lib/utils";

const RISK_LEVELS: PilotRiskLevel[] = ["low", "medium", "high"];

function riskTone(risk: PilotRiskLevel): "ok" | "warn" | "danger" {
  if (risk === "high") return "danger";
  if (risk === "medium") return "warn";
  return "ok";
}

function statusTone(status: PilotAction["status"]): "ok" | "warn" | "danger" | "default" {
  if (status === "executed") return "ok";
  if (status === "failed") return "danger";
  if (status === "pending") return "warn";
  return "default";
}

export function PilotPage() {
  const world = useCompanion();
  const navigate = useNavigate();

  const [kind, setKind] = useState<PilotActionKind>("world.create_task");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [paramPrimary, setParamPrimary] = useState("");
  const [paramSecondary, setParamSecondary] = useState("");
  const [paramBody, setParamBody] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const actions = world.pilotActions ?? [];
  const pending = actions.filter((a) => a.status === "pending");
  const history = actions.filter((a) => a.status !== "pending");
  const activeMeta = PILOT_KIND_META[kind];

  function buildParams(): Record<string, string> {
    switch (kind) {
      case "world.create_task":
        return {
          title: title.trim(),
          ...(paramPrimary ? { projectId: paramPrimary } : {}),
        };
      case "world.update_project_status":
        return {
          ...(paramPrimary ? { projectId: paramPrimary } : {}),
          ...(paramSecondary ? { nextAction: paramSecondary.trim() } : {}),
        };
      case "world.capture_note":
        return { content: (paramBody || summary || title).trim() };
      case "world.schedule_decision_review":
        return {
          ...(paramPrimary ? { decisionId: paramPrimary } : {}),
          ...(paramSecondary ? { reviewAt: paramSecondary.trim() } : {}),
        };
      case "draft.prepare_email":
        return {
          to: paramPrimary.trim(),
          subject: (paramSecondary || title).trim(),
          body: (paramBody || summary).trim(),
        };
      case "mission.launch":
        return { objective: (paramBody || title || summary).trim() };
      case "browser.open_url":
        return { url: paramPrimary.trim() };
      case "system.copy_snippet":
        return { snippet: (paramBody || summary || title).trim() };
      case "desktop.launch_app":
        return {
          target: paramPrimary.trim() || title.trim(),
          ...(paramSecondary.trim() ? { url: paramSecondary.trim() } : {}),
        };
      default:
        return {};
    }
  }

  async function runAction(action: PilotAction) {
    setBusyId(action.id);
    try {
      const store = useCompanion.getState();
      if (action.kind === "mission.launch") {
        const objective = (action.params.objective || action.title || action.summary).trim();
        if (!objective) {
          store.resolvePilotAction(action.id, "failed", "Missing mission objective.");
          toast.error("Mission launch needs an objective.");
          return;
        }
        const planRes = await createMissionPlan({
          data: {
            objective,
            context: action.summary || "",
            preferredProvider: store.modelRouting.provider,
            allowLocalFallback: store.modelRouting.allowLocalFallback,
          },
        });
        if (!planRes.ok) {
          store.resolvePilotAction(action.id, "failed", planRes.error);
          toast.error(planRes.error);
          return;
        }
        const now = new Date().toISOString();
        const mission: Mission = {
          id: uid("mission"),
          title: planRes.plan.title,
          objective,
          context: action.summary || "",
          summary: planRes.plan.summary,
          status: "ready",
          steps: planRes.plan.steps.map((step) => ({
            ...step,
            id: uid("step"),
            status: "pending",
          })),
          createdAt: now,
          updatedAt: now,
        };
        store.upsertMission(mission);
        store.resolvePilotAction(
          action.id,
          "executed",
          `Launched parallel mission "${mission.title}".`,
        );
        toast.success(`Mission "${mission.title}" launched in parallel.`);
        void launchParallelMission(mission.id);
        void navigate({ to: "/missions" });
        return;
      }

      const result = await executePilotAction(action, store);
      store.resolvePilotAction(action.id, result.ok ? "executed" : "failed", result.message);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Pilot action failed.";
      useCompanion.getState().resolvePilotAction(action.id, "failed", message);
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  }

  function handleQueue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (kind === "browser.open_url" && !validateSafeHttpUrl(paramPrimary)) {
      toast.error("Only http:// or https:// links are allowed in Pilot Mode.");
      return;
    }

    const action = createPilotAction({
      kind,
      title: trimmedTitle,
      summary: summary.trim() || activeMeta.description,
      params: buildParams(),
      source: "pilot",
    });

    const store = useCompanion.getState();
    store.proposePilotAction(action);

    const needsConfirm =
      !store.pilotSettings.enabled ||
      riskRequiresConfirmation(action.risk, store.pilotSettings.confirmThreshold);

    setTitle("");
    setSummary("");
    setParamPrimary("");
    setParamSecondary("");
    setParamBody("");

    if (!needsConfirm) {
      void runAction(action);
    } else {
      toast.success("Action queued for approval.");
    }
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.28em] text-muted uppercase">Permissioned action engine</p>
          <h1 className="mt-2 font-display text-4xl">Pilot Mode</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Typed, audited actions across your workspace, drafts, missions, and safe external links.
            Every action carries a risk tier and respects your confirmation boundary.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-[var(--radius-xl)] bg-surface px-4 py-3 shadow-[var(--shadow-border)]">
          <Terminal className="size-4 text-sky-300" />
          <div>
            <div className="text-xs font-medium text-fg">
              {world.pilotSettings.enabled ? "Pilot enabled" : "Manual queue only"}
            </div>
            <div className="text-[0.68rem] text-subtle">
              Confirm {world.pilotSettings.confirmThreshold}+ risk
            </div>
          </div>
          <Switch
            checked={world.pilotSettings.enabled}
            onCheckedChange={(enabled) => world.setPilotSettings({ enabled })}
            aria-label="Enable Pilot Mode"
          />
        </div>
      </header>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" />
          <div>
            <div className="text-sm font-medium">Confirmation threshold</div>
            <p className="mt-0.5 text-xs text-subtle">
              Actions at or above this risk level pause in the Approval Queue until you confirm.
              Direct OS shell commands and unsafe URL schemes are always blocked.
            </p>
          </div>
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Confirmation threshold">
          {RISK_LEVELS.map((level) => (
            <Button
              key={level}
              size="sm"
              variant={world.pilotSettings.confirmThreshold === level ? "default" : "outline"}
              onClick={() => world.setPilotSettings({ confirmThreshold: level })}
            >
              {level}
            </Button>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(18rem,0.85fr)_minmax(0,1.15fr)]">
        <form
          onSubmit={handleQueue}
          className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]"
        >
          <div>
            <h2 className="font-display text-2xl">Queue an action</h2>
            <p className="mt-1 text-xs text-muted">{activeMeta.description}</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="pilot-kind" className="text-xs tracking-[0.14em] text-subtle uppercase">
              Action type
            </label>
            <select
              id="pilot-kind"
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as PilotActionKind);
                setParamPrimary("");
                setParamSecondary("");
                setParamBody("");
              }}
              className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {PILOT_ACTION_KINDS.map((actionKind) => (
                <option key={actionKind} value={actionKind}>
                  {PILOT_KIND_META[actionKind].label} ({PILOT_KIND_META[actionKind].defaultRisk} risk)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="pilot-title" className="text-xs tracking-[0.14em] text-subtle uppercase">
              Title
            </label>
            <Input
              id="pilot-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === "browser.open_url"
                  ? "Open project repository"
                  : kind === "mission.launch"
                    ? "Evaluate Q2 launch trade-offs"
                    : "Short action label"
              }
              maxLength={140}
              required
            />
          </div>

          {(kind === "world.create_task" || kind === "world.update_project_status") && (
            <div className="space-y-2">
              <label
                htmlFor="pilot-project"
                className="text-xs tracking-[0.14em] text-subtle uppercase"
              >
                Project
              </label>
              <select
                id="pilot-project"
                value={paramPrimary}
                onChange={(e) => setParamPrimary(e.target.value)}
                className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg"
              >
                <option value="">First active project</option>
                {world.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {kind === "world.update_project_status" && (
                <Input
                  value={paramSecondary}
                  onChange={(e) => setParamSecondary(e.target.value)}
                  placeholder="Updated next action"
                />
              )}
            </div>
          )}

          {kind === "world.schedule_decision_review" && (
            <div className="space-y-2">
              <select
                value={paramPrimary}
                onChange={(e) => setParamPrimary(e.target.value)}
                className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface-2 px-3 text-sm text-fg"
                aria-label="Decision"
              >
                <option value="">Most recent decision</option>
                {world.decisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.statement}
                  </option>
                ))}
              </select>
              <Input
                type="date"
                value={paramSecondary}
                onChange={(e) => setParamSecondary(e.target.value)}
                aria-label="Review date"
              />
            </div>
          )}

          {kind === "browser.open_url" && (
            <div className="space-y-2">
              <label htmlFor="pilot-url" className="text-xs tracking-[0.14em] text-subtle uppercase">
                Verified URL (http / https)
              </label>
              <Input
                id="pilot-url"
                type="url"
                value={paramPrimary}
                onChange={(e) => setParamPrimary(e.target.value)}
                placeholder="https://example.com"
                required
              />
            </div>
          )}

          {kind === "draft.prepare_email" && (
            <div className="space-y-2">
              <Input
                type="email"
                value={paramPrimary}
                onChange={(e) => setParamPrimary(e.target.value)}
                placeholder="Recipient email"
              />
              <Input
                value={paramSecondary}
                onChange={(e) => setParamSecondary(e.target.value)}
                placeholder="Subject line"
              />
              <Textarea
                value={paramBody}
                onChange={(e) => setParamBody(e.target.value)}
                placeholder="Email body draft"
                rows={4}
              />
            </div>
          )}

          {kind === "desktop.launch_app" && (
            <div className="space-y-2">
              <Input
                value={paramPrimary}
                onChange={(e) => setParamPrimary(e.target.value)}
                placeholder="App name or launcher note"
                required
              />
              <Input
                type="url"
                value={paramSecondary}
                onChange={(e) => setParamSecondary(e.target.value)}
                placeholder="Optional https:// deep link for desktop shell"
              />
            </div>
          )}

          {(kind === "world.capture_note" ||
            kind === "system.copy_snippet" ||
            kind === "mission.launch") && (
            <div className="space-y-2">
              <Textarea
                value={paramBody}
                onChange={(e) => setParamBody(e.target.value)}
                placeholder={
                  kind === "mission.launch"
                    ? "Detailed objective for the specialist team"
                    : kind === "system.copy_snippet"
                      ? "Snippet or command to copy"
                      : "Note content to store in Memory"
                }
                rows={4}
              />
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="pilot-summary"
              className="text-xs tracking-[0.14em] text-subtle uppercase"
            >
              Reason / context (optional)
            </label>
            <Input
              id="pilot-summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Why Chief should take this step"
              maxLength={400}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <Badge tone={riskTone(activeMeta.defaultRisk)}>
              {activeMeta.defaultRisk} risk
            </Badge>
            <Button type="submit">
              <Play className="size-4" />
              {!world.pilotSettings.enabled ||
              riskRequiresConfirmation(activeMeta.defaultRisk, world.pilotSettings.confirmThreshold)
                ? "Queue for approval"
                : "Execute now"}
            </Button>
          </div>
        </form>

        <div className="space-y-5">
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl">Approval Queue</h2>
              <Badge tone={pending.length > 0 ? "warn" : "default"}>
                {pending.length} pending
              </Badge>
            </div>
            {pending.length === 0 ? (
              <div className="rounded-[var(--radius-xl)] border border-dashed border-border bg-surface/60 p-6 text-sm text-muted">
                No actions waiting. Actions proposed by Chief in Talk or queued here will pause for
                your sign-off.
              </div>
            ) : (
              pending.map((action) => {
                const running = busyId === action.id;
                const paramEntries = Object.entries(action.params ?? {}).filter(([, v]) => Boolean(v));
                return (
                  <article
                    key={action.id}
                    className="space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={riskTone(action.risk)}>
                            <ShieldAlert className="mr-1 size-3" />
                            {action.risk} risk
                          </Badge>
                          <Badge>{PILOT_KIND_META[action.kind].label}</Badge>
                          {action.source && (
                            <span className="text-[0.65rem] tracking-[0.14em] text-subtle uppercase">
                              {action.source}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-sm font-medium text-fg">{action.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{action.summary}</p>
                      </div>
                      <span className="text-[0.65rem] text-subtle">
                        {new Date(action.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {paramEntries.length > 0 && (
                      <div className="space-y-1 rounded-[var(--radius-md)] bg-surface-2 p-3 font-mono text-[0.7rem] text-muted">
                        {paramEntries.map(([key, value]) => (
                          <div key={key} className="flex gap-2 break-all">
                            <span className="shrink-0 text-subtle">{key}:</span>
                            <span className="text-fg">{value}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        disabled={running}
                        onClick={() => void runAction(action)}
                      >
                        {running ? (
                          <LoaderCircle className="size-4 animate-spin" />
                        ) : action.kind === "browser.open_url" ? (
                          <ExternalLink className="size-4" />
                        ) : (
                          <Check className="size-4" />
                        )}
                        {running ? "Executing…" : "Approve & Execute"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={running}
                        onClick={() => {
                          world.resolvePilotAction(action.id, "rejected", "Rejected by user.");
                          toast("Pilot action rejected.");
                        }}
                      >
                        <X className="size-4" />
                        Reject
                      </Button>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl">Action Log</h2>
              {history.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    world.clearPilotHistory();
                    toast("Cleared Pilot history.");
                  }}
                >
                  <Trash2 className="size-3.5" />
                  Clear log
                </Button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-muted">No completed Pilot actions yet.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((action) => (
                  <li
                    key={action.id}
                    className="rounded-[var(--radius-lg)] bg-surface p-3.5 shadow-[var(--shadow-border)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={statusTone(action.status)}>{action.status}</Badge>
                        <span className="text-sm font-medium text-fg">{action.title}</span>
                      </div>
                      <span className="text-[0.65rem] text-subtle">
                        {new Date(action.resolvedAt ?? action.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {action.result && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">{action.result}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
