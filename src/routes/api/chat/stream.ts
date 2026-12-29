import { createFileRoute } from "@tanstack/react-router";
import { createChatCompletionResponse, parseChatInput } from "@/lib/ai/chat-provider.server";
import { assertSameSiteRequest } from "@/lib/auth/isolation.server";
import { requireUserId } from "@/lib/auth/verify.server";

const MAX_CHAT_BODY_CHARS = 1_100_000;
const MAX_CHAT_BODY_BYTES = 1_300_000;

async function POST({ request }: { request: Request }): Promise<Response> {
  assertSameSiteRequest();
  const userId = await requireUserId();
  const rawBody = await request.text();
  if (
    rawBody.length > MAX_CHAT_BODY_CHARS ||
    new TextEncoder().encode(rawBody).byteLength > MAX_CHAT_BODY_BYTES
  ) {
    return Response.json({ error: "Chat request is too large." }, { status: 413 });
  }

  let input;
  try {
    input = parseChatInput(JSON.parse(rawBody) as unknown);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Invalid chat request." },
      { status: 400 },
    );
  }

  const result = await createChatCompletionResponse(userId, input, {
    stream: true,
    signal: request.signal,
  });
  if (!result.ok) {
    return Response.json(
      { error: result.error, detail: result.detail },
      { status: result.status },
    );
  }
  if (!result.response.body) {
    return Response.json({ error: "The reasoning layer returned an empty stream." }, { status: 502 });
  }

  return new Response(result.response.body, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
      "X-Chief-Provider": result.provider,
      "X-Chief-Model": result.model,
    },
  });
}

export const Route = createFileRoute("/api/chat/stream")({
  server: {
    handlers: {
      POST,
    },
  },
});
