export type FocusSessionPhase = "focus" | "break";
export type FocusSessionStatus = "running" | "paused" | "complete";

export interface FocusSession {
  phase: FocusSessionPhase;
  status: FocusSessionStatus;
  durationMinutes: number;
  endsAt?: number;
  remainingMs?: number;
  completedAt?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFocusSession(value: unknown): value is FocusSession {
  if (
    !isRecord(value) ||
    (value.phase !== "focus" && value.phase !== "break") ||
    (value.status !== "running" && value.status !== "paused" && value.status !== "complete") ||
    typeof value.durationMinutes !== "number" ||
    !Number.isInteger(value.durationMinutes) ||
    value.durationMinutes < 1 ||
    value.durationMinutes > 120
  ) {
    return false;
  }

  if (value.status === "running") {
    return typeof value.endsAt === "number" && Number.isFinite(value.endsAt);
  }
  if (value.status === "paused") {
    return (
      typeof value.remainingMs === "number" &&
      Number.isFinite(value.remainingMs) &&
      value.remainingMs >= 0
    );
  }
  return (
    value.completedAt === undefined ||
    (typeof value.completedAt === "number" && Number.isFinite(value.completedAt))
  );
}

export function parseFocusSession(value: string | null): FocusSession | null {
  if (!value) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("Saved focus session is not valid JSON.");
  }
  if (!isFocusSession(parsed)) {
    throw new Error("Saved focus session data is invalid.");
  }
  return parsed;
}

export function startFocusSession(
  phase: FocusSessionPhase,
  durationMinutes: number,
  now = Date.now(),
): FocusSession {
  if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 120) {
    throw new RangeError("Focus session duration must be between 1 and 120 minutes.");
  }
  return {
    phase,
    status: "running",
    durationMinutes,
    endsAt: now + durationMinutes * 60_000,
  };
}

export function focusSessionRemainingMs(session: FocusSession, now = Date.now()): number {
  if (session.status === "complete") return 0;
  if (session.status === "paused") return session.remainingMs ?? 0;
  return Math.max(0, (session.endsAt ?? now) - now);
}

export function settleFocusSession(session: FocusSession, now = Date.now()): FocusSession {
  if (session.status !== "running" || focusSessionRemainingMs(session, now) > 0) {
    return session;
  }
  return {
    phase: session.phase,
    status: "complete",
    durationMinutes: session.durationMinutes,
    completedAt: now,
  };
}

export function pauseFocusSession(session: FocusSession, now = Date.now()): FocusSession {
  if (session.status !== "running") return session;
  return {
    phase: session.phase,
    status: "paused",
    durationMinutes: session.durationMinutes,
    remainingMs: focusSessionRemainingMs(session, now),
  };
}

export function resumeFocusSession(session: FocusSession, now = Date.now()): FocusSession {
  if (session.status !== "paused") return session;
  return {
    phase: session.phase,
    status: "running",
    durationMinutes: session.durationMinutes,
    endsAt: now + (session.remainingMs ?? 0),
  };
}

export function formatFocusTime(milliseconds: number): string {
  const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
