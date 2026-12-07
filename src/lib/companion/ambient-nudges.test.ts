import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAmbientNudges,
  dismissAmbientNudge,
  emptyAmbientNudgeHistory,
  markAmbientNudgeShown,
  nextAmbientNudge,
  parseAmbientNudgeHistory,
  snoozeAmbientNudge,
} from "./ambient-nudges.ts";
import type { Commitment, Project } from "./types.ts";

const commitments: Commitment[] = [
  {
    id: "overdue",
    title: "Send the proposal",
    owner: "Alex",
    created: "2026-01-01",
    due: "2026-02-01",
    status: "pending",
  },
  {
    id: "today",
    title: "Review notes",
    owner: "Alex",
    created: "2026-01-01",
    due: "2026-02-10",
    status: "pending",
  },
  {
    id: "future",
    title: "Plan next week",
    owner: "Alex",
    created: "2026-01-01",
    due: "2026-02-11",
    status: "pending",
  },
  {
    id: "done",
    title: "Already finished",
    owner: "Alex",
    created: "2026-01-01",
    due: "2026-02-01",
    status: "done",
  },
];

const projects: Project[] = [
  {
    id: "active",
    name: "Launch",
    objective: "Ship",
    status: "building",
    progress: 10,
    tasks: [],
    blockers: ["Waiting for review"],
    peopleIds: [],
    resources: [],
  },
  {
    id: "paused",
    name: "Paused work",
    objective: "Hold",
    status: "paused",
    progress: 0,
    tasks: [],
    blockers: ["Not actionable"],
    peopleIds: [],
    resources: [],
  },
];

test("buildAmbientNudges surfaces due commitments and active blockers only", () => {
  const nudges = buildAmbientNudges(commitments, projects, new Date("2026-02-10T12:00:00"));

  assert.deepEqual(
    nudges.map((nudge) => nudge.title),
    ["Overdue: Send the proposal", "Due today: Review notes", "Launch is blocked"],
  );
});

test("ambient nudge history rate-limits, snoozes, and dismisses a candidate", () => {
  const nudge = buildAmbientNudges(commitments, projects, new Date("2026-02-10T12:00:00"))[0];
  const shown = markAmbientNudgeShown(emptyAmbientNudgeHistory(), nudge.id, 1000);
  assert.equal(nextAmbientNudge([nudge], shown, 1001), null);

  const snoozed = snoozeAmbientNudge(emptyAmbientNudgeHistory(), nudge.id, 1000);
  assert.equal(nextAmbientNudge([nudge], snoozed, 1001), null);
  assert.equal(nextAmbientNudge([nudge], snoozed, 60 * 60 * 1000 + 1001)?.id, nudge.id);

  const dismissed = dismissAmbientNudge(emptyAmbientNudgeHistory(), nudge.id, 1000);
  assert.equal(nextAmbientNudge([nudge], dismissed, 1001), null);
  assert.deepEqual(parseAmbientNudgeHistory(JSON.stringify(dismissed)), dismissed);
  assert.throws(() => parseAmbientNudgeHistory("{"), /valid JSON/);
});
