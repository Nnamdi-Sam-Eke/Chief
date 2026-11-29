import { defineHandler } from "nitro";
import { getSql } from "@/lib/db";
import { deriveInsights } from "@/lib/companion/insights";
import { buildDailyBrief, dailyBriefIsStale } from "@/lib/companion/daily-brief";
import { sendPushToUser } from "@/lib/push/send.server";
import type { CompanionWorld, Draft, Insight } from "@/lib/companion/types";

function dedupeKey(i: Pick<Insight, "title" | "body">): string {
  return `${i.title}::${i.body}`;
}

export default defineHandler(async (event) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return new Response("CRON_SECRET is not configured", { status: 500 });
  }
  const authHeader = event.req.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const sql = await getSql();
  const rows = await sql<{ user_id: string; world: CompanionWorld }>`
    select "user_id", "world" from "companion_world"
    where "user_id" is not null
  `;
  let processed = 0;
  let insightsAdded = 0;
  let draftsAdded = 0;
  let briefsBuilt = 0;
  let pushSent = 0;

  for (const { user_id: userId, world } of rows) {
    if (!world || typeof world !== "object" || !Array.isArray(world.goals)) continue;
    processed += 1;

    const derived = deriveInsights(world);
    const existingInsightKeys = new Set((world.insights ?? []).map(dedupeKey));
    const freshInsights = derived.insights.filter((i) => !existingInsightKeys.has(dedupeKey(i)));
    const existingDraftTitles = new Set((world.drafts ?? []).map((draft: Draft) => draft.title));
    const freshDrafts = derived.drafts.filter((draft) => !existingDraftTitles.has(draft.title));

    // The brief is built from the world AFTER this run's fresh insights are
    // folded in, so a thing noticed just now ("overdue commitment") can show
    // up in today's brief instead of waiting for tomorrow's run.
    const worldForBrief: CompanionWorld = {
      ...world,
      insights: [...freshInsights, ...(world.insights ?? [])],
    };
    const buildBrief = dailyBriefIsStale(world);
    const dailyBrief = buildBrief ? buildDailyBrief(worldForBrief) : world.dailyBrief;

    if (freshInsights.length === 0 && freshDrafts.length === 0 && !buildBrief) continue;

    const nextWorld: CompanionWorld = {
      ...world,
      insights: [...freshInsights, ...(world.insights ?? [])].slice(0, 40),
      drafts: [...freshDrafts, ...(world.drafts ?? [])].slice(0, 12),
      dailyBrief,
    };

    await sql`
      update "companion_world"
      set "world" = ${JSON.stringify(nextWorld)}::jsonb, "updated_at" = current_timestamp
      where "user_id" = ${userId}
    `;

    insightsAdded += freshInsights.length;
    draftsAdded += freshDrafts.length;
    if (buildBrief) briefsBuilt += 1;

    // The brief, when it's fresh today, is the richer "chief of staff"
    // notification; otherwise fall back to the old ad-hoc per-insight ping
    // so a mid-day discovery still reaches you without waiting for tomorrow.
    const push =
      buildBrief && dailyBrief
        ? await sendPushToUser(userId, {
            title: "Chief's morning brief",
            body: dailyBrief.headline,
            url: "/",
          })
        : freshInsights.length + freshDrafts.length > 0
          ? await sendPushToUser(userId, {
              title: "Chief noticed something",
              body: (() => {
                const headline = freshInsights[0]?.title ?? freshDrafts[0]?.title ?? "New activity";
                const extraCount = freshInsights.length + freshDrafts.length - 1;
                return extraCount > 0 ? `${headline} (+${extraCount} more)` : headline;
              })(),
              url: "/",
            })
          : { sent: 0 };
    pushSent += push.sent;
  }

  return Response.json({ ok: true, processed, insightsAdded, draftsAdded, briefsBuilt, pushSent });
});
