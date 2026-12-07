import assert from "node:assert/strict";
import test from "node:test";
import { isTerminalNativeSpeechError } from "./speech-input-errors.ts";

test("native speech failures that cannot recover stop the listening session", () => {
  for (const error of [
    "audio-capture",
    "bad-grammar",
    "language-not-supported",
    "network",
    "not-allowed",
    "service-not-allowed",
  ]) {
    assert.equal(isTerminalNativeSpeechError(error), true, error);
  }
});

test("ordinary silence and cancellation do not disable listening", () => {
  assert.equal(isTerminalNativeSpeechError("no-speech"), false);
  assert.equal(isTerminalNativeSpeechError("aborted"), false);
});
