import { getBearerToken } from "@/lib/auth/client";
import type { ChatInput } from "@/lib/ai/chat-provider.server";
import { consumeChatEventStream } from "@/lib/ai/chat-sse";
import type { ParsedCompanionReply } from "@/lib/ai/chat-response";

export async function streamChatResponse(
  input: ChatInput,
  options: {
    signal: AbortSignal;
    onReplyText: (text: string) => void;
    onSpokenText: (text: string) => void;
  },
): Promise<ParsedCompanionReply> {
  const headers = new Headers({ "Content-Type": "application/json" });
  const bearerToken = getBearerToken();
  if (bearerToken) headers.set("Authorization", `Bearer ${bearerToken}`);

  const response = await fetch("/api/chat/stream", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers,
    body: JSON.stringify(input),
    signal: options.signal,
  });
  if (!response.ok) {
    let message = `Chat request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the HTTP status as the surfaced error when no JSON body is available.
    }
    throw new Error(message);
  }
  if (!response.body) throw new Error("The chat stream was empty.");
  return consumeChatEventStream(response.body, options);
}
