import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { permissionAtLeast } from "./policy.ts";

describe("permissionAtLeast", () => {
  it("allows draft preparation from prepare upward, but not below it", () => {
    assert.equal(permissionAtLeast("observe", "prepare"), false);
    assert.equal(permissionAtLeast("suggest", "prepare"), false);
    assert.equal(permissionAtLeast("prepare", "prepare"), true);
    assert.equal(permissionAtLeast("ask", "prepare"), true);
    assert.equal(permissionAtLeast("execute", "prepare"), true);
    assert.equal(permissionAtLeast("autonomous", "prepare"), true);
  });

  it("requires execute for direct world-model mutations", () => {
    assert.equal(permissionAtLeast("ask", "execute"), false);
    assert.equal(permissionAtLeast("execute", "execute"), true);
    assert.equal(permissionAtLeast("autonomous", "execute"), true);
  });
});
