export type AmbientMode = "focused" | "blocked" | "ready";

/**
 * Loose, heuristic match only — this never needs to be exact. If the
 * focus text doesn't obviously name the foreground app, treat them as
 * unrelated rather than trying to parse either string more precisely.
 */
function focusMentionsApp(focusText: string, appName: string): boolean {
  const normalizedFocus = focusText.toLowerCase();
  const normalizedApp = appName.toLowerCase();
  return normalizedFocus.includes(normalizedApp) || normalizedApp.includes(normalizedFocus);
}

const STUCK_MINUTES_THRESHOLD = 45;

export function detectAmbientContext({
  currentFocus,
  presence,
  blockerCount,
  insightCount,
  activeProjectCount,
  activeWindow,
}: {
  currentFocus?: string;
  presence?: string;
  blockerCount?: number;
  insightCount?: number;
  activeProjectCount?: number;
  /**
   * Optional desktop-only signal from window-awareness.ts: the foreground
   * app and how long it's been the same one. Omitted entirely in the
   * browser, or when the person has the setting off — every branch below
   * works the same without it, this only adds one extra guidance line when
   * present.
   */
  activeWindow?: { appName: string | null; minutesInApp: number } | null;
}): {
  mode: AmbientMode;
  guidance: string;
  recommendedAction: string;
} {
  const focusText = currentFocus?.trim() || "the current brief";

  const stuckOffFocus =
    activeWindow?.appName &&
    activeWindow.minutesInApp >= STUCK_MINUTES_THRESHOLD &&
    currentFocus?.trim() &&
    !focusMentionsApp(currentFocus.trim(), activeWindow.appName);

  if (stuckOffFocus && activeWindow) {
    return {
      mode: "focused",
      guidance: `You've been in ${activeWindow.appName} for about ${activeWindow.minutesInApp} minutes while the stated focus is ${focusText}.`,
      recommendedAction:
        "Worth a quick check: still on track, or has the actual priority quietly shifted?",
    };
  }

  if ((blockerCount ?? 0) > 0) {
    return {
      mode: "blocked",
      guidance: `The board is still in repair mode. Chief sees a blocker in the path of ${focusText}.`,
      recommendedAction: "Confirm the blocker before expanding scope or dispatching a new task.",
    };
  }

  if (presence === "thinking" || (insightCount ?? 0) > 0) {
    return {
      mode: "focused",
      guidance: `Chief is working through the current brief: ${focusText}.`,
      recommendedAction: "Keep the focus narrow and avoid adding new work while the plan is resolving.",
    };
  }

  if ((activeProjectCount ?? 0) > 0) {
    return {
      mode: "focused",
      guidance: `The system is ready for the next move without drift. Current emphasis is ${focusText}.`,
      recommendedAction: "Keep this focus; the next action should be the highest-leverage step, not the easiest one.",
    };
  }

  return {
    mode: "ready",
    guidance: `Chief is ready for a new brief. No active blocker is present and the system is clear to receive a new objective.`,
    recommendedAction: "Choose the next meaningful goal and keep the plan explicit before execution.",
  };
}
