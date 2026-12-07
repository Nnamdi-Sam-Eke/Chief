import assert from "node:assert/strict";
import test from "node:test";
import { getLocalSpeechAvailability, installLocalSpeechModel } from "./local-speech-api.ts";

function mockSpeechRecognition(Ctor: unknown) {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { SpeechRecognition: Ctor },
  });
}

function restoreWindow(previous: PropertyDescriptor | undefined) {
  if (previous) Object.defineProperty(globalThis, "window", previous);
  else Reflect.deleteProperty(globalThis, "window");
}

test("local speech setup requires explicit on-device recognition controls", async (t) => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  t.after(() => restoreWindow(previousWindow));

  class BrowserRecognition {}
  mockSpeechRecognition(BrowserRecognition);
  assert.equal(await getLocalSpeechAvailability(), "unsupported");
  assert.equal(await installLocalSpeechModel(), false);
});

test("local speech setup requests the English command model and installs it", async (t) => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  t.after(() => restoreWindow(previousWindow));

  let availabilityOptions: unknown;
  let installOptions: unknown;
  class BrowserRecognition {
    static async available(options: unknown) {
      availabilityOptions = options;
      return "downloadable" as const;
    }

    static async install(options: unknown) {
      installOptions = options;
      return true;
    }
  }
  Object.defineProperty(BrowserRecognition.prototype, "processLocally", {
    configurable: true,
    get: () => false,
    set: () => undefined,
  });
  mockSpeechRecognition(BrowserRecognition);

  assert.equal(await getLocalSpeechAvailability(), "downloadable");
  assert.deepEqual(availabilityOptions, {
    langs: ["en-US"],
    quality: "command",
    processLocally: true,
  });
  assert.equal(await installLocalSpeechModel(), true);
  assert.deepEqual(installOptions, { langs: ["en-US"], quality: "command" });
});
