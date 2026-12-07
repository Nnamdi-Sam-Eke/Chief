import { cn } from "@/lib/utils";
import type { PresenceState } from "@/lib/companion/types";

const labels: Record<PresenceState, string> = {
  idle: "Idle",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

export function PresenceOrb({
  state = "idle",
  size = "md",
  className,
}: {
  state?: PresenceState;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <div
      className={cn("orb", size === "sm" && "size-12", size === "lg" && "size-16", className)}
      data-state={state}
      aria-label={`Chief is ${labels[state]}`}
      role="img"
    >
      <img className="orb-art" src="/chief-orb.gif" alt="" aria-hidden="true" />
      <span className="orb-ring" />
      <span className="orb-wave" />
      <span className="orb-wave orb-wave-secondary" />
    </div>
  );
}

export function PresenceStatus({ state, className }: { state: PresenceState; className?: string }) {
  return (
    <span className={cn("presence-status", className)} data-state={state}>
      <span className="presence-status-dot" aria-hidden="true" />
      {labels[state]}
    </span>
  );
}
