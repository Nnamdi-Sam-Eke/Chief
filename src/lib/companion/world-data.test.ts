import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { decodeWorldExport, encodeWorldExport } from "./world-data.ts";
import type { CompanionWorld } from "./types.ts";

const world = {
  onboarded: true,
  profile: {
    name: "Alex",
    role: "Builder",
    workingStyle: "Focused",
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
  messages: [{ id: "m1", role: "user", content: "Remember this", created: "2026-01-01" }],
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

describe("Chief workspace export", () => {
  it("round-trips the complete workspace, including chat and drafts", () => {
    const text = encodeWorldExport(world, "2026-02-01");
    const decoded = decodeWorldExport(text);

    assert.deepEqual(decoded, world);
    assert.match(text, /"exportedAt": "2026-02-01"/);
  });

  it("accepts the previous unversioned export format", () => {
    const legacy = {
      profile: world.profile,
      goals: [],
      projects: [],
      people: [],
      decisions: [],
      commitments: [],
      ideas: [],
      memories: [],
      policy: world.policy,
      createdAt: world.createdAt,
    };

    assert.deepEqual(decodeWorldExport(JSON.stringify(legacy)), legacy);
  });

  it("rejects malformed, unrelated, and unsupported exports", () => {
    assert.throws(() => decodeWorldExport("{"), /valid JSON/);
    assert.throws(() => decodeWorldExport(JSON.stringify({ world: {} })), /not a Chief workspace/);
    assert.throws(
      () =>
        decodeWorldExport(
          JSON.stringify({ format: "chief-world", version: 99, world }),
        ),
      /Unsupported Chief export version/,
    );
    assert.throws(
      () => decodeWorldExport(JSON.stringify({ ...world, projects: null })),
      /projects/,
    );
    assert.throws(
      () =>
        decodeWorldExport(
          JSON.stringify({ ...world, activityLog: [{ id: "broken" }] }),
        ),
      /activityLog/,
    );
  });
});
