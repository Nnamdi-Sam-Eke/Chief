import { cn } from "@/lib/utils";
import { NeuralOrb } from "@/components/presence/neural-orb";
import type { OrbDisplayMode, PresenceState } from "@/lib/companion/types";

const labels: Record<PresenceState, string> = {
  idle: "Idle",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

export function PresenceOrb({
  state = "idle",
  mode,
  size = "md",
  showHudRings = false,
  audioReactive = true,
  className,
}: {
  state?: PresenceState;
  mode?: OrbDisplayMode;
  size?: "sm" | "md" | "lg" | "hud";
  showHudRings?: boolean;
  audioReactive?: boolean;
  className?: string;
}) {
  return (
    <NeuralOrb
      state={state}
      mode={mode}
      size={size}
      showHudRings={showHudRings}
      audioReactive={audioReactive}
      className={className}
    />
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
