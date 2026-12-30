import { useEffect, useState } from "react";
import { Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { executeRoutine } from "@/components/ambient/routine-scheduler";
import {
  useRoutines,
  type RoutineSchedule,
} from "@/lib/companion/routines-store";

export function RoutinesPanel() {
  const routines = useRoutines((s) => s.routines);
  const hydrate = useRoutines((s) => s.hydrate);
  const toggle = useRoutines((s) => s.toggle);
  const updateTime = useRoutines((s) => s.updateTime);
  const add = useRoutines((s) => s.add);
  const remove = useRoutines((s) => s.remove);

  const [name, setName] = useState("");
  const [time, setTime] = useState("09:00");
  const [schedule, setSchedule] = useState<RoutineSchedule>("weekdays");
  const [prompt, setPrompt] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  function addCustom() {
    if (!name.trim() || !prompt.trim()) {
      toast("Enter a routine name and prompt.");
      return;
    }
    add({
      name: name.trim(),
      kind: "custom-prompt",
      schedule,
      time,
      prompt: prompt.trim(),
      enabled: true,
    });
    setName("");
    setPrompt("");
    toast("Scheduled routine added.");
  }

  return (
    <section className="space-y-4 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <div>
        <h2 className="font-display text-2xl">Scheduled routines</h2>
        <p className="mt-1 text-sm text-muted">
          Morning and evening briefings, 30-minute connector pulses, and custom check-ins. Enable
          browser Notifications above to get alerts while Chief stays open in the background.
        </p>
      </div>

      <ul className="space-y-2">
        {routines.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Switch
                checked={r.enabled}
                onCheckedChange={(checked) => toggle(r.id, checked)}
                aria-label={`Toggle ${r.name}`}
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{r.name}</div>
                <p className="text-xs text-subtle">
                  {r.schedule === "interval30m"
                    ? "Every 30 minutes"
                    : `${r.schedule === "weekdays" ? "Weekdays" : "Daily"} at ${r.time}`}
                  {r.lastRunAt ? ` · last ${new Date(r.lastRunAt).toLocaleTimeString()}` : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {r.schedule !== "interval30m" && (
                <Input
                  type="time"
                  value={r.time}
                  onChange={(e) => updateTime(r.id, e.target.value)}
                  className="h-8 w-28 text-xs"
                  aria-label={`Time for ${r.name}`}
                />
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busyId === r.id}
                onClick={() => {
                  setBusyId(r.id);
                  void executeRoutine(r).finally(() => {
                    setBusyId(null);
                    toast(`Ran ${r.name}.`);
                  });
                }}
              >
                <Play className="mr-1 size-3" />
                Run
              </Button>
              {r.kind === "custom-prompt" && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => remove(r.id)}
                  aria-label={`Delete ${r.name}`}
                >
                  <Trash2 className="size-3.5 text-muted" />
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="text-xs tracking-wide text-subtle uppercase">Add custom routine</div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Input
            placeholder="Routine name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select
            value={schedule}
            onChange={(e) => setSchedule(e.target.value as RoutineSchedule)}
            className="h-10 rounded-[var(--radius-md)] border border-border bg-bg px-3 text-sm text-fg"
            aria-label="Routine schedule"
          >
            <option value="weekdays">Weekdays</option>
            <option value="daily">Daily</option>
            <option value="interval30m">Every 30 min</option>
          </select>
          <Input
            type="time"
            value={time}
            disabled={schedule === "interval30m"}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Prompt to run (e.g., Check open PRs and draft standup notes)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <Button type="button" size="sm" variant="outline" onClick={addCustom}>
            <Plus className="mr-1 size-3.5" />
            Add
          </Button>
        </div>
      </div>
    </section>
  );
}
