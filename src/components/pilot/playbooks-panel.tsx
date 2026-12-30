import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Circle, LoaderCircle, Play, Plus, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BUILTIN_PLAYBOOKS,
  loadCustomPlaybooks,
  runPlaybook,
  saveCustomPlaybooks,
  type PlaybookDefinition,
  type PlaybookStepResult,
} from "@/lib/pilot/playbooks";

export function PlaybooksPanel() {
  const navigate = useNavigate();
  const [custom, setCustom] = useState<PlaybookDefinition[]>([]);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, PlaybookStepResult[]>>({});
  const [newName, setNewName] = useState("");
  const [newPrompt, setNewPrompt] = useState("");

  useEffect(() => {
    setCustom(loadCustomPlaybooks());
  }, []);

  const allPlaybooks = [...BUILTIN_PLAYBOOKS, ...custom];

  async function launch(pb: PlaybookDefinition) {
    setRunningId(pb.id);
    try {
      const res = await runPlaybook(pb, (steps) => {
        setProgress((prev) => ({ ...prev, [pb.id]: steps }));
      });
      toast(res.summary);
    } finally {
      setRunningId(null);
    }
  }

  function addCustom() {
    if (!newName.trim() || !newPrompt.trim()) {
      toast("Add a playbook name and prompt.");
      return;
    }
    const next: PlaybookDefinition = {
      id: `pb-${Date.now()}`,
      name: newName.trim(),
      description: newPrompt.trim().slice(0, 110),
      steps: ["Run chained prompt in Talk"],
      customPrompt: newPrompt.trim(),
    };
    const updated = [...custom, next];
    setCustom(updated);
    saveCustomPlaybooks(updated);
    setNewName("");
    setNewPrompt("");
    toast("Playbook saved.");
  }

  function deleteCustom(id: string) {
    const updated = custom.filter((p) => p.id !== id);
    setCustom(updated);
    saveCustomPlaybooks(updated);
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl">Chained playbooks</h2>
          <p className="mt-1 text-sm text-muted">
            Multi-step workflows that gather context from connectors, memory, and your workspace
            folder, then hand one clear brief to Talk.
          </p>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={() => void navigate({ to: "/companion" })}>
          Open Talk
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {allPlaybooks.map((pb) => {
          const steps = progress[pb.id] ?? pb.steps.map((label) => ({ label, status: "pending" as const }));
          const isRunning = runningId === pb.id;
          return (
            <div
              key={pb.id}
              className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-border p-3.5"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{pb.name}</div>
                    <p className="mt-0.5 text-xs text-subtle">{pb.description}</p>
                  </div>
                  {pb.customPrompt && (
                    <button
                      type="button"
                      onClick={() => deleteCustom(pb.id)}
                      className="text-subtle hover:text-fg"
                      aria-label={`Delete ${pb.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
                <ul className="space-y-1 text-xs">
                  {steps.map((step, i) => (
                    <li key={`${pb.id}-${i}`} className="flex items-start gap-2 text-muted">
                      {step.status === "done" && <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-ok" />}
                      {step.status === "running" && <LoaderCircle className="mt-0.5 size-3.5 shrink-0 animate-spin text-sky-300" />}
                      {step.status === "error" && <XCircle className="mt-0.5 size-3.5 shrink-0 text-danger" />}
                      {(step.status === "pending" || step.status === "skipped") && (
                        <Circle className="mt-0.5 size-3.5 shrink-0 text-subtle" />
                      )}
                      <span className="min-w-0">
                        <span className={step.status === "skipped" ? "text-subtle" : "text-fg"}>
                          {step.label}
                        </span>
                        {step.detail && (
                          <span className="block truncate text-[0.7rem] text-subtle">{step.detail}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={Boolean(runningId)}
                onClick={() => void launch(pb)}
              >
                <Play className="mr-1.5 size-3.5" />
                {isRunning ? "Running…" : "Run playbook"}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="text-xs tracking-wide text-subtle uppercase">Create custom playbook</div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Input
            placeholder="Playbook name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            className="sm:col-span-2"
            placeholder="What steps should Chief run?"
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
          />
        </div>
        <Button type="button" size="sm" variant="outline" onClick={addCustom}>
          <Plus className="mr-1.5 size-3.5" />
          Save playbook
        </Button>
      </div>
    </section>
  );
}
