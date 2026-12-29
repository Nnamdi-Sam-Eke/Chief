import { uid } from "@/lib/utils";
import type { CompanionWorld } from "./types";

const now = () => new Date().toISOString();

export function blankWorld(name: string): CompanionWorld {
  const created = now();
  return {
    onboarded: true,
    profile: {
      name: name.trim() || "Founder",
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
    memories: [
      {
        id: uid("mem"),
        kind: "episodic",
        content: "Workspace opened. No prior world model yet.",
        source: "system",
        confidence: "fact",
        created,
        tags: ["origin"],
      },
    ],
    messages: [],
    insights: [
      {
        id: uid("ins"),
        title: "Empty world",
        body: "Tell me what matters most, what you're working on, and what you've promised someone. I'll start forming a model.",
        severity: "info",
        created,
      },
    ],
    activityLog: [],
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
    createdAt: created,
    modelRouting: {
      provider: "auto",
      allowLocalFallback: true,
    },
    pilotActions: [],
    pilotSettings: {
      enabled: true,
      confirmThreshold: "low",
    },
    speakerLock: {
      enabled: false,
      threshold: 0.8,
      enrolledSamples: 0,
      vector: [],
    },
    fullDuplexEnabled: false,
  };
}

export function sampleWorld(name: string): CompanionWorld {
  const world = blankWorld(name);
  world.goals = [
    {
      id: "sample-goal",
      title: "Ship a useful first version",
      why: "Get feedback from real users before expanding scope.",
      priority: 1,
      progress: 35,
      status: "active",
      relatedProjectIds: ["sample-project"],
    },
  ];
  world.projects = [
    {
      id: "sample-project",
      name: "Example project",
      objective: "Build and test a small first version of an idea.",
      status: "building",
      progress: 35,
      tasks: [
        { id: "sample-task-1", title: "Talk to three potential users", status: "todo" },
        { id: "sample-task-2", title: "Write down the smallest useful release", status: "doing" },
      ],
      blockers: [],
      peopleIds: [],
      resources: [],
      nextAction: "Schedule three short user conversations.",
      lastTouched: now(),
    },
  ];
  world.decisions = [
    {
      id: "sample-decision",
      statement: "Test the core workflow before adding optional features.",
      why: "Early feedback will reduce the risk of building the wrong thing.",
      date: now(),
      alternatives: ["Build the full feature set first"],
      status: "active",
      projectId: "sample-project",
    },
  ];
  world.commitments = [
    {
      id: "sample-commitment",
      title: "Review interview notes",
      owner: world.profile.name,
      created: now(),
      status: "pending",
      relatedProjectId: "sample-project",
    },
  ];
  world.memories = [
    ...world.memories,
    {
      id: "sample-memory",
      kind: "preference",
      content: "Prefers a short weekly review with clear next actions.",
      source: "sample",
      confidence: "assumption",
      created: now(),
      tags: ["example"],
    },
  ];
  world.insights = [];
  return world;
}
