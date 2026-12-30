import { askChief } from "@/lib/ai/ask";
import { getGitHubCiLogs } from "@/lib/connectors/actions";
import { getConnectorSignals } from "@/lib/connectors/signals";
import { useCompanion } from "@/lib/companion/store";
import { useProactiveStore } from "@/lib/companion/proactive-store";
import { isElectronRuntime } from "@/lib/electron-bridge";
import { buildWorldIndex, searchSemanticIndex } from "@/lib/memory/semantic-index";

export type PlaybookStepStatus = "pending" | "running" | "done" | "skipped" | "error";

export interface PlaybookStepResult {
  label: string;
  status: PlaybookStepStatus;
  detail?: string;
}

export interface PlaybookDefinition {
  id: string;
  name: string;
  description: string;
  steps: string[];
  customPrompt?: string;
}

export const BUILTIN_PLAYBOOKS: PlaybookDefinition[] = [
  {
    id: "prep-next-meeting",
    name: "Prep my next meeting",
    description: "Checks Calendar, recalls matching commitments/decisions, and writes a 3-bullet prep brief.",
    steps: ["Check upcoming calendar & connectors", "Recall related memory & commitments", "Ask Chief for prep brief"],
  },
  {
    id: "triage-ci",
    name: "Triage failing CI & repo",
    description: "Pulls real GitHub Actions failure details, pairs with active blockers, and proposes next steps.",
    steps: ["Inspect GitHub CI failure logs", "Check active project blockers", "Generate triage brief in Talk"],
  },
  {
    id: "daily-launch-check",
    name: "Daily launch check",
    description: "Refreshes connectors, summarizes overdue commitments, scans workspace files (Electron), and drafts checklist.",
    steps: ["Refresh live connectors", "Gather due commitments & blockers", "Scan approved workspace files", "Draft combined checklist"],
  },
  {
    id: "verify-workspace",
    name: "Build & verify workspace",
    description: "Runs allowlisted git status, git diff --stat, and summarizes what changed (Electron).",
    steps: ["Run git status", "Run git diff --stat", "Summarize workspace state"],
  },
];

const CUSTOM_PLAYBOOKS_KEY = "chief:custom-playbooks-v1";

export function loadCustomPlaybooks(): PlaybookDefinition[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_PLAYBOOKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PlaybookDefinition[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomPlaybooks(playbooks: PlaybookDefinition[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOM_PLAYBOOKS_KEY, JSON.stringify(playbooks));
  } catch {
    // ignore
  }
}

export async function runPlaybook(
  playbook: PlaybookDefinition,
  onProgress: (steps: PlaybookStepResult[]) => void,
): Promise<{ ok: boolean; summary: string }> {
  const state: PlaybookStepResult[] = playbook.steps.map((label) => ({
    label,
    status: "pending",
  }));
  const update = (idx: number, status: PlaybookStepStatus, detail?: string) => {
    state[idx] = { ...state[idx], status, detail };
    onProgress([...state]);
  };

  onProgress([...state]);

  if (playbook.customPrompt) {
    update(0, "running");
    const res = await askChief(playbook.customPrompt, { speak: false });
    update(0, res.ok ? "done" : "error", res.ok ? "Sent to Talk." : res.error);
    return { ok: res.ok, summary: res.ok ? "Custom playbook completed." : res.error };
  }

  if (playbook.id === "prep-next-meeting") {
    update(0, "running");
    let meetingSummary = "No imminent meeting found.";
    try {
      const sig = await getConnectorSignals();
      useProactiveStore.getState().setSignals(sig.connectors, sig.nudges);
      const cal = sig.nudges.find((n) => n.source === "google_calendar");
      meetingSummary = cal ? `${cal.title} (${cal.detail})` : sig.connectors.find((c) => c.id === "google_calendar")?.summary ?? meetingSummary;
      update(0, "done", meetingSummary);
    } catch (err) {
      update(0, "error", err instanceof Error ? err.message : "Could not check calendar.");
    }

    update(1, "running");
    const world = useCompanion.getState();
    const hits = searchSemanticIndex(buildWorldIndex(world), meetingSummary, { limit: 5 });
    update(1, "done", `${hits.length} matching item${hits.length === 1 ? "" : "s"} recalled.`);

    update(2, "running");
    const context = hits.map((h) => `- [${h.source}] ${h.title}: ${h.snippet}`).join("\n");
    const res = await askChief(
      `Run playbook "Prep my next meeting".\nCalendar signal: ${meetingSummary}\nRelated recall:\n${context || "(none)"}\nGive a sharp 3-bullet prep brief and propose any Pilot follow-up cards if helpful.`,
      { speak: false },
    );
    update(2, res.ok ? "done" : "error", res.ok ? "Prep brief ready in Talk." : res.error);
    return { ok: res.ok, summary: res.ok ? "Prep brief generated in Talk." : res.error };
  }

  if (playbook.id === "triage-ci") {
    update(0, "running");
    let ciSummary = "No CI log available.";
    try {
      const ci = await getGitHubCiLogs();
      if (!ci.ok) {
        update(0, "skipped", ci.error);
        ciSummary = ci.error;
      } else if (!ci.found) {
        update(0, "done", ci.message);
        ciSummary = ci.message;
      } else {
        ciSummary = `${ci.name} failed on ${ci.branch}. Steps: ${ci.failedSteps.join(" | ") || "unknown"}`;
        update(0, "done", ciSummary);
      }
    } catch (err) {
      ciSummary = err instanceof Error ? err.message : "GitHub check failed.";
      update(0, "error", ciSummary);
    }

    update(1, "running");
    const blockers = useCompanion
      .getState()
      .projects.flatMap((p) => p.blockers.map((b) => `${p.name}: ${b}`));
    update(1, "done", `${blockers.length} active blocker${blockers.length === 1 ? "" : "s"}.`);

    update(2, "running");
    const res = await askChief(
      `Run playbook "Triage failing CI & repo".\nGitHub CI: ${ciSummary}\nBlockers: ${blockers.join("; ") || "none"}\nDiagnose what to inspect first and propose a Pilot investigation card or draft issue.`,
      { speak: false },
    );
    update(2, res.ok ? "done" : "error", res.ok ? "Triage ready in Talk." : res.error);
    return { ok: res.ok, summary: res.ok ? "CI triage ready in Talk." : res.error };
  }

  if (playbook.id === "daily-launch-check") {
    update(0, "running");
    let connSummary = "";
    try {
      const sig = await getConnectorSignals();
      useProactiveStore.getState().setSignals(sig.connectors, sig.nudges);
      connSummary = sig.nudges.map((n) => n.title).join("; ") || "No urgent connector alerts.";
      update(0, "done", connSummary);
    } catch (err) {
      connSummary = err instanceof Error ? err.message : "Connector check failed.";
      update(0, "error", connSummary);
    }

    update(1, "running");
    const pending = useCompanion.getState().commitments.filter((c) => c.status === "pending");
    update(1, "done", `${pending.length} pending commitment${pending.length === 1 ? "" : "s"}.`);

    update(2, "running");
    let fileSummary = "No workspace folder scanned (browser mode).";
    if (isElectronRuntime() && window.chief?.listWorkspaceFiles) {
      const list = await window.chief.listWorkspaceFiles();
      if (list.ok && list.files) {
        const keyFiles = list.files.filter((f) => /launch|readme|todo|changelog|plan/i.test(f)).slice(0, 8);
        fileSummary = keyFiles.length ? `Key files: ${keyFiles.join(", ")}` : `${list.files.length} files indexed.`;
        update(2, "done", fileSummary);
      } else {
        fileSummary = list.error || "No workspace folder granted.";
        update(2, "skipped", fileSummary);
      }
    } else {
      update(2, "skipped", fileSummary);
    }

    update(3, "running");
    const res = await askChief(
      `Run playbook "Daily launch check".\nConnectors: ${connSummary}\nPending commitments: ${pending.slice(0, 8).map((c) => c.title).join("; ") || "none"}\nWorkspace files: ${fileSummary}\nProduce one tight checklist draft for today.`,
      { speak: false },
    );
    update(3, res.ok ? "done" : "error", res.ok ? "Checklist ready in Talk." : res.error);
    return { ok: res.ok, summary: res.ok ? "Daily launch checklist ready in Talk." : res.error };
  }

  // verify-workspace
  update(0, "running");
  let statusOut = "";
  let diffOut = "";
  if (isElectronRuntime() && window.chief?.runWorkspaceCommand) {
    const s = await window.chief.runWorkspaceCommand("git-status");
    statusOut = s.ok ? s.output || "(clean)" : s.error || "unavailable";
    update(0, s.ok ? "done" : "error", statusOut.slice(0, 120));

    update(1, "running");
    const d = await window.chief.runWorkspaceCommand("git-diff");
    diffOut = d.ok ? d.output || "(no changes)" : d.error || "unavailable";
    update(1, d.ok ? "done" : "error", diffOut.slice(0, 120));
  } else {
    statusOut = "Electron desktop shell required.";
    diffOut = "Electron desktop shell required.";
    update(0, "skipped", statusOut);
    update(1, "skipped", diffOut);
  }

  update(2, "running");
  const res = await askChief(
    `Run playbook "Build & verify workspace".\ngit status:\n${statusOut}\ngit diff --stat:\n${diffOut}\nSummarize what changed and recommend the next verification step.`,
    { speak: false },
  );
  update(2, res.ok ? "done" : "error", res.ok ? "Summary ready in Talk." : res.error);
  return { ok: res.ok, summary: res.ok ? "Workspace summary ready in Talk." : res.error };
}
