import type { ActivityEntry, CompanionWorld, MutationSnapshot } from "./types";

export const WORLD_EXPORT_FORMAT = "chief-world";
export const WORLD_EXPORT_VERSION = 1;

type WorldExport = {
  format: typeof WORLD_EXPORT_FORMAT;
  version: typeof WORLD_EXPORT_VERSION;
  exportedAt: string;
  world: CompanionWorld;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const SNAPSHOT_ARRAY_KEYS = [
  "goals",
  "projects",
  "decisions",
  "commitments",
  "ideas",
  "memories",
  "insights",
  "drafts",
] as const;

function isMutationSnapshot(value: unknown): value is MutationSnapshot {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([key, item]) => {
    if (key === "profile") return isRecord(item);
    if (!(SNAPSHOT_ARRAY_KEYS as readonly string[]).includes(key)) return false;
    return Array.isArray(item) && item.every(isRecord);
  });
}

function isActivityEntry(value: unknown): value is ActivityEntry {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.created === "string" &&
    typeof value.summary === "string" &&
    (value.undoneAt === undefined || typeof value.undoneAt === "string") &&
    isMutationSnapshot(value.before) &&
    isMutationSnapshot(value.after)
  );
}

export function encodeWorldExport(
  world: CompanionWorld,
  exportedAt = new Date().toISOString(),
): string {
  const data: WorldExport = {
    format: WORLD_EXPORT_FORMAT,
    version: WORLD_EXPORT_VERSION,
    exportedAt,
    world,
  };
  return JSON.stringify(data, null, 2);
}

export function decodeWorldExport(text: string): Partial<CompanionWorld> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This file is not valid JSON.");
  }
  if (!isRecord(parsed)) throw new Error("This file does not contain a Chief workspace.");

  let candidate: unknown = parsed;
  if ("format" in parsed || "version" in parsed || "world" in parsed) {
    if (parsed.format !== WORLD_EXPORT_FORMAT) {
      throw new Error("This file is not a Chief workspace export.");
    }
    if (parsed.version !== WORLD_EXPORT_VERSION) {
      throw new Error(`Unsupported Chief export version: ${String(parsed.version)}.`);
    }
    candidate = parsed.world;
  }

  if (!isRecord(candidate)) throw new Error("The exported workspace data is missing.");
  if (!isRecord(candidate.profile)) throw new Error("The export is missing profile data.");

  const requiredArrays = [
    "goals",
    "projects",
    "people",
    "decisions",
    "commitments",
    "ideas",
    "memories",
  ] as const;
  for (const key of requiredArrays) {
    if (!Array.isArray(candidate[key])) {
      throw new Error(`The export has invalid or missing "${key}" data.`);
    }
  }
  if (
    candidate.activityLog !== undefined &&
    (!Array.isArray(candidate.activityLog) ||
      !candidate.activityLog.every(isActivityEntry))
  ) {
    throw new Error('The export has invalid "activityLog" data.');
  }

  return candidate as Partial<CompanionWorld>;
}
