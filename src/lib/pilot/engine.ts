import { uid } from "@/lib/utils";
import type {
  PilotAction,
  PilotActionKind,
  PilotRiskLevel,
} from "@/lib/companion/types";
import type { CompanionStore } from "@/lib/companion/store";

const RISK_ORDER: PilotRiskLevel[] = ["low", "medium", "high"];

export const PILOT_KIND_META: Record<
  PilotActionKind,
  { label: string; defaultRisk: PilotRiskLevel; description: string }
> = {
  "world.create_task": {
    label: "Create task",
    defaultRisk: "low",
    description: "Adds a task to one of your active projects.",
  },
  "world.update_project_status": {
    label: "Update project",
    defaultRisk: "low",
    description: "Updates a project's status or next action.",
  },
  "world.capture_note": {
    label: "Save memory",
    defaultRisk: "low",
    description: "Records a durable fact or note in Memory.",
  },
  "world.schedule_decision_review": {
    label: "Schedule review",
    defaultRisk: "low",
    description: "Sets a review date on an existing decision.",
  },
  "draft.prepare_email": {
    label: "Draft email",
    defaultRisk: "medium",
    description: "Creates an email draft in Memory → Drafts (never auto-sends).",
  },
  "mission.launch": {
    label: "Launch mission",
    defaultRisk: "medium",
    description: "Starts a parallel specialist mission on the Mission Desk.",
  },
  "browser.open_url": {
    label: "Open URL",
    defaultRisk: "medium",
    description: "Opens a verified http(s) link after confirmation.",
  },
  "system.copy_snippet": {
    label: "Copy snippet",
    defaultRisk: "low",
    description: "Copies a prepared text or command snippet to your clipboard.",
  },
  "desktop.launch_app": {
    label: "Desktop command",
    defaultRisk: "high",
    description: "Requests an Electron desktop shell action or prepares a local launcher command.",
  },
};

export function riskRequiresConfirmation(risk: PilotRiskLevel, threshold: PilotRiskLevel): boolean {
  return RISK_ORDER.indexOf(risk) >= RISK_ORDER.indexOf(threshold);
}

/** Validates external URLs strictly to http(s) so javascript:/data:/file: can never execute. */
export function validateSafeHttpUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function createPilotAction(input: {
  kind: PilotActionKind;
  title: string;
  summary: string;
  params?: Record<string, string>;
  source?: PilotAction["source"];
}): PilotAction {
  const meta = PILOT_KIND_META[input.kind];
  const sanitizedParams: Record<string, string> = {};
  if (input.params) {
    for (const [k, v] of Object.entries(input.params)) {
      if (typeof v === "string") sanitizedParams[k] = v.slice(0, 2000);
    }
  }
  return {
    id: uid("pilot"),
    kind: input.kind,
    title: input.title.trim().slice(0, 140),
    summary: input.summary.trim().slice(0, 400),
    risk: meta.defaultRisk,
    params: sanitizedParams,
    status: "pending",
    createdAt: new Date().toISOString(),
    source: input.source ?? "pilot",
  };
}

export async function executePilotAction(
  action: PilotAction,
  store: CompanionStore,
): Promise<{ ok: boolean; message: string }> {
  const p = action.params;
  switch (action.kind) {
    case "world.create_task": {
      const taskTitle = (p.title || action.title).trim();
      const project =
        store.projects.find((item) => item.id === p.projectId) ??
        store.projects.find((item) =>
          p.projectName ? item.name.toLowerCase().includes(p.projectName.toLowerCase()) : false,
        ) ??
        store.projects[0];
      if (!project) {
        return { ok: false, message: "No project available to attach this task to." };
      }
      store.upsertProject({
        ...project,
        tasks: [...project.tasks, { id: uid("task"), title: taskTitle, status: "todo" }],
        lastTouched: new Date().toISOString(),
      });
      return { ok: true, message: `Added task "${taskTitle}" to ${project.name}.` };
    }
    case "world.update_project_status": {
      const project =
        store.projects.find((item) => item.id === p.projectId) ??
        store.projects[0];
      if (!project) return { ok: false, message: "Project not found." };
      store.upsertProject({
        ...project,
        nextAction: p.nextAction?.trim() || project.nextAction,
        status: (p.status as typeof project.status) || project.status,
        lastTouched: new Date().toISOString(),
      });
      return { ok: true, message: `Updated ${project.name}.` };
    }
    case "world.capture_note": {
      const content = (p.content || action.summary || action.title).trim();
      store.addMemory({
        kind: "semantic",
        content,
        source: "pilot",
        confidence: "fact",
        tags: ["pilot"],
      });
      return { ok: true, message: "Saved note to Memory." };
    }
    case "world.schedule_decision_review": {
      const decision =
        store.decisions.find((d) => d.id === p.decisionId) ?? store.decisions[0];
      if (!decision) return { ok: false, message: "Decision not found." };
      const reviewAt = p.reviewAt || new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
      store.upsertDecision({ ...decision, reviewAt, status: "revisit" });
      return { ok: true, message: `Scheduled review on ${reviewAt}.` };
    }
    case "draft.prepare_email": {
      const to = (p.to || "").trim();
      const subject = (p.subject || action.title).trim();
      const body = (p.body || action.summary).trim();
      store.ingestReply(
        `Pilot action: prepare email draft`,
        `Prepared an email draft to ${to || "unspecified recipient"} in Memory → Drafts.`,
        {
          emailDrafts: [{ to, subject, body }],
        },
      );
      return { ok: true, message: "Email draft created in Memory → Drafts (review before sending)." };
    }
    case "mission.launch": {
      const objective = (p.objective || action.title).trim();
      return {
        ok: true,
        message: `Ready to launch mission: "${objective}". Open Mission Desk to monitor progress.`,
      };
    }
    case "browser.open_url": {
      const safeUrl = validateSafeHttpUrl(p.url || "");
      if (!safeUrl) {
        return { ok: false, message: "Blocked unsafe URL. Only http(s) links are allowed." };
      }
      // Use a temporary anchor click with rel="noopener noreferrer" instead of window.open
      const a = document.createElement("a");
      a.href = safeUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return { ok: true, message: `Opened ${safeUrl}` };
    }
    case "system.copy_snippet": {
      const text = (p.snippet || p.content || action.summary).trim();
      if (!navigator.clipboard) {
        return { ok: false, message: "Clipboard API unavailable in this browser." };
      }
      await navigator.clipboard.writeText(text);
      return { ok: true, message: "Copied snippet to clipboard." };
    }
    case "desktop.launch_app": {
      const target = (p.target || p.app || action.title).trim();
      if (window.chief && p.url) {
        const safeUrl = validateSafeHttpUrl(p.url);
        if (safeUrl) {
          window.chief.openExternal(safeUrl);
          return { ok: true, message: `Opened ${safeUrl} via desktop shell.` };
        }
      }
      if (window.chief?.launchApp && target) {
        const launch = await window.chief.launchApp(target);
        if (launch.ok) {
          return { ok: true, message: launch.message || `Launched ${target}.` };
        }
        return {
          ok: false,
          message:
            launch.error ||
            `"${target}" isn't in your desktop allowlist. Update Desktop Hands in Settings.`,
        };
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(target).catch(() => undefined);
      }
      return {
        ok: true,
        message: window.chief
          ? `Prepared desktop action "${target}".`
          : `Browser sandbox cannot launch OS apps directly — copied "${target}" to clipboard.`,
      };
    }
    default:
      return { ok: false, message: "Unsupported Pilot action kind." };
  }
}
