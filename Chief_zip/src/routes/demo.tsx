import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Compass,
  LayoutGrid,
  MessageSquare,
  Plus,
  ShieldCheck,
  Waypoints,
} from "lucide-react";
import { PresenceOrb } from "@/components/presence/orb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type DemoSection = "command" | "talk" | "world" | "work" | "memory";

const SECTIONS: Array<{
  id: DemoSection;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: "command", label: "Command", icon: LayoutGrid },
  { id: "talk", label: "Talk", icon: MessageSquare },
  { id: "world", label: "World", icon: Waypoints },
  { id: "work", label: "Work", icon: Compass },
  { id: "memory", label: "Memory", icon: Brain },
];

export const Route = createFileRoute("/demo")({ component: DemoPage });

function DemoPage() {
  const [section, setSection] = useState<DemoSection>("command");
  const [projectName, setProjectName] = useState("");
  const [memoryText, setMemoryText] = useState("");
  const [projects, setProjects] = useState<string[]>([]);
  const [memories, setMemories] = useState<string[]>([]);

  function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = projectName.trim();
    if (!name) return;
    setProjects((current) => [...current, name]);
    setProjectName("");
  }

  function addMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = memoryText.trim();
    if (!content) return;
    setMemories((current) => [content, ...current]);
    setMemoryText("");
  }

  const currentLabel = SECTIONS.find((item) => item.id === section)?.label ?? "Command";

  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex min-h-dvh max-w-[1400px]">
        <aside className="hidden w-56 shrink-0 flex-col border-r border-border px-3 py-5 md:flex">
          <div className="flex items-center gap-3 px-2">
            <PresenceOrb size="sm" />
            <div>
              <div className="font-display text-lg leading-none">Chief</div>
              <div className="mt-1 text-[0.65rem] tracking-[0.2em] text-subtle uppercase">
                Guest demo
              </div>
            </div>
          </div>
          <nav aria-label="Demo sections" className="mt-8 flex flex-1 flex-col gap-1">
            {SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                aria-current={section === item.id ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-left text-sm transition-colors ${
                  section === item.id
                    ? "bg-surface-2 text-fg"
                    : "text-muted hover:bg-surface hover:text-fg"
                }`}
              >
                <item.icon className="size-4" />
                {item.label}
              </button>
            ))}
          </nav>
          <Link
            to="/login"
            className="flex h-11 items-center gap-2 rounded-[var(--radius-md)] px-3 text-sm text-muted hover:bg-surface hover:text-fg"
          >
            <ArrowLeft className="size-4" />
            Exit demo
          </Link>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden">
            <div className="flex items-center gap-2">
              <PresenceOrb size="sm" />
              <span className="font-display text-lg">Chief</span>
            </div>
            <Link to="/login" className="text-sm text-muted">
              Exit demo
            </Link>
          </header>

          <div className="border-b border-sky-400/20 bg-sky-400/5 px-4 py-3 sm:px-8">
            <div className="mx-auto flex max-w-4xl items-start gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sky-300" />
              <p className="text-xs leading-relaxed text-muted">
                <span className="font-medium text-fg">Isolated guest demo.</span>{" "}
                Nothing here reads or changes your account, saved world, or live AI services.
                Anything you add exists only until you leave or refresh.
              </p>
            </div>
          </div>

          <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8">
            <div className="mx-auto max-w-4xl space-y-6">
              <header>
                <p className="text-xs tracking-[0.28em] text-muted uppercase">Temporary preview</p>
                <h1 className="mt-2 font-display text-4xl">{currentLabel}</h1>
              </header>

              {section === "command" && (
                <section className="space-y-5">
                  <div className="flex items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
                    <PresenceOrb size="lg" />
                    <div>
                      <p className="text-[0.65rem] tracking-[0.2em] text-subtle uppercase">
                        Chief · demo state
                      </p>
                      <h2 className="mt-1 font-display text-2xl">Ready when you are.</h2>
                      <p className="mt-1 text-sm text-muted">
                        This is a blank workspace, not your personal world model.
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <DemoStat label="Projects" value={projects.length} />
                    <DemoStat label="Memories" value={memories.length} />
                    <DemoStat label="Connected services" value={0} />
                  </div>
                  <div className="rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)]">
                    <h2 className="font-display text-2xl">A quiet beginning</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                      Explore the sections, add a throwaway project or memory, and see how Chief
                      is organized. This demo doesn’t sign you in or contact the AI.
                    </p>
                    <Button className="mt-5" onClick={() => setSection("work")}>
                      Explore the workspace <ArrowRight />
                    </Button>
                  </div>
                </section>
              )}

              {section === "talk" && (
                <DemoPanel title="Talk to Chief">
                  <div className="flex items-start gap-3">
                    <PresenceOrb size="sm" />
                    <p className="max-w-xl rounded-[var(--radius-lg)] bg-surface-2 p-4 text-sm leading-relaxed text-muted">
                      This guest preview keeps conversation and voice turned off, so it can’t
                      access personal context or use AI services. Sign in to use your private,
                      connected companion.
                    </p>
                  </div>
                </DemoPanel>
              )}

              {section === "world" && (
                <DemoPanel title="Your world model">
                  <p className="text-sm text-muted">
                    Goals, people, and decisions will appear here in your own workspace. The
                    guest demo starts empty and can’t see your saved world.
                  </p>
                  <div className="mt-4 rounded-[var(--radius-md)] bg-surface-2 p-4 text-sm text-subtle">
                    No goals, people, or decisions in this demo.
                  </div>
                </DemoPanel>
              )}

              {section === "work" && (
                <DemoPanel title="Projects">
                  <form onSubmit={addProject} className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={projectName}
                      onChange={(event) => setProjectName(event.target.value)}
                      placeholder="Try adding a temporary project"
                      aria-label="Temporary project name"
                    />
                    <Button type="submit" disabled={!projectName.trim()}>
                      <Plus /> Add project
                    </Button>
                  </form>
                  {projects.length === 0 ? (
                    <p className="mt-5 text-sm text-muted">No projects yet. Start fresh here.</p>
                  ) : (
                    <ul className="mt-5 space-y-2">
                      {projects.map((project, index) => (
                        <li
                          key={`${project}-${index}`}
                          className="rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm"
                        >
                          {project}
                          <span className="ml-2 text-xs text-subtle">Temporary demo item</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </DemoPanel>
              )}

              {section === "memory" && (
                <DemoPanel title="Memory">
                  <form onSubmit={addMemory} className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={memoryText}
                      onChange={(event) => setMemoryText(event.target.value)}
                      placeholder="Add a temporary note to the demo"
                      aria-label="Temporary memory"
                    />
                    <Button type="submit" disabled={!memoryText.trim()}>
                      <Plus /> Save note
                    </Button>
                  </form>
                  {memories.length === 0 ? (
                    <p className="mt-5 text-sm text-muted">
                      Nothing remembered. This demo has no access to your saved memories.
                    </p>
                  ) : (
                    <ul className="mt-5 space-y-2">
                      {memories.map((memory, index) => (
                        <li
                          key={`${memory}-${index}`}
                          className="rounded-[var(--radius-md)] bg-surface-2 p-3 text-sm"
                        >
                          {memory}
                          <span className="ml-2 text-xs text-subtle">Temporary demo note</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </DemoPanel>
              )}
            </div>
          </main>

          <nav
            aria-label="Demo sections"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 md:hidden"
          >
            <div className="grid grid-cols-5">
              {SECTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  aria-current={section === item.id ? "page" : undefined}
                  className={`flex h-16 flex-col items-center justify-center gap-1 text-[0.65rem] tracking-wide ${
                    section === item.id ? "text-fg" : "text-subtle"
                  }`}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </main>
  );
}

function DemoStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-surface p-4 shadow-[var(--shadow-border)]">
      <p className="text-xs tracking-wide text-subtle uppercase">{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
    </div>
  );
}

function DemoPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[var(--radius-xl)] bg-surface p-5 shadow-[var(--shadow-border)] sm:p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}
