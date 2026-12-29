import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createActivityEntry, undoActivityEntry } from "./activity.ts";
import type { CompanionWorld } from "./types.ts";

const baseWorld = {
  onboarded: true,
  profile: {
    name: "Alex",
    role: "Builder",
    workingStyle: "",
    responseStyle: "balanced",
    principles: [],
    strengths: [],
    weaknesses: [],
  },
  goals: [],
  projects: [],
  people: [],
  decisions: [],
  commitments: [],
  ideas: [],
  memories: [],
  messages: [],
  insights: [],
  drafts: [],
  missions: [],
  policy: {
    memoryExtract: "ask",
    decisions: "ask",
    commitments: "ask",
    ideas: "ask",
    projectUpdate: "ask",
    goalUpdate: "ask",
    profileUpdate: "ask",
    drafts: "prepare",
    emailSend: "ask",
  },
  voiceEnabled: false,
  alwaysListening: false,
  ambientModeEnabled: true,
  launchOnStartup: false,
  screenContextEnabled: false,
  localFileAccessEnabled: false,
  activeWindowAwarenessEnabled: false,
  ambientNudgesEnabled: true,
  tabIdlePromptsEnabled: false,
  researchWatches: [],
  createdAt: "2026-01-01",
  modelRouting: { provider: "auto", allowLocalFallback: true },
  pilotActions: [],
  pilotSettings: { enabled: true, confirmThreshold: "low" },
  speakerLock: { enabled: false, threshold: 0.8, enrolledSamples: 0, vector: [] },
  fullDuplexEnabled: true,
} satisfies CompanionWorld;

function memory(id: string) {
  return {
    id,
    kind: "episodic" as const,
    content: id,
    source: "conversation",
    confidence: "fact" as const,
    created: "2026-01-02",
    tags: [],
  };
}

describe("mutation activity and undo", () => {
  it("undoes a recorded change only while its affected data is unchanged", () => {
    const changed: CompanionWorld = { ...baseWorld, memories: [memory("m1")] };
    const entry = createActivityEntry(
      baseWorld,
      changed,
      [{ kind: "memory", label: "remembered item" }],
      "change-1",
      "2026-01-02",
    );
    assert.ok(entry);

    const undone = undoActivityEntry(
      { ...changed, activityLog: [entry] },
      entry,
      "2026-01-03",
    );
    assert.deepEqual(undone?.memories, []);
    assert.equal(undone?.activityLog?.[0].undoneAt, "2026-01-03");
  });

  it("refuses to overwrite later edits and cannot undo twice", () => {
    const changed: CompanionWorld = { ...baseWorld, memories: [memory("m1")] };
    const entry = createActivityEntry(
      baseWorld,
      changed,
      [{ kind: "memory", label: "remembered item" }],
      "change-2",
      "2026-01-02",
    );
    assert.ok(entry);

    const laterEdit: CompanionWorld = { ...changed, memories: [memory("m2")] };
    assert.equal(undoActivityEntry(laterEdit, entry, "2026-01-03"), null);
    assert.equal(
      undoActivityEntry(
        { ...changed, activityLog: [{ ...entry, undoneAt: "2026-01-03" }] },
        { ...entry, undoneAt: "2026-01-03" },
        "2026-01-04",
      ),
      null,
    );
  });
});
