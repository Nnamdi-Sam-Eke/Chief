import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import {
  ArrowRight,
  Bot,
  Check,
  Circle,
  Cpu,
  Fingerprint,
  Scale,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
  Waves,
  X,
} from "lucide-react";
import { PresenceOrb, PresenceStatus } from "@/components/presence/orb";
import { FocusSessionCard } from "@/components/ambient/focus-session-card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LOOP, lifecycleTone, severityTone } from "@/components/status";
import { getModelRouterStatus } from "@/lib/ai/model-router";
import type { ProviderStatusInfo } from "@/lib/ai/model-router.server";
import { detectAmbientContext } from "@/lib/companion/ambient-context";
import { summarizeAmbientState } from "@/lib/companion/ambient-summary";
import { buildDailyBrief } from "@/lib/companion/daily-brief";
import { suggestedPrompts } from "@/lib/companion/insights";
import { useActiveWindowSignal } from "@/lib/companion/window-awareness";
import { getCalendarBriefing } from "@/lib/integrations/google-oauth";
import { useCompanion } from "@/lib/companion/store";
import type { CalendarEvent } from "@/lib/integrations/google-calendar.server";
import type { DailyBrief, DailyBriefLine } from "@/lib/companion/types";
import { cn } from "@/lib/utils";

/** Staggered entrance delay for a Command-page section — see .pop-in in styles.css. */
function popStyle(stepMs: number): CSSProperties {
  return { "--pop-delay": `${stepMs}ms` } as CSSProperties;
}

/** Animates a number counting up to `value` on mount/change — skips straight to the final value for prefers-reduced-motion. */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    let raf: number;
    const start = performance.now();
    const duration = 700;
    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * t));
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <>
      {display}
      {suffix}
    </>
  );
}

function hourGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function safeDate(iso?: string) {
  if (!iso) return null;
  try {
    return parseISO(iso);
  } catch {
    return null;
  }
}

function formatEventTime(value: string) {
  const date = safeDate(value);
  if (!date) return value || "Time not set";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return format(date, "EEE, d MMM");
  return format(date, "EEE, d MMM · h:mm a");
}

export function CommandPage() {
  const world = useCompanion();
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [providers, setProviders] = useState<ProviderStatusInfo[]>([]);
  // Insights mid-exit animation (see .insight-exit in styles.css): the
  // actual store mutation is deferred until the animation finishes, so the
  // item stays rendered (and visible sliding away) instead of vanishing the
  // instant you click.
  const [exitingInsightIds, setExitingInsightIds] = useState<Set<string>>(new Set());
  const exitInsight = useCallback((id: string, commit: () => void) => {
    setExitingInsightIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      commit();
      setExitingInsightIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 260);
  }, []);
  const name = world.profile.name.split(" ")[0] || "there";
  const insights = Array.isArray(world.insights) ? world.insights.filter((i) => !i.dismissed) : [];
  const pending = Array.isArray(world.commitments)
    ? world.commitments.filter((c) => c.status === "pending")
    : [];
  const activeProjects = Array.isArray(world.projects)
    ? world.projects.filter((p) => !["abandoned", "paused", "idea"].includes(p.status))
    : [];
  const activeTasks = activeProjects
    .flatMap((project) =>
      project.tasks.filter((task) => task.status !== "done").map((task) => ({ project, task })),
    )
    .sort((a, b) => {
      if (!a.task.due) return b.task.due ? 1 : 0;
      if (!b.task.due) return -1;
      return a.task.due.localeCompare(b.task.due);
    })
    .slice(0, 5);
  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyBrief =
    world.dailyBrief?.date === todayKey ? world.dailyBrief : buildDailyBrief(world);
  const prompts = suggestedPrompts(world);
  const goals = Array.isArray(world.goals) ? world.goals : [];
  const topGoal = [...goals]
    .filter((g) => g.status === "active")
    .sort((a, b) => a.priority - b.priority)[0];
  const ambientSummary = summarizeAmbientState({
    currentFocus: world.profile.currentFocus,
    presence: world.presence,
    projects: activeProjects,
    insights,
  });
  const activeWindow = useActiveWindowSignal(world.activeWindowAwarenessEnabled);
  const liveContext = detectAmbientContext({
    currentFocus: world.profile.currentFocus,
    presence: world.presence,
    blockerCount: activeProjects.reduce(
      (total, project) => total + (project.blockers?.length ?? 0),
      0,
    ),
    insightCount: insights.length,
    activeProjectCount: activeProjects.length,
    activeWindow,
  });

  const take =
    insights[0]?.body ??
    (Array.isArray(world.projects) && world.projects.length
      ? "The world model is live. Start with the highest-leverage next action, not the most pleasant one."
      : "The board is empty. Tell me what you’re building.");

  const refreshCalendar = useCallback(async () => {
    setCalendarLoading(true);
    setCalendarError(null);
    try {
      const briefing = await getCalendarBriefing();
      setCalendarConnected(briefing.connected);
      setCalendarEvents(briefing.events);
      setCalendarError(briefing.error ?? null);
    } catch {
      setCalendarError("Chief couldn't load your calendar. Try again in a moment.");
    } finally {
      setCalendarLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCalendar();
  }, [refreshCalendar]);

  useEffect(() => {
    let active = true;
    void getModelRouterStatus()
      .then((res) => {
        if (active) setProviders(res.providers);
      })
      .catch(() => {
        if (active) setProviders([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const configuredProviders = providers.filter((p) => p.configured).length;
  const runningMissionsCount = world.missions.filter((m) => m.status === "running").length;
  const pendingPilotCount = (world.pilotActions ?? []).filter((a) => a.status === "pending").length;
  const voiceLockActive = world.speakerLock.enabled && world.speakerLock.vector.length === 16;

  return (
    <div className="space-y-8">
      <header
        className="pop-in flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        style={popStyle(0)}
      >
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.28em] text-muted uppercase">{hourGreeting()}</p>
          <h1 className="mt-2 font-display text-4xl leading-[1.05] text-fg sm:text-5xl">{name}.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {world.profile.currentFocus
              ? `Current focus: ${world.profile.currentFocus}`
              : "Here’s where things actually stand."}
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
          <PresenceOrb state={world.presence} showHudRings />
          <div className="max-w-sm">
            <div className="mb-2 flex items-center gap-2">
              <div className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">Chief</div>
              <PresenceStatus state={world.presence} />
            </div>
            <p className="mt-1 text-sm leading-snug text-fg">{take}</p>
          </div>
        </div>
      </header>

      <div className="pop-in" style={popStyle(100)}>
        <DailyBriefPanel brief={dailyBrief} />
      </div>

      <div className="pop-in" style={popStyle(150)}>
        <LoopRail />
      </div>

      <section className="pop-in grid gap-4 lg:grid-cols-[1.45fr_0.9fr]" style={popStyle(300)}>
        <div className="lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">
                Ambient state
              </div>
              <h2 className="mt-2 font-display text-2xl text-fg">What Chief sees</h2>
            </div>
            <Badge
              tone={insights.some((i) => i.severity === "urgent") ? "danger" : "ok"}
              className={insights.some((i) => i.severity === "urgent") ? "badge-pulse" : undefined}
            >
              {ambientSummary.statusLabel}
            </Badge>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{ambientSummary.statusText}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {ambientSummary.signals.map((signal) => (
              <div key={signal.label} className="rounded-[var(--radius-md)] bg-surface-2 p-3">
                <div className="text-[0.65rem] tracking-[0.18em] text-subtle uppercase">
                  {signal.label}
                </div>
                <div className="mt-2 text-sm text-fg">{signal.value}</div>
              </div>
            ))}
          </div>
          {world.activeWindowAwarenessEnabled && (
            <div className="mt-3 rounded-[var(--radius-md)] bg-surface-2 p-3">
              <div className="text-[0.65rem] tracking-[0.18em] text-subtle uppercase">
                Foreground app · this device only
              </div>
              <div className="mt-2 text-sm text-fg">
                {activeWindow
                  ? (activeWindow.appName ?? "App name unavailable on this platform")
                  : "Waiting for a reading"}
              </div>
              {activeWindow && (
                <div className="mt-1 text-xs text-muted">
                  In foreground {activeWindow.minutesInApp} min · idle{" "}
                  {Math.floor(activeWindow.idleSeconds / 60)} min
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
          <div className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">Detected mode</div>
          <h3 className="mt-2 font-display text-xl text-fg">{liveContext.mode}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">{liveContext.guidance}</p>
          <div className="mt-4 rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm text-fg">
            {liveContext.recommendedAction}
          </div>
          <button
            type="button"
            className="press mt-5 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 py-2 text-sm font-medium text-primary-fg"
            onClick={() => {
              const focus =
                ambientSummary.focusText === "Set a primary focus" && activeProjects[0]
                  ? activeProjects[0].name
                  : ambientSummary.focusText;
              world.setFocus(focus);
            }}
          >
            Keep this focus
          </button>
        </div>
      </section>

      <div className="pop-in" style={popStyle(520)}>
        <FocusSessionCard />
      </div>

      <section
        className="pop-in rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]"
        style={popStyle(560)}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">
              Live systems telemetry
            </div>
            <h2 className="mt-1 font-display text-2xl text-fg">Active subsystems</h2>
          </div>
          <Badge tone={configuredProviders > 0 ? "ok" : "warn"}>
            {providers.length > 0 ? `${configuredProviders}/${providers.length} routes ready` : "Checking routes"}
          </Badge>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/settings"
            className="lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80"
          >
            <div className="flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
              <Cpu className="size-3.5 text-sky-300" />
              Model route
            </div>
            <div className="mt-2 text-sm font-medium capitalize text-fg">
              {world.modelRouting.provider}
            </div>
            <div className="mt-0.5 text-xs text-muted">
              {world.modelRouting.allowLocalFallback ? "Ollama fallback on" : "Cloud route only"}
            </div>
          </Link>

          <Link
            to="/missions"
            className="lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80"
          >
            <div className="flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
              <Bot className="size-3.5 text-sky-300" />
              Parallel missions
            </div>
            <div className="mt-2 text-sm font-medium text-fg tabular-nums">
              {runningMissionsCount} running
            </div>
            <div className="mt-0.5 text-xs text-muted tabular-nums">
              {world.missions.length} saved in workspace
            </div>
          </Link>

          <Link
            to="/pilot"
            className="lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80"
          >
            <div className="flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
              <ShieldAlert className={cn("size-3.5", pendingPilotCount > 0 ? "text-warn" : "text-ok")} />
              Pilot queue
            </div>
            <div className="mt-2 text-sm font-medium text-fg tabular-nums">
              {pendingPilotCount} pending
            </div>
            <div className="mt-0.5 text-xs text-muted">
              Confirm {world.pilotSettings.confirmThreshold}+ risk
            </div>
          </Link>

          <Link
            to="/companion"
            className="lift-on-hover rounded-[var(--radius-md)] bg-surface-2 p-3.5 transition-colors hover:bg-surface-2/80"
          >
            <div className="flex items-center gap-2 text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
              {voiceLockActive ? (
                <Fingerprint className="size-3.5 text-sky-300" />
              ) : (
                <Waves className="size-3.5 text-sky-300" />
              )}
              Voice & lock
            </div>
            <div className="mt-2 text-sm font-medium text-fg">
              {voiceLockActive ? "Voiceprint locked" : world.alwaysListening ? "Wake-word active" : "Standby"}
            </div>
            <div className="mt-0.5 text-xs text-muted">
              {world.fullDuplexEnabled ? "Full-duplex barge-in on" : "Push-to-interrupt"}
            </div>
          </Link>
        </div>
      </section>

      <section className="pop-in grid gap-4 lg:grid-cols-3" style={popStyle(600)}>
        <Panel title="Today" hint="Commitments and next actions">
          <div className="mb-5 border-b border-border pb-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[0.65rem] tracking-[0.18em] text-subtle uppercase">
                Calendar · next up
              </div>
              {calendarConnected && (
                <button
                  type="button"
                  className="press text-xs text-muted hover:text-fg"
                  onClick={() => void refreshCalendar()}
                  disabled={calendarLoading}
                >
                  Refresh
                </button>
              )}
            </div>
            {calendarLoading ? (
              <p className="mt-2 text-sm text-muted">Checking your calendar…</p>
            ) : calendarError ? (
              <div className="mt-2">
                <p role="alert" className="text-sm text-muted">
                  {calendarError}
                </p>
                <button
                  type="button"
                  className="press mt-2 text-xs text-fg underline underline-offset-4"
                  onClick={() => void refreshCalendar()}
                >
                  Try again
                </button>
              </div>
            ) : !calendarConnected ? (
              <p className="mt-2 text-sm text-muted">
                <Link to="/settings" className="text-fg underline underline-offset-4">
                  Connect Google Calendar
                </Link>{" "}
                for a read-only view of what’s coming up.
              </p>
            ) : calendarEvents.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Nothing upcoming. Your schedule is clear.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {calendarEvents.slice(0, 3).map((event, index) => (
                  <li key={`${event.start}-${event.summary}-${index}`} className="flex gap-3">
                    <span className="w-24 shrink-0 text-xs text-subtle">
                      {formatEventTime(event.start)}
                    </span>
                    <span className="min-w-0 text-sm text-fg">{event.summary}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {pending.length === 0 ? (
            <Empty>No open commitments.</Empty>
          ) : (
            <ul className="space-y-3">
              {pending.slice(0, 5).map((c) => {
                const due = safeDate(c.due);
                return (
                  <li key={c.id} className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm text-fg">{c.title}</div>
                      <div className="mt-0.5 text-xs text-subtle">
                        {due ? formatDistanceToNow(due, { addSuffix: true }) : "No due date"}
                      </div>
                    </div>
                    <Badge tone="warn">open</Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-5 border-t border-border pt-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[0.65rem] tracking-[0.18em] text-subtle uppercase">
                Tasks · next up
              </div>
              <Link to="/work" className="text-xs text-muted hover:text-fg">
                All work
              </Link>
            </div>
            {activeTasks.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No open project tasks.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {activeTasks.map(({ project, task }) => (
                  <li key={`${project.id}-${task.id}`} className="flex items-start gap-2">
                    <button
                      type="button"
                      className="press mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-subtle hover:text-fg"
                      aria-label={`Mark ${task.title} complete`}
                      title="Mark complete"
                      onClick={() =>
                        world.upsertProject({
                          ...project,
                          lastTouched: new Date().toISOString(),
                          tasks: project.tasks.map((item) =>
                            item.id === task.id ? { ...item, status: "done" } : item,
                          ),
                        })
                      }
                    >
                      <Circle className="size-4" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/work/$id"
                        params={{ id: project.id }}
                        className="block text-sm text-fg hover:underline"
                      >
                        {task.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-subtle">
                        {project.name}
                        {task.due ? ` · due ${formatEventTime(task.due)}` : ""}
                        {task.status === "blocked" ? " · blocked" : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link
            to="/memory"
            className="mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
          >
            Memory vault <ArrowRight className="size-3.5" />
          </Link>
        </Panel>

        <Panel title="Attention" hint="Conflicts, drift, deadlines">
          {insights.length === 0 ? (
            <Empty>Quiet. No contradictions detected.</Empty>
          ) : (
            <ul className="space-y-3">
              {insights.slice(0, 4).map((i) => {
                const exiting = exitingInsightIds.has(i.id);
                return (
                  <li key={i.id} className={cn("flex gap-2", exiting && "insight-exit")}>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={severityTone(i.severity)}
                          className={i.severity === "urgent" ? "badge-pulse" : undefined}
                        >
                          {i.severity}
                        </Badge>
                        <span className="truncate text-sm text-fg">{i.title}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{i.body}</p>
                    </div>
                    {i.pendingKind ? (
                      <button
                        type="button"
                        className="press inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:text-fg"
                        aria-label="Approve"
                        title="Go ahead"
                        disabled={exiting}
                        onClick={() => exitInsight(i.id, () => world.approveInsight(i.id))}
                      >
                        <Check className="size-3.5" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="press inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-subtle hover:text-fg"
                      aria-label="Dismiss"
                      disabled={exiting}
                      onClick={() => exitInsight(i.id, () => world.dismissInsight(i.id))}
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Priority" hint={topGoal ? topGoal.title : "No active goal"}>
          {topGoal ? (
            <div>
              <p className="text-sm leading-relaxed text-muted">{topGoal.why}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-subtle">
                <span>P{topGoal.priority}</span>
                <span className="tabular-nums">
                  <CountUp value={topGoal.progress} suffix="%" />
                </span>
              </div>
              <Progress value={topGoal.progress} className="mt-2" />
              {topGoal.deadline && (
                <p className="mt-3 text-xs text-subtle">
                  Horizon {format(parseISO(topGoal.deadline), "d MMM")}
                </p>
              )}
            </div>
          ) : (
            <Empty>Set a goal and I’ll rank the board against it.</Empty>
          )}
        </Panel>
      </section>

      <section className="pop-in" style={popStyle(750)}>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-fg">Active work</h2>
            <p className="mt-1 text-sm text-muted">
              Ranked by whether it actually serves the current goal.
            </p>
          </div>
          <Link to="/work" className="text-sm text-muted hover:text-fg">
            All work
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {activeProjects.slice(0, 6).map((p) => (
            <Link
              key={p.id}
              to="/work/$id"
              params={{ id: p.id }}
              className="lift-on-hover rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)] transition-[box-shadow] duration-[var(--motion-quick)] hover:shadow-[var(--shadow-border-hover)]"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium text-fg">{p.name}</h3>
                <Badge tone={lifecycleTone(p.status)}>{p.status}</Badge>
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{p.nextAction}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-subtle">
                <span className="tabular-nums">
                  <CountUp value={p.progress} suffix="%" />
                </span>
                {p.blockers[0] && <span className="truncate text-warn">Blocked</span>}
              </div>
              <Progress value={p.progress} className="mt-2" />
            </Link>
          ))}
          {activeProjects.length === 0 && <Empty>No active projects yet.</Empty>}
        </div>
      </section>

      <section
        className="pop-in rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]"
        style={popStyle(900)}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl">Talk to Chief</h2>
            <p className="mt-1 text-sm text-muted">Ask for a briefing, a challenge, or a draft.</p>
          </div>
          <Link
            to="/companion"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-primary px-4 text-sm font-medium text-primary-fg"
          >
            Open companion
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {prompts.map((q) => (
            <Link
              key={q}
              to="/companion"
              search={{ q }}
              className="rounded-full bg-surface-2 px-3 py-2 text-xs text-muted shadow-[var(--shadow-border)] hover:text-fg"
            >
              {q}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function LoopRail() {
  return (
    <div className="loop-rail rounded-[var(--radius-xl)] bg-surface px-2 py-3 shadow-[var(--shadow-border)]">
      {LOOP.map((stage, i) => (
        <div key={stage} className="flex min-w-0 items-center">
          <div
            className={cn(
              "px-3 py-1 text-[0.65rem] tracking-[0.16em] uppercase",
              i === 0 ? "text-fg" : "text-subtle",
            )}
          >
            {stage}
          </div>
          {i < LOOP.length - 1 && <span className="text-subtle">→</span>}
        </div>
      ))}
    </div>
  );
}

const BRIEF_LINE_ICON: Record<DailyBriefLine["kind"], typeof Circle> = {
  commitment: TriangleAlert,
  blocker: TriangleAlert,
  insight: Sparkles,
  "next-action": ArrowRight,
  portfolio: Scale,
};

/**
 * Built once a day by the diagnostics cron (daily-brief.ts), not re-derived
 * client-side — this just renders whatever world.dailyBrief holds, so it
 * matches exactly what the push notification already told you.
 */
function DailyBriefPanel({ brief }: { brief: DailyBrief }) {
  return (
    <section className="lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">Today's brief</div>
          <h2 className="mt-2 font-display text-xl text-fg">{brief.headline}</h2>
        </div>
        <Badge tone="ok">{brief.date}</Badge>
      </div>
      {brief.lines.length > 1 ? (
        <ul className="mt-4 space-y-2.5">
          {brief.lines.slice(1).map((line, index) => {
            const Icon = BRIEF_LINE_ICON[line.kind];
            const content = (
              <>
                <Icon className="mt-0.5 size-3.5 shrink-0 text-subtle" />
                <span className="text-sm text-fg">{line.text}</span>
              </>
            );
            return (
              <li key={`${line.kind}-${index}`} className="flex items-start gap-2">
                {line.href ? (
                  // Plain anchor rather than the router's typed <Link>: href
                  // here is an arbitrary string built in daily-brief.ts
                  // (/work/$id, /memory), not one of the route literals
                  // TanStack Router's generated types expect for `to`.
                  <a href={line.href} className="flex items-start gap-2 hover:text-fg">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}

function Panel({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="lift-on-hover rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
      <h2 className="text-sm font-medium text-fg">{title}</h2>
      <p className="mt-1 text-xs text-subtle">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}
