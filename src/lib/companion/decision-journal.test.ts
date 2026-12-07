import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { decisionReviewIsDue, normalizeDecisions } from "./decision-journal.ts";
import type { Decision } from "./types.ts";

describe("decision journal", () => {
  it("normalizes legacy decisions and keeps valid review details", () => {
    const decisions = normalizeDecisions([
      {
        id: "d1",
        statement: "Ship the pilot",
        why: "Smallest test",
        date: "2026-01-01",
        alternatives: ["Wait"],
        status: "active",
        reviewAt: "2026-02-01",
        outcome: "Pilot shipped",
        reviewedAt: "2026-02-02T10:00:00.000Z",
      },
      {
        id: "d2",
        statement: "Legacy decision",
      },
      { statement: "Missing id" },
    ]);

    assert.deepEqual(decisions, [
      {
        id: "d1",
        statement: "Ship the pilot",
        why: "Smallest test",
        date: "2026-01-01",
        alternatives: ["Wait"],
        status: "active",
        reviewAt: "2026-02-01",
        outcome: "Pilot shipped",
        reviewedAt: "2026-02-02T10:00:00.000Z",
      },
      {
        id: "d2",
        statement: "Legacy decision",
        why: "",
        date: "",
        alternatives: [],
        status: "active",
      },
    ]);
  });

  it("only flags an overdue review that has not been completed since its due date", () => {
    const decision: Decision = {
      id: "d1",
      statement: "Review supplier choice",
      why: "",
      date: "2026-01-01",
      alternatives: [],
      status: "revisit",
      reviewAt: "2026-04-01",
    };

    assert.equal(decisionReviewIsDue(decision, new Date("2026-03-31T12:00:00.000Z")), false);
    assert.equal(decisionReviewIsDue(decision, new Date("2026-04-01T12:00:00.000Z")), true);
    assert.equal(
      decisionReviewIsDue(
        { ...decision, reviewedAt: "2026-04-02T12:00:00.000Z" },
        new Date("2026-04-03T12:00:00.000Z"),
      ),
      false,
    );
    assert.equal(
      decisionReviewIsDue(
        { ...decision, reviewAt: "2026-05-01", reviewedAt: "2026-04-02T12:00:00.000Z" },
        new Date("2026-05-02T12:00:00.000Z"),
      ),
      true,
    );
  });
});
