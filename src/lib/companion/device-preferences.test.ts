import assert from "node:assert/strict";
import test from "node:test";
import { toSyncedWorldData } from "./world-sync.ts";

test("device-only settings are excluded from account sync", () => {
  const synced = toSyncedWorldData({
    alwaysListening: true,
    screenContextEnabled: true,
    voiceEnabled: true,
  });

  assert.equal("alwaysListening" in synced, false);
  assert.equal("screenContextEnabled" in synced, false);
  assert.equal(synced.voiceEnabled, true);
});
