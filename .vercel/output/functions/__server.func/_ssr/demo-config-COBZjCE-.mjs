import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
// node_modules/.nitro/vite/services/ssr/assets/demo-config-COBZjCE-.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function uid(prefix = "id") {
	if (typeof crypto !== "undefined" && crypto.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
	return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
var now = () => (/* @__PURE__ */ new Date()).toISOString();
function blankWorld(name) {
	const created = now();
	return {
		onboarded: true,
		profile: {
			name: name.trim() || "Founder",
			role: "Builder",
			workingStyle: "",
			responseStyle: "balanced",
			principles: [],
			strengths: [],
			weaknesses: []
		},
		goals: [],
		projects: [],
		people: [],
		decisions: [],
		commitments: [],
		ideas: [],
		memories: [{
			id: uid("mem"),
			kind: "episodic",
			content: "Workspace opened. No prior world model yet.",
			source: "system",
			confidence: "fact",
			created,
			tags: ["origin"]
		}],
		messages: [],
		insights: [{
			id: uid("ins"),
			title: "Empty world",
			body: "Tell me what matters most, what you're working on, and what you've promised someone. I'll start forming a model.",
			severity: "info",
			created
		}],
		activityLog: [],
		drafts: [],
		missions: [],
		policy: {
			memoryExtract: "ask",
			decisions: "ask",
			commitments: "ask",
			ideas: "ask",
			projectUpdate: "ask",
			goalUpdate: "ask",
			profileUpdate: "ask",
			drafts: "prepare",
			emailSend: "ask"
		},
		voiceEnabled: false,
		alwaysListening: false,
		ambientModeEnabled: true,
		launchOnStartup: false,
		screenContextEnabled: false,
		localFileAccessEnabled: false,
		activeWindowAwarenessEnabled: false,
		ambientNudgesEnabled: true,
		tabIdlePromptsEnabled: false,
		researchWatches: [],
		createdAt: created,
		modelRouting: {
			provider: "auto",
			allowLocalFallback: true
		},
		pilotActions: [],
		pilotSettings: {
			enabled: true,
			confirmThreshold: "low"
		},
		speakerLock: {
			enabled: false,
			threshold: .8,
			enrolledSamples: 0,
			vector: []
		},
		fullDuplexEnabled: false
	};
}
function sampleWorld(name) {
	const world = blankWorld(name);
	world.goals = [{
		id: "sample-goal",
		title: "Ship a useful first version",
		why: "Get feedback from real users before expanding scope.",
		priority: 1,
		progress: 35,
		status: "active",
		relatedProjectIds: ["sample-project"]
	}];
	world.projects = [{
		id: "sample-project",
		name: "Example project",
		objective: "Build and test a small first version of an idea.",
		status: "building",
		progress: 35,
		tasks: [{
			id: "sample-task-1",
			title: "Talk to three potential users",
			status: "todo"
		}, {
			id: "sample-task-2",
			title: "Write down the smallest useful release",
			status: "doing"
		}],
		blockers: [],
		peopleIds: [],
		resources: [],
		nextAction: "Schedule three short user conversations.",
		lastTouched: now()
	}];
	world.decisions = [{
		id: "sample-decision",
		statement: "Test the core workflow before adding optional features.",
		why: "Early feedback will reduce the risk of building the wrong thing.",
		date: now(),
		alternatives: ["Build the full feature set first"],
		status: "active",
		projectId: "sample-project"
	}];
	world.commitments = [{
		id: "sample-commitment",
		title: "Review interview notes",
		owner: world.profile.name,
		created: now(),
		status: "pending",
		relatedProjectId: "sample-project"
	}];
	world.memories = [...world.memories, {
		id: "sample-memory",
		kind: "preference",
		content: "Prefers a short weekly review with clear next actions.",
		source: "sample",
		confidence: "assumption",
		created: now(),
		tags: ["example"]
	}];
	world.insights = [];
	return world;
}
/**
* Shared constants for the "Continue to demo" flow (src/routes/demo.tsx +
* demo.ts). The demo is one real, dedicated account — not a fake mockup —
* so visitors get the actual product (chat, voice, World, Work, Memory,
* Settings) with no sign-up required.
*
* Plain constants rather than `import.meta.env`: this file is imported from
* both client code (demo.tsx) and a server function (demo.ts), and keeping
* it a simple string avoids any risk of the server-side bundle resolving a
* different value than the client did.
*
* `demo.ts` deliberately does NOT use the `.server.ts` suffix even though it
* only ever runs on the server: that suffix is TanStack Start's own
* "server-only module" convention, and its Vite plugin strips/replaces such
* files' contents in the client bundle. Every other server function this
* app imports directly from a route or component (chat.ts, tts.ts,
* transcribe.ts, persist.ts) lives in a plain `.ts` file for exactly this
* reason — `createServerFn()` itself is what keeps the handler body off the
* client, so the extra `.server` suffix isn't needed, and using it anyway
* on a file imported by a client component broke the whole /demo route
* (React resolved as null at render) the first time this was built.
*
* Trade-off worth knowing: because `authClient.signIn.email`/`signUp.email`
* run in the browser, this password necessarily ships in client JS — anyone
* who inspects it could sign in as the demo account directly. That's an
* acceptable risk for an internal testing/demo account (its world resets to
* a fresh seed on every "Continue to demo" click, and demo.ts refuses
* to reset any OTHER account even if asked) but would NOT be for a real
* user's credentials. Change the password here if you want it less
* guessable, or to invalidate anyone who's found the current one.
*/
var DEMO_EMAIL = "guest-demo@chief.internal";
var DEMO_PASSWORD = "chief-guest-demo-2026";
var DEMO_NAME = "Guest";
export { cn as a, blankWorld as i, DEMO_NAME as n, sampleWorld as o, DEMO_PASSWORD as r, uid as s, DEMO_EMAIL as t };
