import { MAX_MISSION_REQUESTS_PER_HOUR } from "../companion/mission-validation.ts";

export interface MissionBudgetSql {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

export async function consumeMissionRequestWith(
  sql: MissionBudgetSql,
  userId: string,
): Promise<boolean> {
  const rows = await sql.query<{ request_count: number }>(
    `insert into "mission_request_limits" ("user_id", "window_started_at", "request_count")
     values ($1, current_timestamp, 1)
     on conflict ("user_id") do update
     set "request_count" = case
           when "mission_request_limits"."window_started_at" <= current_timestamp - interval '1 hour' then 1
           else "mission_request_limits"."request_count" + 1
         end,
         "window_started_at" = case
           when "mission_request_limits"."window_started_at" <= current_timestamp - interval '1 hour' then current_timestamp
           else "mission_request_limits"."window_started_at"
         end,
         "updated_at" = current_timestamp
     where "mission_request_limits"."window_started_at" <= current_timestamp - interval '1 hour'
        or "mission_request_limits"."request_count" < $2
     returning "request_count"`,
    [userId, MAX_MISSION_REQUESTS_PER_HOUR],
  );
  return rows.length > 0;
}
