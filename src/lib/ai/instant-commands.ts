import { useCompanion } from "@/lib/companion/store";
import { useDesktopMode } from "@/lib/companion/desktop-mode-store";
import { formatRemaining, useFocusTimer } from "@/lib/companion/focus-timer-store";
import { useProactiveStore } from "@/lib/companion/proactive-store";
import {
  DESKTOP_APP_CATALOG,
  isElectronRuntime,
  type WorkspaceCommandId,
} from "@/lib/electron-bridge";

export interface InstantCommandResult {
  handled: true;
  reply: string;
  spoken: string;
  action?: string;
}

const APP_SYNONYMS: Array<{ id: (typeof DESKTOP_APP_CATALOG)[number]["id"]; match: RegExp }> = [
  { id: "vscode", match: /\b(vs\s*code|visual\s*studio\s*code|code\s*editor)\b/i },
  { id: "terminal", match: /\b(terminal|shell|command\s*prompt|iterm|powershell)\b/i },
  { id: "browser", match: /\b(browser|chrome|safari|firefox|edge)\b/i },
  { id: "files", match: /\b(files|finder|explorer|file\s*manager)\b/i },
  { id: "notes", match: /\b(notes|apple\s*notes|notepad)\b/i },
  { id: "slack", match: /\bslack\b/i },
  { id: "spotify", match: /\bspotify\b/i },
  { id: "calculator", match: /\b(calculator|calc)\b/i },
  { id: "settings", match: /\b(system\s*settings|os\s*settings)\b/i },
];

const WORKSPACE_CMD_MAP: Array<{ id: WorkspaceCommandId; label: string; match: RegExp }> = [
  { id: "git-status", label: "git status", match: /^(?:run\s+)?git\s+status$/i },
  { id: "git-diff", label: "git diff --stat", match: /^(?:run\s+)?git\s+diff(?:\s+--stat)?$/i },
  { id: "git-log", label: "git log", match: /^(?:run\s+)?git\s+log$/i },
  { id: "git-branch", label: "git branch", match: /^(?:run\s+)?git\s+branch$/i },
  { id: "npm-test", label: "npm test", match: /^(?:run\s+)?(?:npm\s+test|tests?)$/i },
  { id: "npm-typecheck", label: "npm run typecheck", match: /^(?:run\s+)?(?:typecheck|npm\s+run\s+typecheck)$/i },
];

function goToRoute(path: string) {
  if (typeof window !== "undefined") {
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
}

/**
 * Zero-LLM fast lane: executes clear, unambiguous commands (app launch, focus
 * timers, orb/desktop toggles, route navigation, alerts, next meeting, safe
 * git/test checks) locally in milliseconds without waiting on a model call.
 */
export async function tryRunInstantCommand(
  raw: string,
): Promise<InstantCommandResult | null> {
  const text = raw.trim().replace(/[.!?]+$/, "").trim();
  if (!text || text.length > 90) return null;
  const lower = text.toLowerCase();

  // 1. Voice mute / unmute
  if (/^(mute|mute\s+voice|voice\s+off|be\s+quiet|silence)$/.test(lower)) {
    useCompanion.getState().setVoiceEnabled(false);
    return {
      handled: true,
      reply: "Voice replies muted. Written replies stay on.",
      spoken: "Voice muted.",
      action: "voice-off",
    };
  }
  if (/^(unmute|unmute\s+voice|voice\s+on|speak\s+again)$/.test(lower)) {
    useCompanion.getState().setVoiceEnabled(true);
    return {
      handled: true,
      reply: "Voice replies turned back on.",
      spoken: "Voice is back on.",
      action: "voice-on",
    };
  }

  // 2. Focus timers
  const timerMatch = lower.match(
    /^(?:start|set)(?:\s+a)?\s+(\d{1,3})\s*(?:min|mins|minute|minutes|m)\s*(?:focus\s+)?(?:timer|session)?$/,
  );
  if (timerMatch) {
    const mins = Number(timerMatch[1]);
    if (mins >= 1 && mins <= 240) {
      useFocusTimer.getState().start(mins, "Focus timer");
      return {
        handled: true,
        reply: `Started a ${mins}-minute focus timer. It's ticking live in the top bar.`,
        spoken: `Started a ${mins}-minute timer.`,
        action: "timer-start",
      };
    }
  }
  if (/^(stop|cancel|clear|reset)\s+(?:the\s+)?timer$/.test(lower)) {
    useFocusTimer.getState().stop();
    return {
      handled: true,
      reply: "Focus timer stopped.",
      spoken: "Timer stopped.",
      action: "timer-stop",
    };
  }
  if (/^(?:how\s+much\s+)?time(?:\s+left|\s+remaining)?(?:\s+on\s+(?:the\s+)?timer)?$/.test(lower)) {
    const rem = useFocusTimer.getState().remainingSeconds;
    if (rem <= 0) {
      return {
        handled: true,
        reply: "No active focus timer right now. Say “start a 25 minute timer” to begin one.",
        spoken: "No timer is running.",
        action: "timer-status",
      };
    }
    const formatted = formatRemaining(rem);
    return {
      handled: true,
      reply: `${formatted} remaining on your focus timer.`,
      spoken: `${Math.ceil(rem / 60)} minute${Math.ceil(rem / 60) === 1 ? "" : "s"} left.`,
      action: "timer-status",
    };
  }

  // 3. Orb / Desktop Mode controls
  if (/^(collapse\s+to\s+orb|close\s+to\s+orb|orb\s+view|orb\s+only)$/.test(lower)) {
    if (isElectronRuntime() && window.chief?.closeToOrb) {
      window.chief.closeToOrb();
      return {
        handled: true,
        reply: "Minimized to the floating orb.",
        spoken: "Closing to orb.",
        action: "orb-collapse",
      };
    }
    useDesktopMode.getState().setOrbOnly(true);
    return {
      handled: true,
      reply: "Switched to ambient orb view. Press Ctrl+Shift+C or click the orb to return.",
      spoken: "Switching to orb view.",
      action: "orb-collapse",
    };
  }
  if (/^(enable\s+desktop\s+mode|desktop\s+mode\s+on|show\s+floating\s+orb)$/.test(lower)) {
    useDesktopMode.getState().setEnabled(true);
    return {
      handled: true,
      reply: isElectronRuntime()
        ? "Desktop mode is already active in Electron."
        : "Floating desktop orb enabled. Drag it anywhere or press Ctrl+Shift+C for orb view.",
      spoken: "Desktop mode enabled.",
      action: "desktop-on",
    };
  }
  if (/^(exit\s+desktop\s+mode|desktop\s+mode\s+off|hide\s+floating\s+orb)$/.test(lower)) {
    useDesktopMode.getState().setEnabled(false);
    return {
      handled: true,
      reply: "Floating desktop orb hidden.",
      spoken: "Desktop mode hidden.",
      action: "desktop-off",
    };
  }

  // 4. Dismiss / inspect proactive alerts & calendar
  if (/^(dismiss|clear)\s+(?:all\s+)?(?:alerts?|check[- ]?ins?|nudges?)$/.test(lower)) {
    const store = useProactiveStore.getState();
    for (const nudge of store.nudges) {
      store.dismissNudge(nudge.id);
    }
    return {
      handled: true,
      reply: "All active check-ins dismissed.",
      spoken: "Check-ins cleared.",
      action: "alerts-clear",
    };
  }
  if (/^(what'?s\s+next\s+on\s+my\s+calendar|next\s+meeting|check\s+calendar)$/.test(lower)) {
    const nudges = useProactiveStore.getState().nudges;
    const calNudge = nudges.find((n) => n.source === "google_calendar");
    const calConn = useProactiveStore
      .getState()
      .connectors.find((c) => c.id === "google_calendar");
    if (calNudge) {
      return {
        handled: true,
        reply: `Next on your calendar: **${calNudge.title}**.`,
        spoken: `Next up is ${calNudge.title}.`,
        action: "calendar-next",
      };
    }
    if (calConn?.status === "connected") {
      return {
        handled: true,
        reply: "No meetings starting in the next hour. Google Calendar is connected.",
        spoken: "No meetings in the next hour.",
        action: "calendar-next",
      };
    }
    return {
      handled: true,
      reply: "Google Calendar isn't connected yet. Connect it in **Settings → Proactive connectors** for instant meeting checks.",
      spoken: "Google Calendar isn't connected yet.",
      action: "calendar-next",
    };
  }
  if (/^(check\s+status|system\s+status|status\s+report)$/.test(lower)) {
    const w = useCompanion.getState();
    const running = w.missions.filter((m) => m.status === "running").length;
    const pendingPilot = (w.pilotActions ?? []).filter((a) => a.status === "pending").length;
    const activeAlerts = useProactiveStore
      .getState()
      .nudges.filter((n) => !useProactiveStore.getState().dismissedIds.includes(n.id)).length;
    const timer = useFocusTimer.getState().remainingSeconds;
    const parts = [
      `Route: ${w.modelRouting.provider}`,
      `${running} running mission${running === 1 ? "" : "s"}`,
      `${pendingPilot} pending Pilot approval${pendingPilot === 1 ? "" : "s"}`,
      `${activeAlerts} active check-in${activeAlerts === 1 ? "" : "s"}`,
    ];
    if (timer > 0) parts.push(`timer ${formatRemaining(timer)} left`);
    return {
      handled: true,
      reply: `**Chief status:** ${parts.join(" · ")}.`,
      spoken: `You have ${running} running missions, ${pendingPilot} Pilot approvals, and ${activeAlerts} active check-ins.`,
      action: "status",
    };
  }

  // 5. Quick navigation
  const navMap: Array<{ path: string; label: string; match: RegExp }> = [
    { path: "/", label: "Command", match: /^(?:go\s+to|open|show)\s+(?:home|command)$/ },
    { path: "/pilot", label: "Pilot", match: /^(?:go\s+to|open|show)\s+pilot$/ },
    { path: "/missions", label: "Missions", match: /^(?:go\s+to|open|show)\s+missions?$/ },
    { path: "/memory", label: "Memory", match: /^(?:go\s+to|open|show)\s+memory$/ },
    { path: "/world", label: "World", match: /^(?:go\s+to|open|show)\s+world$/ },
    { path: "/work", label: "Work", match: /^(?:go\s+to|open|show)\s+work$/ },
    { path: "/settings", label: "Settings", match: /^(?:go\s+to|open|show)\s+(?:chief\s+)?settings$/ },
    { path: "/voice", label: "Voice HUD", match: /^(?:go\s+to|open|show)\s+voice(?:\s+hud)?$/ },
  ];
  for (const nav of navMap) {
    if (nav.match.test(lower)) {
      goToRoute(nav.path);
      return {
        handled: true,
        reply: `Opened **${nav.label}**.`,
        spoken: `Opening ${nav.label}.`,
        action: `nav:${nav.path}`,
      };
    }
  }

  // 6. Instant allowlisted OS app launch
  if (/^(?:open|launch|start)\s+/.test(lower)) {
    for (const app of APP_SYNONYMS) {
      if (app.match.test(lower)) {
        const meta = DESKTOP_APP_CATALOG.find((c) => c.id === app.id);
        const label = meta?.label ?? app.id;
        if (isElectronRuntime() && window.chief?.launchApp) {
          const res = await window.chief.launchApp(app.id);
          return {
            handled: true,
            reply: res.ok
              ? `Opened **${label}**.`
              : `Couldn't open **${label}**: ${res.error || "check Settings → Desktop hands."}`,
            spoken: res.ok ? `Opened ${label}.` : `Couldn't open ${label}.`,
            action: `launch:${app.id}`,
          };
        }
        return {
          handled: true,
          reply: `Launching **${label}** requires the Electron desktop shell (with ${label} enabled in **Settings → Desktop hands**).`,
          spoken: `Launching ${label} needs the desktop app.`,
          action: `launch:${app.id}:web`,
        };
      }
    }
  }

  // 7. Instant allowlisted workspace check (Electron)
  for (const cmd of WORKSPACE_CMD_MAP) {
    if (cmd.match.test(lower)) {
      if (!isElectronRuntime() || !window.chief?.runWorkspaceCommand) {
        return {
          handled: true,
          reply: `Running \`${cmd.label}\` requires the Electron desktop shell with an approved workspace folder.`,
          spoken: `${cmd.label} needs the desktop app and an approved folder.`,
          action: `cmd:${cmd.id}:web`,
        };
      }
      const res = await window.chief.runWorkspaceCommand(cmd.id);
      if (!res.ok) {
        return {
          handled: true,
          reply: `Couldn't run \`${cmd.label}\`: ${res.error || "check your workspace folder in Settings → Desktop hands."}`,
          spoken: `Couldn't run ${cmd.label}.`,
          action: `cmd:${cmd.id}:error`,
        };
      }
      const output = (res.output || "(no output)").trim().slice(0, 1800);
      return {
        handled: true,
        reply: `**\`${cmd.label}\`** (${res.exitCode === 0 ? "ok" : `exit ${res.exitCode}`})\n\`\`\`\n${output}\n\`\`\``,
        spoken:
          res.exitCode === 0
            ? `${cmd.label} completed cleanly.`
            : `${cmd.label} finished with exit code ${res.exitCode}.`,
        action: `cmd:${cmd.id}`,
      };
    }
  }

  return null;
}
