import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { getUpcomingEvents } from "./google-calendar.server";

export const getGoogleCalendarStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ connected: boolean }> => {
    const sql = await getSql();
    const rows = await sql<{ provider: string }>`
      select "provider" from "oauth_tokens"
      where "provider" = 'google' and "user_id" = ${context.userId}
    `;
    return { connected: rows.length > 0 };
  });

export const getCalendarBriefing = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const tokens = await sql<{ provider: string }>`
      select "provider" from "oauth_tokens"
      where "provider" = 'google' and "user_id" = ${context.userId}
    `;
    if (tokens.length === 0) return { connected: false as const, events: [] };

    const events = await getUpcomingEvents(context.userId);
    if (!events) {
      return {
        connected: true as const,
        events: [],
        error: "Chief couldn't refresh your calendar. Try again in a moment.",
      };
    }

    return { connected: true as const, events };
  });

export const disconnectGoogleCalendar = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await sql`
    delete from "oauth_tokens"
    where "provider" = 'google' and "user_id" = ${context.userId}
  `;
    return { ok: true as const };
  });
