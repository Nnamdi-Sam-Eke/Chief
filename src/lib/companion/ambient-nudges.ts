import { isBefore, isSameDay, isValid, parseISO, startOfDay } from "date-fns";
import type { Commitment, Project } from "./types";

export interface AmbientNudge {
  id: string;
  title: string;
  body: string;
  kind: "commitment" | "blocker";
}

export interface AmbientNudgeHistory {
  nextAllowedAt: number;
  suppressedUntil: Record<string, number>;
}

const NUDGE_COOLDOWN_MS = 30 * 60 * 1000;
const SNOOZE_MS = 60 * 60 * 1000;
const DISMISS_MS = 24 * 60 * 60 * 1000;

export function emptyAmbientNudgeHistory(): AmbientNudgeHistory {
  return { nextAllowedAt: 0, suppressedUntil: {} };
}

export function parseAmbientNudgeHistory(value: string | null): AmbientNudgeHistory {
  if (!value) return emptyAmbientNudgeHistory();

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("Saved ambient reminder data is not valid JSON.");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Saved ambient reminder data is invalid.");
  }

  const record = parsed as Record<string, unknown>;
  const suppressed = record.suppressedUntil;
  if (
    typeof record.nextAllowedAt !== "number" ||
    !Number.isFinite(record.nextAllowedAt) ||
    typeof suppressed !== "object" ||
    suppressed === null ||
    Array.isArray(suppressed) ||
    !Object.values(suppressed).every(
      (time) => typeof time === "number" && Number.isFinite(time),
    )
  ) {
    throw new Error("Saved ambient reminder data is invalid.");
  }

  return {
    nextAllowedAt: record.nextAllowedAt,
    suppressedUntil: suppressed as Record<string, number>,
  };
}

export function buildAmbientNudges(
  commitments: Commitment[],
  projects: Project[],
  now = new Date(),
): AmbientNudge[] {
  const today = startOfDay(now);
  const dueCommitments = commitments
    .filter((commitment) => commitment.status === "pending" && Boolean(commitment.due))
    .map((commitment) => {
      const due = parseISO(commitment.due!);
      return { commitment, due: startOfDay(due) };
    })
    .filter(({ due }) => isValid(due) && (isBefore(due, today) || isSameDay(due, today)))
    .sort((left, right) => left.due.getTime() - right.due.getTime())
    .map(({ commitment, due }) => ({
      id: `commitment:${commitment.id}:${commitment.due}`,
      title: isBefore(due, today) ? `Overdue: ${commitment.title}` : `Due today: ${commitment.title}`,
      body: "Review this commitment and decide what needs to happen next.",
      kind: "commitment" as const,
    }));

  const blockerNudges = projects
    .filter((project) => !["idea", "paused", "abandoned"].includes(project.status))
    .flatMap((project) =>
      (project.blockers ?? []).filter(Boolean).map((blocker) => ({
        id: `blocker:${project.id}:${blocker.toLowerCase()}`,
        title: `${project.name} is blocked`,
        body: blocker,
        kind: "blocker" as const,
      })),
    );

  return [...dueCommitments, ...blockerNudges];
}

export function nextAmbientNudge(
  nudges: AmbientNudge[],
  history: AmbientNudgeHistory,
  now = Date.now(),
): AmbientNudge | null {
  if (history.nextAllowedAt > now) return null;
  return nudges.find((nudge) => (history.suppressedUntil[nudge.id] ?? 0) <= now) ?? null;
}

export function markAmbientNudgeShown(
  history: AmbientNudgeHistory,
  id: string,
  now = Date.now(),
): AmbientNudgeHistory {
  return {
    nextAllowedAt: now + NUDGE_COOLDOWN_MS,
    suppressedUntil: {
      ...history.suppressedUntil,
      [id]: now + NUDGE_COOLDOWN_MS,
    },
  };
}

export function snoozeAmbientNudge(
  history: AmbientNudgeHistory,
  id: string,
  now = Date.now(),
): AmbientNudgeHistory {
  return {
    ...history,
    suppressedUntil: { ...history.suppressedUntil, [id]: now + SNOOZE_MS },
  };
}

export function dismissAmbientNudge(
  history: AmbientNudgeHistory,
  id: string,
  now = Date.now(),
): AmbientNudgeHistory {
  return {
    ...history,
    suppressedUntil: { ...history.suppressedUntil, [id]: now + DISMISS_MS },
  };
}
