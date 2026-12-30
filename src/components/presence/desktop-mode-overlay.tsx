import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bot, LayoutGrid, MessageSquare, Minimize2, Terminal, X } from "lucide-react";
import { PresenceOrb } from "@/components/presence/orb";
import { useCompanion } from "@/lib/companion/store";
import { useProactiveStore } from "@/lib/companion/proactive-store";
import { useDesktopMode } from "@/lib/companion/desktop-mode-store";
import type { OrbDisplayMode } from "@/lib/companion/types";
import { isElectronRuntime } from "@/lib/electron-bridge";

/**
 * Browser-side Desktop Mode overlay so users outside Electron can still use
 * Chief's floating draggable WebGL2 neural orb, live state glow, quick command
 * menu, and ambient orb-only view (toggled with Ctrl+Shift+C).
 */
export function DesktopModeOverlay() {
  const navigate = useNavigate();
  const enabled = useDesktopMode((s) => s.enabled);
  const orbOnly = useDesktopMode((s) => s.orbOnly);
  const pos = useDesktopMode((s) => s.pos);
  const hydrate = useDesktopMode((s) => s.hydrate);
  const setEnabled = useDesktopMode((s) => s.setEnabled);
  const setOrbOnly = useDesktopMode((s) => s.setOrbOnly);
  const toggleOrbOnly = useDesktopMode((s) => s.toggleOrbOnly);
  const setPos = useDesktopMode((s) => s.setPos);

  const presence = useCompanion((s) => s.presence);
  const runningMissions = useCompanion(
    (s) => s.missions.filter((m) => m.status === "running").length,
  );
  const activeAlertCount = useProactiveStore(
    (s) =>
      s.nudges.filter(
        (n) =>
          (n.severity === "urgent" || n.severity === "attention") &&
          !s.dismissedIds.includes(n.id),
      ).length,
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (isElectronRuntime()) return;
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isElectronRuntime()) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        toggleOrbOnly();
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleOrbOnly]);

  if (isElectronRuntime() || !enabled) return null;

  let mode: OrbDisplayMode = "idle";
  let statusLabel = "Idle";
  if (presence === "listening") {
    mode = "listening";
    statusLabel = "Listening";
  } else if (presence === "thinking") {
    mode = "thinking";
    statusLabel = "Thinking";
  } else if (presence === "speaking") {
    mode = "speaking";
    statusLabel = "Speaking";
  } else if (runningMissions > 0) {
    mode = "mission";
    statusLabel = `${runningMissions} mission${runningMissions === 1 ? "" : "s"}`;
  } else if (activeAlertCount > 0) {
    mode = "alert";
    statusLabel = `${activeAlertCount} check-in${activeAlertCount === 1 ? "" : "s"}`;
  }

  const orbStyle = pos
    ? {
        left: `${Math.max(8, Math.min(pos.x, typeof window !== "undefined" ? window.innerWidth - 96 : pos.x))}px`,
        top: `${Math.max(8, Math.min(pos.y, typeof window !== "undefined" ? window.innerHeight - 96 : pos.y))}px`,
      }
    : undefined;

  return (
    <>
      {orbOnly && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg/98 backdrop-blur-md"
          role="dialog"
          aria-label="Chief desktop orb view"
        >
          <button
            type="button"
            onClick={() => setOrbOnly(false)}
            className="flex flex-col items-center gap-4 border-none bg-transparent p-4 focus:outline-none"
            aria-label="Return to Chief workspace"
          >
            <PresenceOrb state={presence} mode={mode} size="hud" showHudRings audioReactive={false} />
            <div className="text-center">
              <div className="font-display text-2xl text-fg">Chief · {statusLabel}</div>
              <p className="mt-1 text-xs text-subtle">
                Click the orb or press Ctrl+Shift+C to open the workspace
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setEnabled(false)}
            className="mt-6 rounded-[var(--radius-md)] border border-border px-3 py-1.5 text-xs text-muted hover:bg-surface hover:text-fg"
          >
            Exit desktop mode
          </button>
        </div>
      )}

      {!orbOnly && (
        <div
          className={`fixed z-50 flex flex-col items-end gap-2 ${pos ? "" : "right-5 bottom-24 md:bottom-5"}`}
          style={orbStyle}
        >
          {menuOpen && (
            <div className="w-48 rounded-[var(--radius-lg)] border border-border bg-bg/95 p-1.5 shadow-xl backdrop-blur">
              <div className="px-2.5 py-1.5 text-[0.68rem] tracking-wide text-subtle uppercase">
                Desktop mode · {statusLabel}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void navigate({ to: "/" });
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface"
              >
                <LayoutGrid className="size-3.5 text-muted" />
                Command
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void navigate({ to: "/companion" });
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface"
              >
                <MessageSquare className="size-3.5 text-muted" />
                Talk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void navigate({ to: "/missions" });
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface"
              >
                <Bot className="size-3.5 text-muted" />
                Missions
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void navigate({ to: "/pilot" });
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-fg hover:bg-surface"
              >
                <Terminal className="size-3.5 text-muted" />
                Pilot
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setOrbOnly(true);
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-muted hover:bg-surface hover:text-fg"
              >
                <Minimize2 className="size-3.5" />
                Collapse to orb
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setEnabled(false);
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs text-muted hover:bg-surface hover:text-fg"
              >
                <X className="size-3.5" />
                Hide floating orb
              </button>
            </div>
          )}

          <button
            type="button"
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              const rect = event.currentTarget.getBoundingClientRect();
              suppressClickRef.current = false;
              dragRef.current = {
                startX: event.clientX,
                startY: event.clientY,
                originX: rect.left,
                originY: rect.top,
                moved: false,
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const drag = dragRef.current;
              if (!drag) return;
              const dx = event.clientX - drag.startX;
              const dy = event.clientY - drag.startY;
              if (Math.hypot(dx, dy) > 4) drag.moved = true;
              if (drag.moved) {
                setPos({ x: drag.originX + dx, y: drag.originY + dy });
              }
            }}
            onPointerUp={(event) => {
              const drag = dragRef.current;
              if (!drag) return;
              suppressClickRef.current = drag.moved;
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
              dragRef.current = null;
            }}
            onClick={() => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              setMenuOpen((v) => !v);
            }}
            className="cursor-grab touch-none rounded-full border-none bg-transparent p-1 active:cursor-grabbing focus:outline-none"
            aria-label={`Chief desktop orb (${statusLabel}) — drag to move or click for menu`}
            title={`Chief · ${statusLabel} · Drag to move · Click for menu · Ctrl+Shift+C for orb view`}
          >
            <PresenceOrb
              state={presence}
              mode={mode}
              size="md"
              showHudRings
              audioReactive={false}
              className="size-16"
            />
          </button>
        </div>
      )}
    </>
  );
}
