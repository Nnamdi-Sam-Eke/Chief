import { useState, type FormEvent } from "react";
import { Check, LoaderCircle, Pause, Play, ShieldCheck, X, Zap } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createMissionPlan, runMissionStep } from "@/lib/ai/missions";
import { launchParallelMission } from "@/lib/companion/mission-runner";
import {
  MAX_ACTIVE_MISSIONS,
  MAX_MISSION_REQUESTS_PER_HOUR,
  MAX_SAVED_MISSIONS,
} from "@/lib/companion/mission-validation";
import { useCompanion } from "@/lib/companion/store";
import type { Mission, MissionStatus, MissionStep } from "@/lib/companion/types";
import { uid } from "@/lib/utils";

function isActive(status: MissionStatus): boolean {
  return status === "ready" || status === "running" || status === "paused";
}

function statusTone(status: MissionStatus): "ok" | "warn" | "danger" | "default" {
  if (status === "completed") return "ok";
  if (status === "cancelled") return "danger";
  if (status === "paused") return "warn";
  return "default";
}

function statusLabel(status: MissionStatus): string {
  return status === "ready"
    ? "Ready"
    : status === "running"
      ? "Running"
      : status === "paused"
        ? "Paused"
        : status === "completed"
          ? "Completed"
          : "Cancelled";
}

export function MissionDesk() {
  const world = useCompanion();
  const [objective, setObjective] = useState("");
  const [context, setContext] = useState("");
  const [planning, setPlanning] = useState(false);
  const [runningMissionId, setRunningMissionId] = useState<string | null>(null);

  const activeCount = world.missions.filter((mission) => isActive(mission.status)).length;
  const busy = planning || runningMissionId !== null;

  async function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedObjective = objective.trim();
    if (!trimmedObjective || busy || activeCount >= MAX_ACTIVE_MISSIONS) return;

    setPlanning(true);
    try {
      const response = await createMissionPlan({
        data: {
          objective: trimmedObjective,
          context: context.trim(),
          preferredProvider: world.modelRouting.provider,
          allowLocalFallback: world.modelRouting.allowLocalFallback,
        },
      });
      if (!response.ok) {
        toast.error(response.error);
        return;
      }

      const now = new Date().toISOString();
      const mission: Mission = {
        id: uid("mission"),
        title: response.plan.title,
        objective: trimmedObjective,
        context: context.trim(),
        summary: response.plan.summary,
        status: "ready",
        steps: response.plan.steps.map((step) => ({
          ...step,
          id: uid("step"),
          status: "pending",
        })),
        createdAt: now,
        updatedAt: now,
      };
      world.upsertMission(mission);
      setObjective("");
      setContext("");
      toast.success("Mission plan is ready. Review each step before running it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create the mission plan.");
    } finally {
      setPlanning(false);
    }
  }

  async function runNextStep(mission: Mission, stepIndex: number) {
    const nextIndex = mission.steps.findIndex(
      (step) => step.status === "pending" || step.status === "failed",
    );
    if (
      busy ||
      mission.status !== "ready" ||
      stepIndex !== nextIndex ||
      nextIndex < 0
    ) {
      return;
    }

    const step = mission.steps[stepIndex];
    setRunningMissionId(mission.id);
    try {
      const response = await runMissionStep({
        data: {
          objective: mission.objective,
          context: mission.context,
          stepNumber: stepIndex + 1,
          step: {
            role: step.role,
            title: step.title,
            instruction: step.instruction,
          },
          previousResults: mission.steps
            .slice(0, stepIndex)
            .filter(
              (prior): prior is MissionStep & { result: string } =>
                prior.status === "completed" && typeof prior.result === "string",
            )
            .map((prior) => ({
              role: prior.role,
              title: prior.title,
              result: prior.result,
            })),
          preferredProvider: world.modelRouting.provider,
          allowLocalFallback: world.modelRouting.allowLocalFallback,
        },
      });
      if (!response.ok) {
        toast.error(response.error);
        return;
      }

      const steps = mission.steps.map((item, index) =>
        index === stepIndex
          ? { ...item, status: "completed" as const, result: response.result }
          : item,
      );
      const completed = steps.every((item) => item.status === "completed");
      world.upsertMission({
        ...mission,
        steps,
        status: completed ? "completed" : "ready",
        updatedAt: new Date().toISOString(),
      });
      toast.success(completed ? "Mission completed." : "Step complete. Review it before continuing.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The specialist step failed.");
    } finally {
      setRunningMissionId(null);
    }
  }

  function runParallel(mission: Mission) {
    if (mission.status !== "ready" && mission.status !== "paused") return;
    toast("Launching independent specialists in parallel…");
    void launchParallelMission(mission.id).then((res) => {
      if (!res.ok && res.error) toast.error(res.error);
    });
  }

  function setMissionStatus(mission: Mission, status: "ready" | "paused" | "cancelled") {
    if (busy || !isActive(mission.status)) return;
    world.upsertMission({ ...mission, status, updatedAt: new Date().toISOString() });
  }

  return (
    <div className="space-y-7">
      <header className="max-w-3xl">
        <p className="text-xs tracking-[0.28em] text-muted uppercase">Phase 5 · supervised agents</p>
        <h1 className="mt-2 font-display text-4xl">Mission Desk</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Turn an objective into a short specialist workflow. You review the plan and start each
          step yourself; agents cannot browse, call tools, or change your workspace.
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
        <form
          className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]"
          onSubmit={(event) => void createPlan(event)}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            <Badge tone="ok">User-started · read-only</Badge>
          </div>
          <div>
            <h2 className="font-display text-2xl">Plan a mission</h2>
            <p className="mt-1 text-sm text-muted">
              One planning call, then at most four separately launched specialist steps.
            </p>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium">What outcome do you want?</span>
            <Textarea
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
              placeholder="Example: Compare these two product directions and recommend the smallest useful test."
              maxLength={1200}
              rows={4}
              required
              disabled={busy}
              aria-label="Mission objective"
            />
            <span className="block text-xs text-subtle">{objective.length}/1200 characters</span>
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Context to share (optional)</span>
            <Textarea
              value={context}
              onChange={(event) => setContext(event.target.value)}
              placeholder="Paste notes or source excerpts for the specialists"
              maxLength={4000}
              rows={5}
              disabled={busy}
              aria-label="Mission context"
            />
            <span className="block text-xs text-subtle">
              Your objective, this context, and earlier step results are sent to the configured AI
              provider as you run the mission. Do not include secrets.
            </span>
          </label>

          <div className="rounded-[var(--radius-md)] bg-surface-2 p-3 text-xs leading-relaxed text-muted">
            Mission plans and results are saved in your private Chief workspace. No live web
            research or external actions are performed. Requests are capped at{" "}
            {MAX_MISSION_REQUESTS_PER_HOUR} per account per hour.
          </div>

          {activeCount >= MAX_ACTIVE_MISSIONS && (
            <p className="text-xs text-warn">
              Pause or finish an active mission before starting another. Limit: {MAX_ACTIVE_MISSIONS}.
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={busy || activeCount >= MAX_ACTIVE_MISSIONS || !objective.trim()}
          >
            {planning ? <LoaderCircle className="animate-spin" /> : null}
            {planning ? "Planning…" : "Build mission plan"}
          </Button>
        </form>

        <section aria-labelledby="mission-list-heading" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.24em] text-muted uppercase">Your workspace</p>
              <h2 id="mission-list-heading" className="mt-1 font-display text-2xl">
                Missions
              </h2>
            </div>
            <span className="text-xs text-subtle">
              {world.missions.length}/{MAX_SAVED_MISSIONS} saved
            </span>
          </div>

          {world.missions.length === 0 ? (
            <div className="rounded-[var(--radius-xl)] border border-dashed border-border bg-surface/60 p-6">
              <p className="font-medium">No missions yet</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Start with a clear outcome. Chief will propose a plan for you to review before any
                specialist step runs.
              </p>
            </div>
          ) : (
            world.missions.map((mission) => {
              const nextStepIndex = mission.steps.findIndex(
                (step) => step.status === "pending" || step.status === "failed",
              );
              const missionRunning = mission.status === "running" || runningMissionId === mission.id;
              const hasIncomplete = mission.steps.some((step) => step.status !== "completed");
              return (
                <article
                  key={mission.id}
                  className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={statusTone(mission.status)}>
                          {mission.status === "running" ? (
                            <LoaderCircle className="mr-1 size-3 animate-spin" />
                          ) : null}
                          {statusLabel(mission.status)}
                        </Badge>
                        <span className="text-xs text-subtle">
                          {mission.steps.length} specialist steps
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-xl">{mission.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{mission.summary}</p>
                    </div>
                    {isActive(mission.status) && (
                      <div className="flex flex-wrap shrink-0 gap-2">
                        {mission.status !== "running" && hasIncomplete && (
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => runParallel(mission)}
                          >
                            <Zap className="size-3.5" />
                            Run in parallel
                          </Button>
                        )}
                        {mission.status === "ready" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => setMissionStatus(mission, "paused")}
                          >
                            <Pause />
                            Pause
                          </Button>
                        ) : mission.status === "paused" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => setMissionStatus(mission, "ready")}
                          >
                            <Play />
                            Resume
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Cancel ${mission.title}`}
                          disabled={busy || mission.status === "running"}
                          onClick={() => setMissionStatus(mission, "cancelled")}
                        >
                          <X />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="rounded-[var(--radius-md)] bg-surface-2 p-3">
                    <div className="text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
                      Objective
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-fg">{mission.objective}</p>
                  </div>

                  <ol className="space-y-3">
                    {mission.steps.map((step, index) => {
                      const stepRunning =
                        step.status === "running" || (missionRunning && index === nextStepIndex);
                      return (
                        <li
                          key={step.id}
                          className="rounded-[var(--radius-lg)] border border-border bg-bg/40 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 gap-3">
                              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs tabular-nums text-muted">
                                {step.status === "completed" ? (
                                  <Check className="size-4" />
                                ) : stepRunning ? (
                                  <LoaderCircle className="size-3.5 animate-spin text-sky-300" />
                                ) : (
                                  index + 1
                                )}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge>{step.role}</Badge>
                                  {step.status === "completed" && <Badge tone="ok">Done</Badge>}
                                  {step.status === "running" && (
                                    <Badge tone="default">Running</Badge>
                                  )}
                                  {step.status === "failed" && <Badge tone="danger">Failed</Badge>}
                                </div>
                                <h4 className="mt-2 text-sm font-medium">{step.title}</h4>
                                <p className="mt-1 text-xs leading-relaxed text-muted">
                                  {step.instruction}
                                </p>
                              </div>
                            </div>
                            {mission.status === "ready" &&
                              (step.status === "pending" || step.status === "failed") &&
                              index === nextStepIndex && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={busy}
                                  onClick={() => void runNextStep(mission, index)}
                                >
                                  {stepRunning ? (
                                    <LoaderCircle className="animate-spin" />
                                  ) : (
                                    <Play />
                                  )}
                                  {stepRunning
                                    ? "Running…"
                                    : step.status === "failed"
                                      ? "Retry step"
                                      : "Run this step"}
                                </Button>
                              )}
                          </div>
                          {step.result && (
                            <div
                              className={`mt-4 whitespace-pre-wrap rounded-[var(--radius-md)] p-3 text-sm leading-relaxed ${
                                step.status === "failed"
                                  ? "bg-danger/10 text-danger"
                                  : "bg-surface text-muted"
                              }`}
                            >
                              {step.result}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                  {mission.status === "running" && (
                    <p className="text-xs text-sky-300">
                      Specialists are working in parallel — you can browse other tabs while this finishes.
                    </p>
                  )}
                  {mission.status === "paused" && (
                    <p className="text-xs text-warn">
                      Paused between steps. No specialist is running in the background.
                    </p>
                  )}
                  {mission.status === "cancelled" && (
                    <p className="text-xs text-subtle">Cancelled. Completed step results are retained.</p>
                  )}
                  {mission.status === "completed" && (
                    <p className="text-xs text-ok">All planned specialist steps are complete.</p>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
