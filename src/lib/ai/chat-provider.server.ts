import { CHAT_LIMITS } from "@/lib/ai/chat-limits";
import { CHIEF_SYSTEM } from "@/lib/companion/world-brief";
import { getUpcomingEvents } from "@/lib/integrations/google-calendar.server";

import { executeRoutedChatCompletion, type ConcreteProviderId } from "@/lib/ai/model-router.server";
import { MODEL_PROVIDERS, type ModelProviderPreference } from "@/lib/companion/types";

export type ChatInput = {
  worldBrief: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  message: string;
  contextText?: string;
  imageDataUrl?: string;
  preferredProvider?: ModelProviderPreference;
  allowLocalFallback?: boolean;
};

type ChatRequestResult =
  | { ok: true; response: Response; provider: ConcreteProviderId; model: string }
  | { ok: false; error: string; status: number; detail?: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChatHistoryMessage(
  value: unknown,
): value is ChatInput["history"][number] {
  return (
    isRecord(value) &&
    (value.role === "user" || value.role === "assistant") &&
    typeof value.content === "string"
  );
}

export function parseChatInput(value: unknown): ChatInput {
  if (
    !isRecord(value) ||
    typeof value.message !== "string" ||
    typeof value.worldBrief !== "string" ||
    !Array.isArray(value.history) ||
    !value.history.every(isChatHistoryMessage) ||
    (value.contextText !== undefined && typeof value.contextText !== "string") ||
    (value.imageDataUrl !== undefined && typeof value.imageDataUrl !== "string")
  ) {
    throw new Error("Invalid chat request.");
  }

  const history = value.history.filter(isChatHistoryMessage).map((entry) => ({
    role: entry.role,
    content: entry.content,
  }));

  const preferredProvider =
    typeof value.preferredProvider === "string" &&
    MODEL_PROVIDERS.includes(value.preferredProvider as ModelProviderPreference)
      ? (value.preferredProvider as ModelProviderPreference)
      : "auto";
  const allowLocalFallback =
    typeof value.allowLocalFallback === "boolean" ? value.allowLocalFallback : true;

  return {
    worldBrief: value.worldBrief,
    history,
    message: value.message,
    contextText: typeof value.contextText === "string" ? value.contextText : undefined,
    imageDataUrl: typeof value.imageDataUrl === "string" ? value.imageDataUrl : undefined,
    preferredProvider,
    allowLocalFallback,
  };
}

function formatCalendar(events: Array<{ summary: string; start: string; end: string }>): string {
  if (events.length === 0) return "Nothing on the calendar in the near term.";
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  return events
    .map((event) => {
      const when =
        event.start && !Number.isNaN(Date.parse(event.start))
          ? fmt.format(new Date(event.start))
          : event.start;
      return `- ${when}: ${event.summary}`;
    })
    .join("\n");
}

export async function createChatCompletionResponse(
  userId: string,
  data: ChatInput,
  options: { stream: boolean; signal?: AbortSignal },
): Promise<ChatRequestResult> {
  const history = data.history
    .slice(-CHAT_LIMITS.historyMessages)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, CHAT_LIMITS.historyMessageChars),
    }));

  const events = await getUpcomingEvents(userId).catch(() => null);
  const calendarMessages = events
    ? [
        {
          role: "system" as const,
          content: `CALENDAR (next ${events.length} events)\n${formatCalendar(events)}`,
        },
      ]
    : [];

  const contextText = data.contextText?.slice(0, CHAT_LIMITS.contextChars) ?? "";
  const imageDataUrl = data.imageDataUrl ?? "";
  if (
    imageDataUrl &&
    (imageDataUrl.length > CHAT_LIMITS.imageDataUrlChars ||
      !/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(imageDataUrl))
  ) {
    return {
      ok: false,
      status: 400,
      error: "The screen capture is invalid or too large. Please capture it again.",
    };
  }

  const userText = [
    data.message.slice(0, CHAT_LIMITS.messageChars),
    contextText ? `USER-SELECTED FILE CONTEXT (read-only)\n${contextText}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const userContent = imageDataUrl
    ? [
        { type: "text", text: userText || "Please describe this screen." },
        { type: "image_url", image_url: { url: imageDataUrl } },
      ]
    : userText;
  const messages = [
    { role: "system", content: CHIEF_SYSTEM },
    ...calendarMessages,
    {
      role: "system",
      content: `WORLD MODEL\n${data.worldBrief.slice(0, CHAT_LIMITS.worldBriefChars)}`,
    },
    ...history,
    { role: "user", content: userContent },
  ];

  const routed = await executeRoutedChatCompletion({
    messages,
    temperature: 0.6,
    maxTokens: 1400,
    stream: options.stream,
    jsonMode: true,
    vision: Boolean(imageDataUrl),
    preferred: data.preferredProvider,
    allowLocalFallback: data.allowLocalFallback,
    signal: options.signal,
  });

  if (!routed.ok) {
    return routed;
  }

  return {
    ok: true,
    response: routed.response,
    provider: routed.provider,
    model: routed.model,
  };
}
