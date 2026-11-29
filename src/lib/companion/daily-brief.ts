import { differenceInCalendarDays, parseISO } from "date-fns";
import { detectPortfolioImbalance } from "./portfolio-balance";
import type { CompanionWorld, DailyBrief, DailyBriefLine } from "./types";

function dayDiff(iso?: string): number | null {
  if (!iso) return null;
  try {
    return differenceInCalendarDays(parseISO(iso), new Date());
  } catch {
    return null;
  }
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * A cross-world, ranked "here's what actually matters today" summary —
 * distinct from deriveInsights() in insights.ts, which notices individual
 * things as they happen. This instead picks the handful most worth your
 * attention right now and orders them, so the cron (diagnostics.get.ts) has
 * something to put in a daily push/Command card instead of a raw insight
 * dump. Pure function, no mutation, capped at MAX_LINES so it stays a
 * glance, not a report.
 */
const MAX_LINES = 5;

export function buildDailyBrief(world: CompanionWorld): DailyBrief {
  const lines: DailyBriefLine[] = [];
  const commitments = Array.isArray(world.commitments) ? world.commitments : [];
  const projects = Array.isArray(world.projects) ? world.projects : [];
  const insights = Array.isArray(world.insights) ? world.insights : [];

  // 1. Overdue / due-today commitments first — these are promises to other
  // people or to yourself with a clock already run out.
  const pending = commitments
    .filter((c) => c.status === "pending")
    .map((c) => ({ c, d: dayDiff(c.due) }))
    .filter((x) => x.d !== null && x.d <= 0)
    .sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  for (const { c, d } of pending) {
    lines.push({
      kind: "commitment",
      text: (d ?? 0) < 0 ? `Overdue: ${c.title}` : `Due today: ${c.title}`,
      href: "/memory",
    });
  }

  // 2. Blockers on active projects — the thing stopping forward motion.
  const activeProjects = projects.filter(
    (p) => !["idea", "paused", "abandoned"].includes(p.status),
  );
  for (const p of activeProjects) {
    for (const blocker of p.blockers ?? []) {
      lines.push({ kind: "blocker", text: `${p.name} is blocked: ${blocker}`, href: `/work/${p.id}` });
    }
  }

  // 3. Unread urgent/attention insights not already covered above.
  const liveInsights = insights
    .filter((i) => !i.dismissed && (i.severity === "urgent" || i.severity === "attention"))
    .sort((a, b) => (a.severity === "urgent" ? -1 : 0) - (b.severity === "urgent" ? -1 : 0));
  for (const i of liveInsights) {
    lines.push({ kind: "insight", text: i.title, href: i.href });
  }

  // 4. If there's still room, surface the next action on whichever active
  // project has the most momentum (highest progress), so a quiet day still
  // gets one concrete "do this" line instead of only problems.
  if (lines.length < MAX_LINES) {
    const topProject = [...activeProjects].sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0))[0];
    if (topProject?.nextAction) {
      lines.push({
        kind: "next-action",
        text: `${topProject.name}: ${topProject.nextAction}`,
        href: `/work/${topProject.id}`,
      });
    }
  }

  // 5. Cross-venture attention check: not urgent, so it only takes a slot
  // if there's room left, but it's evaluated every day so a real skew
  // (one venture carrying all the attention while another quietly stalls)
  // doesn't have to wait for insights.ts's per-project staleness threshold.
  if (lines.length < MAX_LINES) {
    const imbalance = detectPortfolioImbalance(world);
    if (imbalance) {
      lines.push({ kind: "portfolio", text: imbalance.line, href: "/work" });
    }
  }

  const capped = lines.slice(0, MAX_LINES);
  const headline =
    capped[0]?.text ??
    (activeProjects.length
      ? "Nothing urgent — pick the highest-leverage next step."
      : "No active projects yet. Set one up to get a real brief.");

  return {
    date: todayKey(),
    headline,
    lines: capped,
    created: new Date().toISOString(),
  };
}

/** True once a day — guards the cron from rebuilding/re-pushing this more than once per calendar day per user. */
export function dailyBriefIsStale(world: CompanionWorld): boolean {
  return world.dailyBrief?.date !== todayKey();
}
