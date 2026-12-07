import type { Commitment, Decision, Goal, Project } from "./types.ts";

type ProjectReportWorld = {
  projects: Project[];
  goals: Goal[];
  decisions: Decision[];
  commitments: Commitment[];
};

export type ProjectReport = {
  filename: string;
  markdown: string;
};

function reportDate(value?: string): string {
  if (!value) return "not set";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function bulletLines(items: string[], empty: string): string[] {
  return items.length ? items.map((item) => `- ${item}`) : [`- ${empty}`];
}

function slug(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "project"
  );
}

export function buildProjectReport(
  world: ProjectReportWorld,
  projectId: string,
  generatedAt = new Date(),
): ProjectReport | null {
  const project = world.projects.find((item) => item.id === projectId);
  if (!project) return null;

  const tasks = Array.isArray(project.tasks) ? project.tasks : [];
  const blockers = Array.isArray(project.blockers) ? project.blockers : [];
  const relatedGoals = world.goals.filter((goal) =>
    goal.relatedProjectIds.includes(project.id),
  );
  const decisions = world.decisions.filter((decision) => decision.projectId === project.id);
  const commitments = world.commitments.filter(
    (commitment) => commitment.relatedProjectId === project.id,
  );
  const openTasks = tasks.filter((task) => task.status !== "done");
  const doneTasks = tasks.filter((task) => task.status === "done");

  const sections = [
    `# Project status: ${project.name}`,
    `Generated: ${generatedAt.toISOString()}`,
    "",
    "> Based on Chief workspace data; connected external sources are not included.",
    "",
    "## Executive summary",
    `- Status: ${project.status}`,
    `- Progress: ${project.progress}%`,
    `- Objective: ${project.objective || "not set"}`,
    `- Last touched: ${reportDate(project.lastTouched)}`,
    `- Deadline: ${reportDate(project.deadline)}`,
    `- Next action: ${project.nextAction || "not set"}`,
    "",
    "## Blockers",
    ...bulletLines(blockers, "None recorded."),
    "",
    "## Tasks",
    `- ${openTasks.length} open, ${doneTasks.length} complete`,
    ...bulletLines(
      tasks.map((task) => `[${task.status}] ${task.title}${task.due ? ` (due ${reportDate(task.due)})` : ""}`),
      "No tasks recorded.",
    ),
    "",
    "## Related goals",
    ...bulletLines(
      relatedGoals.map((goal) => `${goal.title} (${goal.status}, ${goal.progress}%)`),
      "None linked.",
    ),
    "",
    "## Decisions",
    ...bulletLines(
      decisions.map(
        (decision) =>
          `${decision.statement} (${decision.status}) — ${decision.why || "No rationale recorded."}` +
          (decision.outcome ? ` Outcome: ${decision.outcome}` : "") +
          (decision.reviewAt ? ` Review date: ${decision.reviewAt}` : ""),
      ),
      "None recorded.",
    ),
    "",
    "## Commitments",
    ...bulletLines(
      commitments.map(
        (commitment) =>
          `${commitment.title} (${commitment.status}${commitment.due ? `, due ${reportDate(commitment.due)}` : ""})`,
      ),
      "None linked.",
    ),
  ];

  return {
    filename: `${slug(project.name)}-status-report.md`,
    markdown: sections.join("\n"),
  };
}
