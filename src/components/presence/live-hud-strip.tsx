import { Link } from "@tanstack/react-router";
import { Bot, Cpu, Fingerprint, LoaderCircle, ShieldAlert, Waves } from "lucide-react";
import { useCompanion } from "@/lib/companion/store";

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
 * whenever background missions, pending Pilot actions, wake-word listening, or
 * speaker lock are active.
 */
export function LiveHudStrip() {
  const missions = useCompanion((s) => s.missions);
  const pilotActions = useCompanion((s) => s.pilotActions);
  const routing = useCompanion((s) => s.modelRouting);
  const alwaysListening = useCompanion((s) => s.alwaysListening);
  const speakerLock = useCompanion((s) => s.speakerLock);
  const fullDuplexEnabled = useCompanion((s) => s.fullDuplexEnabled);

  const runningMissions = missions.filter((m) => m.status === "running").length;
  const pendingPilot = (pilotActions ?? []).filter((a) => a.status === "pending").length;
  const lockActive = speakerLock.enabled && speakerLock.vector.length === 16;

  if (
    runningMissions === 0 &&
    pendingPilot === 0 &&
    !alwaysListening &&
    !lockActive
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

      {runningMissions === 0 && pendingPilot === 0 && (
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
