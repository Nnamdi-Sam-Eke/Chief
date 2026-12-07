import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { parseCompanionReply } from "@/lib/ai/chat-response";
import type { ChatInput } from "@/lib/ai/chat-provider.server";

export const talkToChief = createServerFn({ method: "POST" })
  .validator((input: ChatInput) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { createChatCompletionResponse } = await import("@/lib/ai/chat-provider.server");
    const completion = await createChatCompletionResponse(context.userId, data, { stream: false });
    if (!completion.ok) {
      return {
        ok: false as const,
        error: completion.error,
        detail: completion.detail,
      };
    }

    const body = (await completion.response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = body.choices?.[0]?.message?.content ?? "";
    if (!text) {
      return { ok: false as const, error: "Chief returned an empty thought." };
    }

    return { ok: true as const, data: parseCompanionReply(text) };
  });
