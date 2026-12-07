import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { consumeMissionRequestWith } from "./mission-budget.ts";
import { MAX_MISSION_REQUESTS_PER_HOUR } from "../companion/mission-validation.ts";

describe("mission request budget", () => {
  it("enforces the account cap atomically and resets after the hour window", async (t) => {
    const db = new PGlite();
    t.after(async () => db.close());
    await db.exec('create table "user" ("id" text primary key)');
    await db.exec('insert into "user" ("id") values (\'user-1\')');
    await db.exec(
      await readFile(
        new URL("../../../migrations/0007_mission_request_limits.sql", import.meta.url),
        "utf8",
      ),
    );

    const adapter = {
      query: async <T = Record<string, unknown>>(text: string, params?: unknown[]) => {
        const result = await db.query(text, params);
        return result.rows as T[];
      },
    };

    for (let request = 0; request < MAX_MISSION_REQUESTS_PER_HOUR; request += 1) {
      assert.equal(await consumeMissionRequestWith(adapter, "user-1"), true);
    }
    assert.equal(await consumeMissionRequestWith(adapter, "user-1"), false);

    await db.exec(
      `update "mission_request_limits"
       set "window_started_at" = current_timestamp - interval '61 minutes'
       where "user_id" = 'user-1'`,
    );
    assert.equal(await consumeMissionRequestWith(adapter, "user-1"), true);

    const rows = await db.query<{ request_count: number }>(
      'select "request_count" from "mission_request_limits" where "user_id" = $1',
      ["user-1"],
    );
    assert.equal(Number(rows.rows[0].request_count), 1);
  });
});
