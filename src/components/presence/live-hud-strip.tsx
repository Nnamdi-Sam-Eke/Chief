import { Link, useNavigate } from "@tanstack/react-router";
import { BellRing, Bot, Cpu, Fingerprint, LoaderCircle, ShieldAlert, Timer, Waves, X } from "lucide-react";
import { askChief } from "@/lib/ai/ask";
import { formatRemaining, useFocusTimer } from "@/lib/companion/focus-timer-store";
import { useCompanion } from "@/lib/companion/store";
import { useProactiveStore } from "@/lib/companion/proactive-store";

const PROVIDER_SHORT: Record<string, string> = {
  auto: "Auto",
  groq: "Groq",
  openrouter: "OpenRouter",
  nvidia: "Nemotron",
  openai: "OpenAI",
  ollama: "Ollama",
};

/**
 * Compact obsidian hairline telemetry strip shown across authenticated pages
 * whenever background missions, pending Pilot actions, proactive check-ins,
 * wake-word listening, or speaker lock are active.
 */
export function LiveHudStrip() {
  const navigate = useNavigate();
  const missions = useCompanion((s) => s.missions);
  const pilotActions = useCompanion((s) => s.pilotActions);
  const routing = useCompanion((s) => s.modelRouting);
  const alwaysListening = useCompanion((s) => s.alwaysListening);
  const speakerLock = useCompanion((s) => s.speakerLock);
  const fullDuplexEnabled = useCompanion((s) => s.fullDuplexEnabled);
  const nudges = useProactiveStore((s) => s.nudges);
  const dismissedIds = useProactiveStore((s) => s.dismissedIds);
  const dismissNudge = useProactiveStore((s) => s.dismissNudge);
  const timerEndsAt = useFocusTimer((s) => s.endsAt);
  const timerRemaining = useFocusTimer((s) => s.remainingSeconds);
  const timerLabel = useFocusTimer((s) => s.label);
  const stopTimer = useFocusTimer((s) => s.stop);

  const runningMissions = missions.filter((m) => m.status === "running").length;
  const pendingPilot = (pilotActions ?? []).filter((a) => a.status === "pending").length;
  const lockActive = speakerLock.enabled && speakerLock.vector.length === 16;
  const topNudge = nudges.find((n) => !dismissedIds.includes(n.id)) ?? null;
  const timerActive = Boolean(timerEndsAt && timerRemaining > 0);

  if (
    runningMissions === 0 &&
    pendingPilot === 0 &&
    !alwaysListening &&
    !lockActive &&
    !topNudge &&
    !timerActive
  ) {
    return null;
  }

  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-surface/60 px-4 py-2 font-mono text-[0.68rem] text-muted backdrop-blur md:px-8"
      aria-label="Live system telemetry"
    >
      <Link
        to="/settings"
        className="inline-flex items-center gap-1.5 hover:text-fg"
      >
        <Cpu className="size-3 text-sky-300" />
        <span>
          Route: <span className="text-fg">{PROVIDER_SHORT[routing.provider] ?? routing.provider}</span>
          {routing.allowLocalFallback ? " + local" : ""}
        </span>
      </Link>

      {runningMissions > 0 && (
        <Link
          to="/missions"
          className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200"
        >
          <LoaderCircle className="size-3 animate-spin" />
          <span>
            {runningMissions} mission{runningMissions === 1 ? "" : "s"} running
          </span>
        </Link>
      )}

      {pendingPilot > 0 && (
        <Link
          to="/pilot"
          className="inline-flex items-center gap-1.5 text-warn hover:opacity-90"
        >
          <ShieldAlert className="size-3" />
          <span>
            {pendingPilot} Pilot approval{pendingPilot === 1 ? "" : "s"}
          </span>
        </Link>
      )}

      {alwaysListening && (
        <Link
          to="/companion"
          className="inline-flex items-center gap-1.5 text-ok hover:opacity-90"
        >
          <Waves className="size-3" />
          <span>{fullDuplexEnabled ? "Full-duplex mic" : "Wake-word active"}</span>
        </Link>
      )}

      {lockActive && (
        <Link
          to="/settings"
          className="inline-flex items-center gap-1.5 text-fg hover:opacity-90"
        >
          <Fingerprint className="size-3 text-sky-300" />
          <span>Voiceprint lock</span>
        </Link>
      )}

      {topNudge && (
        <div
          className={`flex max-w-full items-center gap-2 ${
            topNudge.severity === "urgent"
              ? "text-warn"
              : topNudge.severity === "attention"
                ? "text-amber-200"
                : "text-fg"
          }`}
        >
          <BellRing className="size-3 shrink-0" />
          <span className="truncate">{topNudge.title}</span>
          <button
            type="button"
            onClick={() => {
              dismissNudge(topNudge.id);
              void navigate({ to: "/companion" });
              void askChief(topNudge.prompt, { speak: false });
            }}
            className="shrink-0 underline underline-offset-2 hover:text-fg"
          >
            Investigate
          </button>
          <button
            type="button"
            onClick={() => dismissNudge(topNudge.id)}
            aria-label="Dismiss check-in"
            className="inline-flex size-4 shrink-0 items-center justify-center text-subtle hover:text-fg"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      {timerActive && (
        <div
          className="inline-flex items-center gap-1.5 text-ok"
          aria-label={`${timerLabel} remaining`}
        >
          <Timer className="size-3 shrink-0" />
          <span>
            {timerLabel}: <span className="text-fg tabular-nums">{formatRemaining(timerRemaining)}</span>
          </span>
          <button
            type="button"
            onClick={stopTimer}
            aria-label="Cancel focus timer"
            className="inline-flex size-4 shrink-0 items-center justify-center text-subtle hover:text-fg"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      {runningMissions === 0 && pendingPilot === 0 && !topNudge && !timerActive && (
        <Link
          to="/missions"
          className="ml-auto hidden items-center gap-1.5 text-subtle hover:text-fg sm:inline-flex"
        >
          <Bot className="size-3" />
          <span>Missions idle</span>
        </Link>
      )}
    </div>
  );
}
