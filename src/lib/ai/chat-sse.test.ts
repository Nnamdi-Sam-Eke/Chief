import assert from "node:assert/strict";
import test from "node:test";

import { consumeChatEventStream } from "./chat-sse.ts";

function sseChunk(content: string): string {
  return `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\r\n\r\n`;
}

test("streams paraphrased speech before the written reply and parses final mutations", async () => {
  const modelChunks = [
    '{"spoken":"A quick summary. ',
    'The important next step is clear.","reply":"Detailed answer',
    ' with an escaped newline.\\nSecond paragraph.","mutations":{"memories":[]}}',
  ];
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const wire = `${modelChunks.map(sseChunk).join("")}data: [DONE]\r\n\r\n`;
      for (let index = 0; index < wire.length; index += 13) {
        controller.enqueue(encoder.encode(wire.slice(index, index + 13)));
      }
      controller.close();
    },
  });
  const spoken: string[] = [];
  const replies: string[] = [];

  const result = await consumeChatEventStream(body, {
    onSpokenText: (text) => spoken.push(text),
    onReplyText: (text) => replies.push(text),
  });

  assert.equal(result.spoken, "A quick summary. The important next step is clear.");
  assert.equal(result.reply, "Detailed answer with an escaped newline.\nSecond paragraph.");
  assert.deepEqual(result.mutations, { memories: [] });
  assert.equal(spoken.join(""), result.spoken);
  assert.equal(replies[0], "Detailed answer");
  assert.equal(replies.at(-1), result.reply);
});

test("surfaces provider stream errors and incomplete streams", async () => {
  const encoder = new TextEncoder();
  const providerError = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ error: { message: "provider failed" } })}\n\n`),
      );
      controller.close();
    },
  });
  await assert.rejects(
    consumeChatEventStream(providerError, { onReplyText() {}, onSpokenText() {} }),
    /provider failed/,
  );

  const incomplete = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(sseChunk('{"spoken":"hello","reply":"partial"}')));
      controller.close();
    },
  });
  await assert.rejects(
    consumeChatEventStream(incomplete, { onReplyText() {}, onSpokenText() {} }),
    /ended unexpectedly/,
  );
});
