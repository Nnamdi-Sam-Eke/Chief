import { CHAT_LIMITS } from "@/lib/ai/chat-limits";
import { streamChatResponse } from "@/lib/ai/chat-stream";
import { tryRunInstantCommand } from "@/lib/ai/instant-commands";
import { useTelemetry } from "@/lib/ai/telemetry-store";
import { createVoiceStream, playVoice, stopVoice, type VoiceStream } from "@/lib/ai/voice";
import { useCompanion } from "@/lib/companion/store";
import { buildWorldBrief } from "@/lib/companion/world-brief";
import { formatRecallContext } from "@/lib/memory/semantic-index";
import type { MutationPayload } from "@/lib/companion/types";
import { streamTextContent } from "@/lib/streaming";

type AskOptions = {
  speak?: boolean;
  contextText?: string;
  imageDataUrl?: string;
  displayMessage?: string;
  persist?: boolean;
  signal?: AbortSignal;
  onPartial?: (partial: string) => void;
};

let activeResponseController: AbortController | null = null;

const AFFIRMATIONS = new Set([
  "yes",
  "yep",
  "yeah",
  "yup",
  "do it",
  "go ahead",
  "approved",
  "confirm",
  "confirmed",
  "make it so",
  "go for it",
  "sure, do it",
  "yes, do it",
]);

export function isAffirmation(raw: string): boolean {
  const t = raw.trim().toLowerCase().replace(/[.!]+$/, "");
  return AFFIRMATIONS.has(t);
}

function startSpeaking(text: string): Promise<void> {
  useCompanion.getState().setPresence("speaking");
  return playVoice(text);
}

export type AskResult =
  | {
      ok: true;
      reply: string;
      spoken: string;
      mutations?: MutationPayload | null;
      parseFailed?: boolean;
    }
  | { ok: false; error: string; interrupted?: boolean };

export function interruptCurrentResponse(): void {
    activeResponseController?.abort();
    stopVoice();
}

export async function askChief(message: string, opts: AskOptions = {}): Promise<AskResult> {
    if (opts.signal?.aborted) {
      return { ok: false, error: "Response interrupted.", interrupted: true };
    }

    activeResponseController?.abort();
    stopVoice();
    const controller = new AbortController();
    const relayAbort = () => controller.abort();
    opts.signal?.addEventListener("abort", relayAbort, { once: true });
    activeResponseController = controller;

    try {
      return await runAskChief(message, { ...opts, signal: controller.signal });
    } finally {
      opts.signal?.removeEventListener("abort", relayAbort);
      if (activeResponseController === controller) activeResponseController = null;
    }
}

/**
 * The full "say something to Chief" pipeline, independent of any UI: resolve
 * pending approvals if the message is a bare affirmation, build the current
 * world brief, call the reasoning layer, write the result into the world
 * model, and — if requested — speak its summary. Both the chat page and the
 * wake-word listener call this so the behavior can't drift between them.
 */
async function runAskChief(
  message: string,
  opts: AskOptions,
): Promise<AskResult> {
  const trimmed = message.trim();
  if (!trimmed) return { ok: false, error: "Nothing to ask." };
  if (opts.signal?.aborted) {
    return { ok: false, error: "Response interrupted.", interrupted: true };
  }
  const displayMessage = opts.displayMessage ?? trimmed;

  const world = useCompanion.getState();
  if (opts.imageDataUrl && !world.screenContextEnabled) {
    return { ok: false, error: "Screen context is disabled in Ambient OS settings." };
  }
  if (opts.contextText && !world.localFileAccessEnabled) {
    return { ok: false, error: "Local file access is disabled in Ambient OS settings." };
  }
  const idleState = () => (useCompanion.getState().alwaysListening ? "listening" : "idle");
  const setIdleIfCurrent = () => {
    if (activeResponseController?.signal === opts.signal) {
      useCompanion.getState().setPresence(idleState());
    }
  };

  const pending = Array.isArray(world.insights)
    ? world.insights.filter((i) => i.pendingKind && i.pendingPayload !== undefined && !i.dismissed)
    : [];
  if (pending.length && isAffirmation(trimmed)) {
    const actionList = pending
      .slice(0, 3)
      .map((insight) => `“${insight.title.replace(/^Chief wants to:\s*/i, "")}”`)
      .join(", ");
    const more = pending.length > 3 ? ` and ${pending.length - 3} more` : "";
    const reply =
      `A chat confirmation doesn't approve queued changes. ` +
      `Use the Approve button on the specific action in Command: ${actionList}${more}.`;
    const spoken =
      pending.length === 1
        ? "A typed confirmation doesn't approve that action. Use its Approve button in Command."
        : "A typed confirmation doesn't approve these actions. Review and approve them individually in Command.";
    const speech = opts.speak ? startSpeaking(spoken) : null;
    if (opts.onPartial) {
      await streamTextContent(reply, opts.onPartial, {
        chunkSize: 2,
        intervalMs: 18,
        signal: opts.signal,
      });
    }
    if (opts.signal?.aborted) {
      stopVoice();
      setIdleIfCurrent();
      return { ok: false, error: "Response interrupted.", interrupted: true };
    }
    if (opts.persist !== false) {
      useCompanion.getState().ingestReply(displayMessage, reply);
    }
    if (speech) await speech;
    setIdleIfCurrent();
    return { ok: true, reply, spoken };
  }

  // Fast lane: execute unambiguous local commands in milliseconds without an LLM call.
  if (!opts.imageDataUrl && !opts.contextText) {
    const fastStart = performance.now();
    const fastResult = await tryRunInstantCommand(trimmed);
    if (fastResult) {
      const speech = opts.speak ? startSpeaking(fastResult.spoken) : null;
      opts.onPartial?.(fastResult.reply);
      if (opts.persist !== false) {
        useCompanion.getState().ingestReply(displayMessage, fastResult.reply);
      }
      useTelemetry.getState().record({
        provider: "local-fast",
        latencyMs: Math.max(1, Math.round(performance.now() - fastStart)),
        ok: true,
        inputChars: trimmed.length,
        outputChars: fastResult.reply.length,
        fastLane: true,
      });
      if (speech) await speech;
      setIdleIfCurrent();
      return { ok: true, reply: fastResult.reply, spoken: fastResult.spoken };
    }
  }

  useCompanion.getState().setPresence("thinking");
  const requestStart = performance.now();
  const fresh = useCompanion.getState();
  const history = fresh.messages.slice(-CHAT_LIMITS.historyMessages).map((m) => ({
    role: m.role,
    content: m.content.slice(0, CHAT_LIMITS.historyMessageChars),
  }));
  const recall = formatRecallContext(fresh, trimmed);
  const brief = `${buildWorldBrief(fresh)}${recall}`;

  let voiceStream: VoiceStream | null = null;
  let streamedSpoken = "";
  try {
    voiceStream = opts.speak
      ? createVoiceStream(() => useCompanion.getState().setPresence("speaking"))
      : null;
    const result = await streamChatResponse(
      {
        worldBrief: brief.slice(0, CHAT_LIMITS.worldBriefChars),
        history,
        message: trimmed.slice(0, CHAT_LIMITS.messageChars),
        contextText: opts.contextText?.slice(0, CHAT_LIMITS.contextChars),
        imageDataUrl: opts.imageDataUrl,
        preferredProvider: fresh.modelRouting.provider,
        allowLocalFallback: fresh.modelRouting.allowLocalFallback,
      },
      {
        signal: opts.signal ?? new AbortController().signal,
        onReplyText: (partial) => opts.onPartial?.(partial),
        onSpokenText: (partial) => {
          streamedSpoken += partial;
          voiceStream?.append(partial);
        },
      },
    );
    const finalReply = result.reply;
    const generatedSpoken = typeof result.spoken === "string" ? result.spoken.trim() : "";
    const generatedSpokenIsDistinct =
      generatedSpoken &&
      generatedSpoken.toLowerCase() !== finalReply.trim().toLowerCase();
    const spoken =
      generatedSpokenIsDistinct
        ? generatedSpoken
        : "I've shared the main takeaway and next step in the chat.";

    if (voiceStream) {
      if (!generatedSpokenIsDistinct) {
        voiceStream.cancel();
        voiceStream = createVoiceStream(() => useCompanion.getState().setPresence("speaking"));
        voiceStream.append(spoken);
      } else if (generatedSpoken.startsWith(streamedSpoken)) {
        voiceStream.append(generatedSpoken.slice(streamedSpoken.length));
      } else if (!streamedSpoken) {
        voiceStream.append(generatedSpoken);
      }
      await voiceStream.finish();
    }

    if (opts.persist !== false) {
      useCompanion
        .getState()
        .ingestReply(displayMessage, finalReply, result.mutations, result.parseFailed);
    }
    useTelemetry.getState().record({
      provider: fresh.modelRouting.provider,
      latencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
      ok: true,
      inputChars: trimmed.length + (opts.contextText?.length ?? 0),
      outputChars: finalReply.length,
      fastLane: false,
    });
    setIdleIfCurrent();
    return {
      ok: true,
      reply: finalReply,
      spoken,
      mutations: result.mutations,
      parseFailed: result.parseFailed,
    };
  } catch (e) {
    voiceStream?.cancel();
    setIdleIfCurrent();
    if (opts.signal?.aborted) {
      return { ok: false, error: "Response interrupted.", interrupted: true };
    }
    const error = e instanceof Error ? e.message : "Something went wrong.";
    useTelemetry.getState().record({
      provider: fresh.modelRouting.provider,
      latencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
      ok: false,
      inputChars: trimmed.length,
      outputChars: 0,
      fastLane: false,
      error,
    });
    if (opts.persist !== false) {
      useCompanion.getState().ingestReply(
        displayMessage,
        "I couldn't reach the reasoning layer. Your world model is still here — try again in a moment.",
      );
    }
    return { ok: false, error };
  }
}
