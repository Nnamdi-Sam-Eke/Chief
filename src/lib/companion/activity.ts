import type {
  ActivityEntry,
  AppliedMutation,
  CompanionWorld,
  MutationSnapshot,
} from "./types.ts";

type SnapshotKey = keyof MutationSnapshot;

const BUCKET_BY_KIND: Record<AppliedMutation["kind"], SnapshotKey> = {
  memory: "memories",
  decision: "decisions",
  commitment: "commitments",
  idea: "ideas",
  project: "projects",
  goal: "goals",
  insight: "insights",
  profile: "profile",
  draft: "drafts",
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function snapshot(
  world: CompanionWorld,
  keys: Set<SnapshotKey>,
): MutationSnapshot {
  const result: MutationSnapshot = {};
  for (const key of keys) {
    Object.assign(result, { [key]: clone(world[key]) });
  }
  return result;
}

export function createActivityEntry(
  before: CompanionWorld,
  after: CompanionWorld,
  applied: AppliedMutation[],
  id: string,
  created: string,
): ActivityEntry | null {
  if (applied.length === 0) return null;
  const keys = new Set<SnapshotKey>(["insights"]);
  for (const mutation of applied) keys.add(BUCKET_BY_KIND[mutation.kind]);
  return {
    id,
    created,
    summary: applied.map((mutation) => `${mutation.kind}: ${mutation.label}`).join("; "),
    before: snapshot(before, keys),
    after: snapshot(after, keys),
  };
}

export function undoActivityEntry(
  world: CompanionWorld,
  entry: ActivityEntry,
  undoneAt: string,
): CompanionWorld | null {
  if (entry.undoneAt) return null;
  for (const key of Object.keys(entry.after) as SnapshotKey[]) {
    if (JSON.stringify(world[key]) !== JSON.stringify(entry.after[key])) return null;
  }
  return {
    ...world,
    ...clone(entry.before),
    activityLog: (world.activityLog ?? []).map((item) =>
      item.id === entry.id ? { ...item, undoneAt } : item,
    ),
  };
}
