import { parseCompanionReply, type ParsedCompanionReply } from "./chat-response.ts";
import { readRootJsonStringField } from "./streamed-json-field.ts";

type StreamOptions = {
  onReplyText: (text: string) => void;
  onSpokenText: (text: string) => void;
};

type GroqStreamEvent = {
  error?: { message?: string };
  choices?: Array<{
    delta?: { content?: string | null };
  }>;
};

export async function consumeChatEventStream(
  body: ReadableStream<Uint8Array>,
  options: StreamOptions,
): Promise<ParsedCompanionReply> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let eventBuffer = "";
  let modelText = "";
  let replySent = "";
  let spokenSent = "";
  let streamFinished = false;

  function consumeLine(line: string) {
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trimStart();
    if (payload === "[DONE]") {
      streamFinished = true;
      return;
    }

    let event: GroqStreamEvent;
    try {
      event = JSON.parse(payload) as GroqStreamEvent;
    } catch {
      throw new Error("Chief returned an invalid streaming event.");
    }
    if (event.error?.message) throw new Error(event.error.message);

    const delta = event.choices?.[0]?.delta?.content;
    if (typeof delta !== "string" || !delta) return;
    modelText += delta;

    const spoken = readRootJsonStringField(modelText, "spoken")?.value;
    if (spoken && spoken.startsWith(spokenSent)) {
      const newText = spoken.slice(spokenSent.length);
      spokenSent = spoken;
      if (newText) options.onSpokenText(newText);
    }
    const reply = readRootJsonStringField(modelText, "reply")?.value;
    if (reply && reply.startsWith(replySent)) {
      replySent = reply;
      options.onReplyText(reply);
    }
  }

  try {
    while (!streamFinished) {
      const { done, value } = await reader.read();
      if (done) break;
      eventBuffer += decoder.decode(value, { stream: true });

      let lineEnd = eventBuffer.indexOf("\n");
      while (lineEnd !== -1) {
        const line = eventBuffer.slice(0, lineEnd).replace(/\r$/, "");
        eventBuffer = eventBuffer.slice(lineEnd + 1);
        consumeLine(line);
        lineEnd = eventBuffer.indexOf("\n");
      }
    }
    eventBuffer += decoder.decode();
    if (eventBuffer.trim()) consumeLine(eventBuffer.replace(/\r$/, ""));
  } catch (error) {
    try {
      await reader.cancel(error);
    } catch {
      // Preserve the stream error; cancelling the reader is best-effort cleanup.
    }
    throw error;
  } finally {
    reader.releaseLock();
  }

  if (!streamFinished) throw new Error("Chief's response stream ended unexpectedly.");
  const result = parseCompanionReply(modelText);
  if (result.reply !== replySent) options.onReplyText(result.reply);
  return result;
}
