export type Lifecycle =
  | "idea"
  | "exploring"
  | "validating"
  | "committed"
  | "building"
  | "launched"
  | "growing"
  | "paused"
  | "abandoned";

export type MemoryKind =
  | "episodic"
  | "semantic"
  | "procedural"
  | "preference"
  | "decision"
  | "goal"
  | "relationship";

export type Confidence = "fact" | "assumption" | "inference";

export type PermissionLevel =
  | "observe"
  | "suggest"
  | "prepare"
  | "ask"
  | "execute"
  | "autonomous";

export type TaskStatus = "todo" | "doing" | "done" | "blocked";
export type GoalStatus = "active" | "paused" | "done";
export type CommitmentStatus = "pending" | "done" | "dropped";
export type DecisionStatus = "active" | "superseded" | "revisit";
export type IdeaStatus =
  | "unvalidated"
  | "exploring"
  | "validating"
  | "committed"
  | "parked";
export type InsightSeverity = "info" | "attention" | "urgent";
export type PresenceState = "idle" | "listening" | "thinking" | "speaking";
export type OrbDisplayMode =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "mission"
  | "alert";
export interface OrbStatePayload {
  mode: OrbDisplayMode;
  label?: string;
}
export const RESPONSE_STYLES = ["concise", "balanced", "detailed"] as const;
export type ResponseStyle = (typeof RESPONSE_STYLES)[number];

export const MISSION_SPECIALIST_ROLES = [
  "Analyst",
  "Strategist",
  "Skeptic",
  "Synthesizer",
] as const;
export type MissionSpecialistRole = (typeof MISSION_SPECIALIST_ROLES)[number];
export type MissionStatus = "ready" | "running" | "paused" | "completed" | "cancelled";
export type MissionStepStatus = "pending" | "running" | "completed" | "failed";

export const MODEL_PROVIDERS = ["auto", "groq", "openrouter", "nvidia", "openai", "ollama"] as const;
export type ModelProviderPreference = (typeof MODEL_PROVIDERS)[number];

export interface ModelRoutingConfig {
  provider: ModelProviderPreference;
  allowLocalFallback: boolean;
}

export const PILOT_ACTION_KINDS = [
  "world.create_task",
  "world.update_project_status",
  "world.capture_note",
  "world.schedule_decision_review",
  "draft.prepare_email",
  "mission.launch",
  "browser.open_url",
  "system.copy_snippet",
  "desktop.launch_app",
] as const;
export type PilotActionKind = (typeof PILOT_ACTION_KINDS)[number];
export type PilotRiskLevel = "low" | "medium" | "high";
export type PilotActionStatus = "pending" | "executed" | "rejected" | "failed";

export interface PilotAction {
  id: string;
  kind: PilotActionKind;
  title: string;
  summary: string;
  risk: PilotRiskLevel;
  params: Record<string, string>;
  status: PilotActionStatus;
  createdAt: string;
  resolvedAt?: string;
  result?: string;
  source?: "chat" | "pilot" | "mission";
}

export interface PilotSettings {
  enabled: boolean;
  /** Minimum risk level that requires explicit confirmation before execution. */
  confirmThreshold: PilotRiskLevel;
}

export interface SpeakerLockProfile {
  enabled: boolean;
  threshold: number;
  enrolledSamples: number;
  /** 16-band normalized acoustic fingerprint vector (device-local only). */
  vector: number[];
  enrolledAt?: string;
}

export interface MissionPlanStep {
  role: MissionSpecialistRole;
  title: string;
  instruction: string;
}

export interface MissionStep extends MissionPlanStep {
  id: string;
  status: MissionStepStatus;
  result?: string;
}

export interface Mission {
  id: string;
  title: string;
  objective: string;
  context: string;
  summary: string;
  status: MissionStatus;
  steps: MissionStep[];
  createdAt: string;
  updatedAt: string;
}

export interface Person {
  id: string;
  name: string;
  role?: string;
  notes?: string;
  email?: string;
}

export interface Goal {
  id: string;
  title: string;
  why?: string;
  priority: 1 | 2 | 3;
  deadline?: string;
  progress: number;
  status: GoalStatus;
  relatedProjectIds: string[];
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  due?: string;
}

export interface Project {
  id: string;
  name: string;
  objective: string;
  status: Lifecycle;
  progress: number;
  tasks: Task[];
  blockers: string[];
  peopleIds: string[];
  resources: string[];
  deadline?: string;
  nextAction?: string;
  repo?: string;
  lastTouched?: string;
  notes?: string;
}

export interface Decision {
  id: string;
  statement: string;
  why: string;
  date: string;
  alternatives: string[];
  supersedes?: string;
  status: DecisionStatus;
  projectId?: string;
  reviewAt?: string;
  outcome?: string;
  reviewedAt?: string;
}

export interface Commitment {
  id: string;
  title: string;
  owner: string;
  created: string;
  due?: string;
  status: CommitmentStatus;
  relatedProjectId?: string;
  relatedPersonId?: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  context?: string;
  relatedProjectIds: string[];
  potentialValue?: string;
  status: IdeaStatus;
  created: string;
}

export interface MemoryItem {
  id: string;
  kind: MemoryKind;
  content: string;
  source: string;
  confidence: Confidence;
  created: string;
  tags: string[];
}

export interface Insight {
  id: string;
  title: string;
  body: string;
  severity: InsightSeverity;
  created: string;
  dismissed?: boolean;
  href?: string;
  draftId?: string;
  /** Present when this insight is a gated mutation waiting on approval
   * (policy for this category was below "execute"). `pendingKind` names
   * which MutationPayload bucket it came from; `pendingPayload` is the
   * single item, ready to be re-applied verbatim via applyPending(). */
  pendingKind?: keyof MutationPayload;
  pendingPayload?: unknown;
}

export interface Draft {
  id: string;
  title: string;
  body: string;
  kind: "message" | "plan" | "tasklist" | "email";
  created: string;
  /** Only present when kind === "email" — who it's addressed to. */
  to?: string;
  /** Only present when kind === "email" — the email subject line (body is the message text). */
  subject?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created: string;
  mutations?: AppliedMutation[];
  draft?: Draft;
  pilotActionIds?: string[];
}

export interface AppliedMutation {
  kind:
    | "memory"
    | "decision"
    | "commitment"
    | "idea"
    | "project"
    | "goal"
    | "insight"
    | "profile"
    | "draft";
  label: string;
}

export interface UserProfile {
  name: string;
  role: string;
  workingStyle: string;
  responseStyle: ResponseStyle;
  principles: string[];
  strengths: string[];
  weaknesses: string[];
  currentFocus?: string;
}

export interface PermissionPolicy {
  memoryExtract: PermissionLevel;
  decisions: PermissionLevel;
  commitments: PermissionLevel;
  ideas: PermissionLevel;
  projectUpdate: PermissionLevel;
  goalUpdate: PermissionLevel;
  profileUpdate: PermissionLevel;
  drafts: PermissionLevel;
  emailSend: PermissionLevel;
}

export interface CompanionWorld {
  onboarded: boolean;
  profile: UserProfile;
  goals: Goal[];
  projects: Project[];
  people: Person[];
  decisions: Decision[];
  commitments: Commitment[];
  ideas: Idea[];
  memories: MemoryItem[];
  messages: ChatMessage[];
  insights: Insight[];
  drafts: Draft[];
  missions: Mission[];
  activityLog?: ActivityEntry[];
  policy: PermissionPolicy;
  voiceEnabled: boolean;
  /** Device-local opt-in. Never sync microphone activation across devices. */
  alwaysListening: boolean;
  ambientModeEnabled: boolean;
  launchOnStartup: boolean;
  screenContextEnabled: boolean;
  localFileAccessEnabled: boolean;
  /**
   * Desktop-only, opt-in (default off). When true, the Electron shell polls
   * the OS for the foreground app name and system idle time (never window
   * contents, never a screenshot) so ambient-context.ts can notice things
   * like "stuck in the same app a long time, off-focus" without anything
   * being written to memory or synced to the server — see
   * window-awareness.ts, which keeps this signal purely client-side and
   * ephemeral. Device-local like screenContextEnabled; excluded from sync
   * in toSyncedWorld().
   */
  activeWindowAwarenessEnabled: boolean;
  ambientNudgesEnabled: boolean;
  tabIdlePromptsEnabled: boolean;
  researchWatches: ResearchWatch[];
  createdAt: string;
  /**
   * Set once a day by the diagnostics cron (see
   * server/routes/cron/diagnostics.get.ts + daily-brief.ts): a short ranked
   * summary across commitments/blockers/insights/next-actions, so Command
   * has something richer to show than "Chief noticed something" the moment
   * you open the app. Regenerated (not appended to) each day it runs.
   */
  dailyBrief?: DailyBrief;
  /** Multi-provider model routing preference (API keys stay server-side). */
  modelRouting: ModelRoutingConfig;
  /** Permissioned Pilot Mode action queue and execution log. */
  pilotActions: PilotAction[];
  pilotSettings: PilotSettings;
  /** Device-local acoustic voiceprint lock (never synced to server). */
  speakerLock: SpeakerLockProfile;
  /** Device-local full-duplex voice barge-in toggle (never synced to server). */
  fullDuplexEnabled: boolean;
}

export interface DailyBriefLine {
  /** Which part of the world this line came from, for icon/grouping in the UI. */
  kind: "commitment" | "blocker" | "insight" | "next-action" | "portfolio";
  text: string;
  href?: string;
}

export interface DailyBrief {
  date: string;
  headline: string;
  lines: DailyBriefLine[];
  created: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  url: string;
  summary: string;
  source: string;
  discoveredAt: string;
  publishedAt?: string;
}

export interface ResearchWatch {
  id: string;
  name: string;
  topic?: string;
  feedUrl?: string;
  enabled: boolean;
  createdAt: string;
  lastRunDate?: string;
  lastCheckedAt?: string;
  lastError?: string;
  seenUrls?: string[];
  items: ResearchItem[];
}

export interface MutationSnapshot {
  goals?: Goal[];
  projects?: Project[];
  decisions?: Decision[];
  commitments?: Commitment[];
  ideas?: Idea[];
  memories?: MemoryItem[];
  insights?: Insight[];
  drafts?: Draft[];
  profile?: UserProfile;
}

export interface ActivityEntry {
  id: string;
  created: string;
  summary: string;
  before: MutationSnapshot;
  after: MutationSnapshot;
  undoneAt?: string;
}

export interface MutationPayload {
  memories?: Array<{
    kind: MemoryKind;
    content: string;
    confidence?: Confidence;
    tags?: string[];
  }>;
  decisions?: Array<{
    statement: string;
    why: string;
    alternatives?: string[];
    projectId?: string;
    status?: DecisionStatus;
  }>;
  commitments?: Array<{
    title: string;
    due?: string;
    relatedProjectId?: string;
    relatedPersonId?: string;
    status?: CommitmentStatus;
  }>;
  ideas?: Array<{
    title: string;
    description: string;
    context?: string;
    relatedProjectIds?: string[];
    potentialValue?: string;
    status?: IdeaStatus;
  }>;
  projectUpdates?: Array<{
    id?: string;
    name?: string;
    objective?: string;
    status?: Lifecycle;
    progress?: number;
    nextAction?: string;
    blockers?: string[];
    notes?: string;
    addTask?: { title: string; status?: TaskStatus };
  }>;
  goalUpdates?: Array<{
    id?: string;
    title?: string;
    why?: string;
    priority?: 1 | 2 | 3;
    progress?: number;
    status?: GoalStatus;
  }>;
  insights?: Array<{
    title: string;
    body: string;
    severity?: InsightSeverity;
  }>;
  profileUpdates?: Partial<Pick<UserProfile, "workingStyle" | "currentFocus">> & {
    addPrinciple?: string;
    addStrength?: string;
  };
  draft?: {
    title: string;
    body: string;
    kind: "message" | "plan" | "tasklist";
  };
  /**
   * Propose an email to send. Applying this mutation only creates a Draft
   * (kind "email") in world.drafts, gated by policy.emailSend like anything
   * else below "execute" — it never sends anything by itself. The actual
   * send is always a separate, explicit button press from the Drafts tab
   * (src/components/memory/memory-page.tsx), regardless of policy level.
   * That's a deliberate extra safety gate beyond the normal permission
   * ladder: unlike a memory or a decision, a sent email can't be undone and
   * reaches someone else.
   */
  emailDrafts?: Array<{
    to: string;
    subject: string;
    body: string;
  }>;
  /** Optional Pilot Mode actions proposed by Chief (always gated through the Pilot queue). */
  pilotActions?: Array<{
    kind: PilotActionKind;
    title: string;
    summary: string;
    params?: Record<string, string>;
  }>;
}

export interface CompanionReply {
  reply: string;
  spoken?: string;
  mutations?: MutationPayload;
}

export const LIFECYCLE_ORDER: Lifecycle[] = [
  "idea",
  "exploring",
  "validating",
  "committed",
  "building",
  "launched",
  "growing",
  "paused",
  "abandoned",
];

export const PERMISSION_ORDER: PermissionLevel[] = [
  "observe",
  "suggest",
  "prepare",
  "ask",
  "execute",
  "autonomous",
];