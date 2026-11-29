import { differenceInCalendarDays, parseISO } from "date-fns";
import type { CompanionWorld } from "./types";

export interface PortfolioSignal {
  mostActive: { name: string; id: string; daysSinceTouch: number | null };
  mostNeglected: { name: string; id: string; daysSinceTouch: number | null };
  line: string;
}

/**
 * Minimum gap (in days) between the most-recently-touched active project
 * and the most-neglected one before it's worth a nudge. Below this, uneven
 * attention is just normal week-to-week variance, not a pattern.
 */
const IMBALANCE_THRESHOLD_DAYS = 3;

function daysSince(iso?: string): number | null {
  if (!iso) return null;
  try {
    return Math.max(0, differenceInCalendarDays(new Date(), parseISO(iso)));
  } catch {
    return null;
  }
}

function describeRecency(days: number | null): string {
  if (days === null) return "hasn't been touched yet";
  if (days === 0) return "was touched today";
  return `hasn't moved in ${days} day${days === 1 ? "" : "s"}`;
}

/**
 * Cross-venture attention signal — distinct from insights.ts's per-project
 * "is this one stale" checks, which only fire against a fixed day
 * threshold. This instead compares ALL active projects against each other:
 * is attention badly skewed toward one venture while another quietly goes
 * untouched, even if the neglected one isn't stale enough to trip the
 * absolute threshold on its own. Pure and read-only — never creates a
 * draft, decision, or mutation; just a line for daily-brief.ts to surface
 * occasionally. Returns null when there's nothing to compare (fewer than
 * two active projects) or the gap isn't wide enough to be worth a nudge.
 */
export function detectPortfolioImbalance(world: CompanionWorld): PortfolioSignal | null {
  const active = (world.projects ?? []).filter(
    (p) => !["idea", "paused", "abandoned"].includes(p.status),
  );
  if (active.length < 2) return null;

  const withRecency = active.map((p) => ({ p, days: daysSince(p.lastTouched) }));
  // Never-touched projects (days === null) sort last, i.e. most neglected.
  const sorted = [...withRecency].sort((a, b) => {
    const aDays = a.days ?? Number.POSITIVE_INFINITY;
    const bDays = b.days ?? Number.POSITIVE_INFINITY;
    return aDays - bDays;
  });
  const mostActive = sorted[0];
  const mostNeglected = sorted[sorted.length - 1];
  if (mostActive.p.id === mostNeglected.p.id) return null;

  const activeDays = mostActive.days ?? 0;
  const neglectedDays = mostNeglected.days ?? Number.POSITIVE_INFINITY;
  const gap = neglectedDays - activeDays;
  if (gap < IMBALANCE_THRESHOLD_DAYS) return null;

  const activeText = mostActive.days === 0 ? "today" : `${mostActive.days} day${mostActive.days === 1 ? "" : "s"} ago`;

  return {
    mostActive: { name: mostActive.p.name, id: mostActive.p.id, daysSinceTouch: mostActive.days },
    mostNeglected: {
      name: mostNeglected.p.name,
      id: mostNeglected.p.id,
      daysSinceTouch: mostNeglected.days,
    },
    line: `${mostActive.p.name} got attention ${activeText}, while ${mostNeglected.p.name} ${describeRecency(mostNeglected.days)} — worth a deliberate check that's still the right split.`,
  };
}
