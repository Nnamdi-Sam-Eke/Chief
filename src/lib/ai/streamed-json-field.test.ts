import assert from "node:assert/strict";
import test from "node:test";

import { readRootJsonStringField } from "./streamed-json-field.ts";

test("reads partial JSON string values across escaped characters", () => {
  const prefix = readRootJsonStringField(
    '{"spoken":"A clear first line.\\nNext part',
    "spoken",
  );
  assert.deepEqual(prefix, { value: "A clear first line.\nNext part", complete: false });
});

test("finds only root fields and ignores similar text nested in values", () => {
  const json = '{"reply":"The word \\"spoken\\" is quoted.","mutations":{"spoken":"wrong"},"spoken":"right"}';
  assert.deepEqual(readRootJsonStringField(json, "spoken"), {
    value: "right",
    complete: true,
  });
  assert.deepEqual(readRootJsonStringField(json, "reply"), {
    value: 'The word "spoken" is quoted.',
    complete: true,
  });
});

test("waits for complete unicode escapes before exposing a streamed prefix", () => {
  assert.deepEqual(readRootJsonStringField('{"spoken":"\\u263', "spoken"), {
    value: "",
    complete: false,
  });
  assert.deepEqual(readRootJsonStringField('{"spoken":"\\u263A"}', "spoken"), {
    value: "☺",
    complete: true,
  });
});
