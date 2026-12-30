import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { uid } from "@/lib/utils";
import { deriveInsights } from "./insights";
import { applyMutations, applyPendingInsight } from "./mutations";
import { createActivityEntry, undoActivityEntry } from "./activity";
import { normalizeDecisions } from "./decision-journal";
import { normalizeResearchWatches } from "@/lib/ambient/research";
import { blankWorld, sampleWorld } from "./seed";
import { RESPONSE_STYLES } from "./types";
import { toSyncedWorldData } from "./world-sync";
import type {
  ChatMessage,
  CompanionWorld,
  Commitment,
  Decision,
  Draft,
  Goal,
  Idea,
  Insight,
  MemoryItem,
  Mission,
  ModelRoutingConfig,
  MutationPayload,
  PermissionPolicy,
  PilotAction,
  PilotSettings,
  PresenceState,
  Project,
  ResearchWatch,
  SpeakerLockProfile,
  UserProfile,
} from "./types";
import { MODEL_PROVIDERS } from "./types";
import { MAX_SAVED_MISSIONS, normalizeMissions } from "./mission-validation";

// `presence` lives alongside `_hasHydrated` here: both are transient session
// state (not part of the durable CompanionWorld), excluded from persistence
// in toPersistedWorld() below. Global rather than per-page so the wake-word
// listener and any orb display (the Talk page, and the standalone /orb route
// used by the Electron shell) all reflect the same "is Chief alive right
// now" state instead of each keeping their own out-of-sync copy.
type Hydrated = {
  _hasHydrated: boolean;
  presence: PresenceState;
  voiceInputMode: "wake-word" | "conversation" | null;
};

type Actions = {
  setHasHydrated: (v: boolean) => void;
  setPresence: (p: PresenceState) => void;
  setVoiceInputMode: (mode: Hydrated["voiceInputMode"]) => void;
  completeOnboarding: (name: string, mode: "sample" | "blank") => void;
  resetWorld: () => void;
  importWorld: (world: Partial<CompanionWorld>) => void;
  setProfile: (patch: Partial<UserProfile>) => void;
  setPolicy: (patch: Partial<PermissionPolicy>) => void;
  setVoiceEnabled: (v: boolean) => void;
  setAlwaysListening: (v: boolean) => void;
  setAmbientSettings: (patch: Partial<Pick<CompanionWorld, "ambientModeEnabled" | "launchOnStartup" | "screenContextEnabled" | "localFileAccessEnabled" | "activeWindowAwarenessEnabled" | "ambientNudgesEnabled" | "tabIdlePromptsEnabled">>) => void;
  setResearchWatches: (watches: ResearchWatch[]) => void;
  upsertMission: (mission: Mission) => void;
  addMessage: (msg: ChatMessage) => void;
  undoMutation: (id: string) => boolean;
  ingestReply: (
    userText: string,
    reply: string,
    mutations?: MutationPayload | null,
    parseFailed?: boolean,
    userMessage?: Pick<ChatMessage, "id" | "created">,
  ) => ChatMessage;
  dismissInsight: (id: string) => void;
  approveInsight: (id: string) => void;
  refreshInsights: () => void;
  upsertProject: (project: Project) => void;
  upsertGoal: (goal: Goal) => void;
  upsertIdea: (idea: Idea) => void;
  upsertDecision: (decision: Decision) => void;
  upsertCommitment: (commitment: Commitment) => void;
  addMemory: (memory: Omit<MemoryItem, "id" | "created">) => void;
  remove: (bucket: "projects" | "goals" | "ideas" | "decisions" | "commitments" | "memories" | "people" | "drafts", id: string) => void;
  capture: (kind: "idea" | "commitment" | "decision" | "memory", payload: Record<string, string>) => void;
  touchProject: (id: string) => void;
  setFocus: (focus: string) => void;
  setModelRouting: (patch: Partial<ModelRoutingConfig>) => void;
  setPilotSettings: (patch: Partial<PilotSettings>) => void;
  proposePilotAction: (action: PilotAction) => void;
  resolvePilotAction: (id: string, status: PilotAction["status"], result?: string) => void;
  clearPilotHistory: () => void;
  setSpeakerLock: (patch: Partial<SpeakerLockProfile>) => void;
  setFullDuplexEnabled: (v: boolean) => void;
};

export type CompanionStore = CompanionWorld & Hydrated & Actions;

/**
 * Strip zustand actions/hydration flags off the store, leaving CompanionWorld
 * data. Local storage persists this directly; server sync filters device-only
 * settings from it in toSyncedWorld().
 */
export function toPersistedWorld(s: CompanionStore): CompanionWorld {
  const {
    _hasHydrated: _h,
    presence: _pr,
    voiceInputMode: _vim,
    setHasHydrated: _a,
    setPresence: _sp,
    setVoiceInputMode: _svim,
    completeOnboarding: _b,
    resetWorld: _c,
    importWorld: _d,
    setProfile: _e,
    setPolicy: _f,
    setVoiceEnabled: _g,
    setAlwaysListening: _al,
    setAmbientSettings: _am,
    setResearchWatches: _research,
    upsertMission: _upsertMission,
    addMessage: _i,
    undoMutation: _undoMutation,
    ingestReply: _j,
    dismissInsight: _k,
    approveInsight: _k2,
    refreshInsights: _l,
    upsertProject: _m,
    upsertGoal: _n,
    upsertIdea: _o,
    upsertDecision: _p,
    upsertCommitment: _q,
    addMemory: _r,
    remove: _s,
    capture: _t,
    touchProject: _u,
    setFocus: _v,
    setModelRouting: _smr,
    setPilotSettings: _sps,
    proposePilotAction: _ppa,
    resolvePilotAction: _rpa,
    clearPilotHistory: _cph,
    setSpeakerLock: _ssl,
    setFullDuplexEnabled: _sfd,
    ...world
  } = s;
  return world;
}

export function toSyncedWorld(s: CompanionStore): Partial<CompanionWorld> {
  return toSyncedWorldData(toPersistedWorld(s));
}

function normalizeWorld(seed?: Partial<CompanionWorld> | null): CompanionWorld {
  const base = blankWorld("Founder");
  const value = (seed && typeof seed === "object" ? seed : {}) as Partial<CompanionWorld>;
  const profileValues = { ...base.profile, ...(value.profile ?? {}) };
  const profile = {
    ...profileValues,
    responseStyle: RESPONSE_STYLES.includes(profileValues.responseStyle)
      ? profileValues.responseStyle
      : base.profile.responseStyle,
  };
  const policy = { ...base.policy, ...(value.policy ?? {}) };

  return {
    ...base,
    ...value,
    onboarded: Boolean(value.onboarded ?? true),
    profile,
    policy,
    goals: Array.isArray(value.goals) ? (value.goals as Goal[]) : [],
    projects: Array.isArray(value.projects) ? (value.projects as Project[]) : [],
    people: Array.isArray(value.people) ? (value.people as CompanionWorld["people"]) : [],
    decisions: normalizeDecisions(value.decisions),
    commitments: Array.isArray(value.commitments) ? (value.commitments as Commitment[]) : [],
    ideas: Array.isArray(value.ideas) ? (value.ideas as Idea[]) : [],
    memories: Array.isArray(value.memories) ? (value.memories as MemoryItem[]) : [],
    messages: Array.isArray(value.messages) ? (value.messages as ChatMessage[]) : [],
    insights: Array.isArray(value.insights) ? (value.insights as Insight[]) : [],
    drafts: Array.isArray(value.drafts) ? (value.drafts as Draft[]) : [],
    missions: normalizeMissions(value.missions),
    activityLog: Array.isArray(value.activityLog) ? value.activityLog : [],
    voiceEnabled: Boolean(value.voiceEnabled),
    alwaysListening: Boolean(value.alwaysListening),
    ambientModeEnabled: Boolean(value.ambientModeEnabled ?? true),
    launchOnStartup: Boolean(value.launchOnStartup),
    screenContextEnabled: Boolean(value.screenContextEnabled),
    localFileAccessEnabled: Boolean(value.localFileAccessEnabled),
    activeWindowAwarenessEnabled: Boolean(value.activeWindowAwarenessEnabled),
    ambientNudgesEnabled: Boolean(value.ambientNudgesEnabled ?? true),
    tabIdlePromptsEnabled: Boolean(value.tabIdlePromptsEnabled),
    researchWatches: normalizeResearchWatches(value.researchWatches),
    createdAt: value.createdAt ?? base.createdAt,
    dailyBrief: value.dailyBrief,
    modelRouting: {
      provider:
        value.modelRouting?.provider && MODEL_PROVIDERS.includes(value.modelRouting.provider)
          ? value.modelRouting.provider
          : base.modelRouting.provider,
      allowLocalFallback:
        typeof value.modelRouting?.allowLocalFallback === "boolean"
          ? value.modelRouting.allowLocalFallback
          : base.modelRouting.allowLocalFallback,
    },
    pilotActions: Array.isArray(value.pilotActions) ? value.pilotActions.slice(0, 40) : [],
    pilotSettings: {
      enabled:
        typeof value.pilotSettings?.enabled === "boolean"
          ? value.pilotSettings.enabled
          : base.pilotSettings.enabled,
      confirmThreshold:
        value.pilotSettings?.confirmThreshold === "low" ||
        value.pilotSettings?.confirmThreshold === "medium" ||
        value.pilotSettings?.confirmThreshold === "high"
          ? value.pilotSettings.confirmThreshold
          : base.pilotSettings.confirmThreshold,
    },
    speakerLock: {
      enabled: Boolean(value.speakerLock?.enabled),
      threshold:
        typeof value.speakerLock?.threshold === "number" &&
        value.speakerLock.threshold >= 0.5 &&
        value.speakerLock.threshold <= 0.98
          ? value.speakerLock.threshold
          : 0.8,
      enrolledSamples:
        typeof value.speakerLock?.enrolledSamples === "number"
          ? value.speakerLock.enrolledSamples
          : 0,
      vector: Array.isArray(value.speakerLock?.vector)
        ? value.speakerLock.vector.filter((n): n is number => typeof n === "number")
        : [],
      enrolledAt: value.speakerLock?.enrolledAt,
    },
    fullDuplexEnabled: Boolean(value.fullDuplexEnabled),
  };
}

const empty = normalizeWorld(blankWorld("Founder"));
empty.onboarded = false;

function safeStorage() {
  if (typeof window === "undefined") return undefined;
  return createJSONStorage(() => localStorage);
}

export const useCompanion = create<CompanionStore>()(
  persist(
    (set, get) => ({
      ...empty,
      _hasHydrated: false,
      presence: "idle",
      voiceInputMode: null,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      setPresence: (p) => set({ presence: p }),
      setVoiceInputMode: (mode) => set({ voiceInputMode: mode }),
      completeOnboarding: (name, mode) => {
        const world = mode === "sample" ? sampleWorld(name) : blankWorld(name);
        const derived = deriveInsights(world);
        set({
          ...world,
          insights: derived.insights,
          drafts: [...derived.drafts, ...world.drafts].slice(0, 12),
          _hasHydrated: true,
        });
      },
      resetWorld: () => {
        const cleared = blankWorld(get().profile.name || "Founder");
        cleared.onboarded = false;
        set({ ...cleared, _hasHydrated: true });
      },
      importWorld: (world) =>
        set({
          ...normalizeWorld({ ...world, onboarded: true }),
          _hasHydrated: true,
        }),
      setProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),
      setPolicy: (patch) => set((s) => ({ policy: { ...s.policy, ...patch } })),
      setVoiceEnabled: (v) => set({ voiceEnabled: v }),
      setAlwaysListening: (v) => set({ alwaysListening: v }),
      setAmbientSettings: (patch) => set((s) => ({ ...s, ...patch })),
      setResearchWatches: (researchWatches) => set({ researchWatches }),
      upsertMission: (mission) =>
        set((s) => {
          const missions = [
            mission,
            ...s.missions.filter((existing) => existing.id !== mission.id),
          ];
          while (missions.length > MAX_SAVED_MISSIONS) {
            let evictIndex = -1;
            for (let index = missions.length - 1; index >= 0; index -= 1) {
              if (
                missions[index].status === "completed" ||
                missions[index].status === "cancelled"
              ) {
                evictIndex = index;
                break;
              }
            }
            if (evictIndex < 0) break;
            missions.splice(evictIndex, 1);
          }
          return { missions: normalizeMissions(missions) };
        }),
      addMessage: (msg) =>
        set((s) => ({
          messages: [...s.messages, msg].slice(-48),
        })),
      undoMutation: (id) => {
        let undone = false;
        set((s) => {
          const entry = s.activityLog?.find((item) => item.id === id);
          if (!entry) return {};
          const next = undoActivityEntry(s, entry, new Date().toISOString());
          if (!next) return {};
          undone = true;
          return next;
        });
        return undone;
      },
      ingestReply: (userText, reply, mutations, parseFailed, userMessage) => {
        const s = get();
        const stamp = new Date().toISOString();
        const userMsg: ChatMessage = {
          id: userMessage?.id ?? uid("msg"),
          role: "user",
          content: userText,
          created: userMessage?.created ?? stamp,
        };
        const { world, applied, draft } = applyMutations(s, mutations);
        const existingPilotIds = new Set((s.pilotActions ?? []).map((a) => a.id));
        const newPilotActionIds = (world.pilotActions ?? [])
          .filter((a) => !existingPilotIds.has(a.id))
          .map((a) => a.id);
        const assistant: ChatMessage = {
          id: uid("msg"),
          role: "assistant",
          content: reply,
          created: new Date().toISOString(),
          mutations: applied,
          draft,
          ...(newPilotActionIds.length > 0 ? { pilotActionIds: newPilotActionIds } : {}),
        };
        const derived = deriveInsights({ ...world, messages: [...s.messages, userMsg, assistant] });
        const appliedInsights = world.insights.filter(
          (insight) => !s.insights.some((existing) => existing.id === insight.id),
        );
        let insights = [...appliedInsights, ...derived.insights].slice(0, 24);
        if (parseFailed) {
          insights = [
            {
              id: uid("ins"),
              title: "A reply didn't parse cleanly",
              body: "Chief's last response wasn't valid structured output — nothing was silently written from it. Worth re-asking if you expected a mutation.",
              severity: "attention" as const,
              created: stamp,
            },
            ...appliedInsights,
            ...derived.insights,
          ].slice(0, 24);
        }
        const finalWorld: CompanionWorld = {
          ...world,
          messages: [...s.messages, userMsg, assistant].slice(-48),
          insights,
          drafts: [...derived.drafts, ...world.drafts].slice(0, 12),
        };
        const activity = createActivityEntry(
          s,
          finalWorld,
          applied,
          uid("change"),
          stamp,
        );
        set({
          ...world,
          messages: finalWorld.messages,
          insights,
          drafts: finalWorld.drafts,
          activityLog: activity
            ? [activity, ...(s.activityLog ?? [])].slice(0, 8)
            : s.activityLog,
        });
        return assistant;
      },
      dismissInsight: (id) =>
        set((s) => ({
          insights: s.insights.map((i) => (i.id === id ? { ...i, dismissed: true } : i)),
        })),
      approveInsight: (id) =>
        set((s) => {
          const insight = s.insights.find((i) => i.id === id);
          if (!insight || !insight.pendingKind) return {};
          const { world, applied } = applyPendingInsight(s, insight);
          const activity = createActivityEntry(
            s,
            world,
            applied,
            uid("change"),
            new Date().toISOString(),
          );
          return {
            ...world,
            activityLog: activity
              ? [activity, ...(s.activityLog ?? [])].slice(0, 8)
              : s.activityLog,
          };
        }),
      refreshInsights: () =>
        set((s) => {
          const derived = deriveInsights(s);
          return {
            insights: [
              ...s.insights.filter((insight) => insight.pendingKind),
              ...derived.insights,
            ].slice(0, 24),
            drafts: [...derived.drafts, ...s.drafts].slice(0, 12),
          };
        }),
      upsertProject: (project) =>
        set((s) => {
          const idx = s.projects.findIndex((p) => p.id === project.id);
          const projects = [...s.projects];
          if (idx >= 0) projects[idx] = project;
          else projects.unshift(project);
          return { projects };
        }),
      upsertGoal: (goal) =>
        set((s) => {
          const idx = s.goals.findIndex((p) => p.id === goal.id);
          const goals = [...s.goals];
          if (idx >= 0) goals[idx] = goal;
          else goals.unshift(goal);
          return { goals };
        }),
      upsertIdea: (idea) =>
        set((s) => {
          const idx = s.ideas.findIndex((p) => p.id === idea.id);
          const ideas = [...s.ideas];
          if (idx >= 0) ideas[idx] = idea;
          else ideas.unshift(idea);
          return { ideas };
        }),
      upsertDecision: (decision) =>
        set((s) => {
          const idx = s.decisions.findIndex((p) => p.id === decision.id);
          const decisions = [...s.decisions];
          if (idx >= 0) decisions[idx] = decision;
          else decisions.unshift(decision);
          return { decisions };
        }),
      upsertCommitment: (commitment) =>
        set((s) => {
          const idx = s.commitments.findIndex((p) => p.id === commitment.id);
          const commitments = [...s.commitments];
          if (idx >= 0) commitments[idx] = commitment;
          else commitments.unshift(commitment);
          return { commitments };
        }),
      addMemory: (memory) =>
        set((s) => ({
          memories: [
            ...s.memories,
            {
              ...memory,
              id: uid("mem"),
              created: new Date().toISOString(),
            },
          ].slice(-80),
        })),
      remove: (bucket, id) =>
        set((s) => ({
          [bucket]: (s[bucket] as Array<{ id: string }>).filter((x) => x.id !== id),
        })),
      capture: (kind, payload) => {
        const stamp = new Date().toISOString();
        const s = get();
        if (kind === "idea") {
          const idea: Idea = {
            id: uid("idea"),
            title: payload.title || "Untitled idea",
            description: payload.body || payload.title || "",
            context: payload.context,
            relatedProjectIds: [],
            status: "unvalidated",
            created: stamp,
          };
          set({ ideas: [idea, ...s.ideas] });
        } else if (kind === "commitment") {
          const c: Commitment = {
            id: uid("com"),
            title: payload.title || "Untitled commitment",
            owner: s.profile.name,
            created: stamp,
            due: payload.due || undefined,
            status: "pending",
          };
          set({ commitments: [c, ...s.commitments] });
        } else if (kind === "decision") {
          const d: Decision = {
            id: uid("dec"),
            statement: payload.title || "Decision",
            why: payload.body || "Recorded by you.",
            date: stamp,
            alternatives: payload.alternatives
              ? payload.alternatives.split(",").map((x) => x.trim()).filter(Boolean)
              : [],
            status: "active",
          };
          set({ decisions: [d, ...s.decisions] });
        } else {
          get().addMemory({
            kind: "episodic",
            content: payload.body || payload.title || "",
            source: "capture",
            confidence: "fact",
            tags: ["capture"],
          });
        }
        get().refreshInsights();
      },
      touchProject: (id) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, lastTouched: new Date().toISOString() } : p,
          ),
        })),
      setFocus: (focus) =>
        set((s) => ({ profile: { ...s.profile, currentFocus: focus } })),
      setModelRouting: (patch) =>
        set((s) => ({ modelRouting: { ...s.modelRouting, ...patch } })),
      setPilotSettings: (patch) =>
        set((s) => ({ pilotSettings: { ...s.pilotSettings, ...patch } })),
      proposePilotAction: (action) =>
        set((s) => ({ pilotActions: [action, ...(s.pilotActions ?? [])].slice(0, 40) })),
      resolvePilotAction: (id, status, result) =>
        set((s) => ({
          pilotActions: (s.pilotActions ?? []).map((item) =>
            item.id === id
              ? { ...item, status, result, resolvedAt: new Date().toISOString() }
              : item,
          ),
        })),
      clearPilotHistory: () =>
        set((s) => ({
          pilotActions: (s.pilotActions ?? []).filter((item) => item.status === "pending"),
        })),
      setSpeakerLock: (patch) =>
        set((s) => ({ speakerLock: { ...s.speakerLock, ...patch } })),
      setFullDuplexEnabled: (v) => set({ fullDuplexEnabled: v }),
    }),
    {
      name: "chief-world-v1",
      storage: safeStorage(),
      skipHydration: true,
      partialize: toPersistedWorld,
      merge: (persisted, current) => ({
        ...(current as CompanionStore),
        ...normalizeWorld({
          ...(current as CompanionWorld),
          ...((persisted as Partial<CompanionWorld>) ?? {}),
        }),
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const normalized = normalizeWorld(state as Partial<CompanionWorld>);
        Object.assign(state, normalized);
        state.setHasHydrated(true);
      },
    },
  ),
);