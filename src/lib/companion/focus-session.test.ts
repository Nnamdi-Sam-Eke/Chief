import test from "node:test";
import assert from "node:assert/strict";
import {
  focusSessionRemainingMs,
  formatFocusTime,
  parseFocusSession,
  pauseFocusSession,
  resumeFocusSession,
  settleFocusSession,
  startFocusSession,
} from "./focus-session.ts";

test("focus sessions pause and resume from their remaining time", () => {
  const running = startFocusSession("focus", 25, 1000);
  const paused = pauseFocusSession(running, 6 * 60_000 + 1000);

  assert.equal(paused.status, "paused");
  assert.equal(focusSessionRemainingMs(paused), 19 * 60_000);
  assert.equal(resumeFocusSession(paused, 100_000).endsAt, 100_000 + 19 * 60_000);
});

test("focus sessions complete at their deadline and format the countdown", () => {
  const running = startFocusSession("break", 5, 1000);

  assert.equal(formatFocusTime(61_001), "01:02");
  assert.equal(settleFocusSession(running, running.endsAt).status, "complete");
  assert.throws(() => startFocusSession("focus", 0), /between 1 and 120/);
});

test("stored focus sessions are validated before use", () => {
  const session = startFocusSession("focus", 25, 1000);
  assert.deepEqual(parseFocusSession(JSON.stringify(session)), session);
  assert.throws(() => parseFocusSession("{"), /valid JSON/);
  assert.throws(() => parseFocusSession(JSON.stringify({ status: "running" })), /invalid/);
});
