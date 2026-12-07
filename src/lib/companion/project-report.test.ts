import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildProjectReport } from "./project-report.ts";
import type { Commitment, Decision, Goal, Project } from "./types.ts";

describe("project status reports", () => {
  it("summarizes the project and its linked work with a transparent source note", () => {
    const project: Project = {
      id: "proj-1",
      name: "Chief",
      objective: "Build a trusted assistant",
      status: "building",
      progress: 45,
      tasks: [
        { id: "task-1", title: "Implement reports", status: "done" },
        { id: "task-2", title: "Connect inbox", status: "doing", due: "2026-08-01" },
      ],
      blockers: ["Need OAuth review"],
      peopleIds: [],
      resources: [],
      nextAction: "Review Google consent scopes",
    };
    const goal: Goal = {
      id: "goal-1",
      title: "Ship Chief",
      priority: 1,
      progress: 60,
      status: "active",
      relatedProjectIds: [project.id],
    };
    const decision: Decision = {
      id: "decision-1",
      statement: "Start with read-only access",
      why: "Reduce risk",
      date: "2026-01-01",
      alternatives: [],
      status: "active",
      projectId: project.id,
      outcome: "Consent review underway",
      reviewAt: "2026-09-01",
    };
    const commitment: Commitment = {
      id: "commitment-1",
      title: "Review OAuth setup",
      owner: "Alex",
      created: "2026-01-01",
      status: "pending",
      relatedProjectId: project.id,
    };

    const report = buildProjectReport(
      {
        projects: [project],
        goals: [goal],
        decisions: [decision],
        commitments: [commitment],
      },
      project.id,
      new Date("2026-07-01T12:00:00.000Z"),
    );

    assert.ok(report);
    assert.equal(report.filename, "chief-status-report.md");
    assert.match(report.markdown, /Based on Chief workspace data/);
    assert.match(report.markdown, /1 open, 1 complete/);
    assert.match(report.markdown, /Need OAuth review/);
    assert.match(report.markdown, /Ship Chief/);
    assert.match(report.markdown, /Consent review underway/);
    assert.match(report.markdown, /Review OAuth setup/);
  });

  it("returns no report for a missing project", () => {
    assert.equal(
      buildProjectReport(
        { projects: [], goals: [], decisions: [], commitments: [] },
        "missing",
      ),
      null,
    );
  });
});
