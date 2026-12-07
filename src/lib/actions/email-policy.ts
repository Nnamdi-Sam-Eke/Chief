import { permissionAtLeast } from "../companion/policy.ts";
import { PERMISSION_ORDER, type PermissionLevel } from "../companion/types.ts";

export type SavedEmailDraftSubmission = {
  draftId: string;
  to: string;
  subject: string;
  body: string;
};

type AuthorizationResult = { allowed: true } | { allowed: false; reason: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseWorld(value: unknown): Record<string, unknown> | null {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return isRecord(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return isRecord(value) ? value : null;
}

function isPermissionLevel(value: unknown): value is PermissionLevel {
  return typeof value === "string" && PERMISSION_ORDER.includes(value as PermissionLevel);
}

export function authorizeSavedEmailDraft(
  worldValue: unknown,
  submissionValue: unknown,
): AuthorizationResult {
  if (
    !isRecord(submissionValue) ||
    typeof submissionValue.draftId !== "string" ||
    typeof submissionValue.to !== "string" ||
    typeof submissionValue.subject !== "string" ||
    typeof submissionValue.body !== "string"
  ) {
    return { allowed: false, reason: "The email draft has invalid or oversized fields." };
  }
  const submission: SavedEmailDraftSubmission = {
    draftId: submissionValue.draftId,
    to: submissionValue.to,
    subject: submissionValue.subject,
    body: submissionValue.body,
  };

  const world = parseWorld(worldValue);
  if (!world) {
    return { allowed: false, reason: "Chief couldn't verify the saved draft. Sync and try again." };
  }

  const policy = isRecord(world.policy) ? world.policy : null;
  const emailPermission = policy?.emailSend;
  if (
    !isPermissionLevel(emailPermission) ||
    !permissionAtLeast(emailPermission, "prepare")
  ) {
    return { allowed: false, reason: "Email sending is disabled by your current permission setting." };
  }

  if (
    !submission.draftId.trim() ||
    submission.to.length > 320 ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(submission.to.trim()) ||
    submission.subject.length > 998 ||
    /[\r\n]/.test(submission.subject) ||
    !submission.body.trim() ||
    submission.body.length > 50_000
  ) {
    return { allowed: false, reason: "The email draft has invalid or oversized fields." };
  }

  const drafts = Array.isArray(world.drafts) ? world.drafts : [];
  const draft = drafts.find(
    (item) => isRecord(item) && item.id === submission.draftId && item.kind === "email",
  );
  if (!isRecord(draft)) {
    return { allowed: false, reason: "That email draft is no longer saved in this workspace." };
  }

  const savedSubject =
    typeof draft.subject === "string" && draft.subject.trim()
      ? draft.subject.trim()
      : typeof draft.title === "string"
        ? draft.title.trim()
        : "";
  if (
    typeof draft.to !== "string" ||
    typeof draft.body !== "string" ||
    draft.to.trim() !== submission.to.trim() ||
    savedSubject !== submission.subject.trim() ||
    draft.body !== submission.body
  ) {
    return { allowed: false, reason: "The email no longer matches the saved draft." };
  }

  return { allowed: true };
}
