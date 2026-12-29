import assert from "node:assert/strict";
import test from "node:test";
import { buildWorldBrief, CHIEF_SYSTEM } from "./world-brief.ts";
import type { CompanionWorld } from "./types.ts";

test("world brief carries the selected response style into the assistant context", () => {
  const world: CompanionWorld = {
    onboarded: true,
    profile: {
      name: "Alex",
      role: "Builder",
      workingStyle: "",
      responseStyle: "concise",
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
  };

  assert.match(buildWorldBrief(world), /RESPONSE STYLE: concise/);
  assert.match(CHIEF_SYSTEM, /This preference controls answer length/);
});
