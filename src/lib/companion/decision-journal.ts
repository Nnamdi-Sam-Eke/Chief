import type { Decision } from "./types.ts";

const DECISION_STATUSES = new Set(["active", "superseded", "revisit"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function normalizeDecisions(value: unknown): Decision[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== "string" || typeof entry.statement !== "string") {
      return [];
    }

    const status =
      typeof entry.status === "string" && DECISION_STATUSES.has(entry.status)
        ? (entry.status as Decision["status"])
        : "active";
    const alternatives = Array.isArray(entry.alternatives)
      ? entry.alternatives
          .filter((alternative): alternative is string => typeof alternative === "string")
          .slice(0, 20)
          .map((alternative) => alternative.slice(0, 500))
      : [];
    const outcome =
      typeof entry.outcome === "string" ? entry.outcome.trim().slice(0, 4000) : "";

    return [
      {
        id: entry.id.slice(0, 120),
        statement: entry.statement.trim().slice(0, 1000),
        why: typeof entry.why === "string" ? entry.why.slice(0, 2000) : "",
        date: typeof entry.date === "string" ? entry.date.slice(0, 40) : "",
        alternatives,
        status,
        ...(typeof entry.projectId === "string" ? { projectId: entry.projectId.slice(0, 120) } : {}),
        ...(typeof entry.supersedes === "string" ? { supersedes: entry.supersedes.slice(0, 120) } : {}),
        ...(isDateOnly(entry.reviewAt) ? { reviewAt: entry.reviewAt } : {}),
        ...(outcome ? { outcome } : {}),
        ...(typeof entry.reviewedAt === "string" && !Number.isNaN(Date.parse(entry.reviewedAt))
          ? { reviewedAt: entry.reviewedAt.slice(0, 40) }
          : {}),
      },
    ];
  });
}

export function decisionReviewIsDue(decision: Decision, now = new Date()): boolean {
  if (!decision.reviewAt) return false;
  const today = now.toISOString().slice(0, 10);
  const reviewedDay = decision.reviewedAt?.slice(0, 10);
  return decision.reviewAt <= today && (!reviewedDay || reviewedDay < decision.reviewAt);
}
