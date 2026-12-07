import { CHAT_LIMITS } from "@/lib/ai/chat-limits";
import { CHIEF_SYSTEM } from "@/lib/companion/world-brief";
import { getUpcomingEvents } from "@/lib/integrations/google-calendar.server";

export type ChatInput = {
  worldBrief: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  message: string;
  contextText?: string;
  imageDataUrl?: string;
};

type ChatRequestResult =
  | { ok: true; response: Response }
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

  return {
    worldBrief: value.worldBrief,
    history,
    message: value.message,
    contextText: typeof value.contextText === "string" ? value.contextText : undefined,
    imageDataUrl: typeof value.imageDataUrl === "string" ? value.imageDataUrl : undefined,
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
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: "Chief is not connected in this environment.",
    };
  }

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

  const model = imageDataUrl
    ? process.env.GROQ_VISION_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct"
    : process.env.GROQ_MODEL || "openai/gpt-oss-20b";

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.6,
      max_tokens: 1400,
      response_format: { type: "json_object" },
      stream: options.stream,
    }),
    signal: options.signal,
  });

  if (!response.ok) {
    let detail: string;
    try {
      detail = (await response.text()).slice(0, 240);
    } catch (error) {
      detail = `Could not read the provider error: ${error instanceof Error ? error.message : "unknown error"}`;
    }
    return {
      ok: false,
      status: response.status,
      error: `Chief couldn't reach the reasoning layer (${response.status}).`,
      detail,
    };
  }

  return { ok: true, response };
}
