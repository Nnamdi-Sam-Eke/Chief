import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { authorizeSavedEmailDraft } from "./email-policy.ts";

const draft = {
  id: "draft-1",
  kind: "email",
  title: "Project update",
  to: "team@example.com",
  subject: "Project update",
  body: "The pilot is ready.",
};

function world(emailSend: string = "ask") {
  return {
    policy: { emailSend },
    drafts: [draft],
  };
}

const submission = {
  draftId: draft.id,
  to: draft.to,
  subject: draft.subject,
  body: draft.body,
};

describe("saved email send authorization", () => {
  it("allows a matching saved draft with prepare permission", () => {
    assert.deepEqual(authorizeSavedEmailDraft(world(), submission), { allowed: true });
    assert.deepEqual(
      authorizeSavedEmailDraft(JSON.stringify(world("prepare")), submission),
      { allowed: true },
    );
  });

  it("rejects disabled permissions, unsaved drafts, and tampered content", () => {
    assert.equal(authorizeSavedEmailDraft(world("observe"), submission).allowed, false);
    assert.equal(
      authorizeSavedEmailDraft(world(), { ...submission, draftId: "other" }).allowed,
      false,
    );
    assert.equal(
      authorizeSavedEmailDraft(world(), { ...submission, body: "Different message" }).allowed,
      false,
    );
  });

  it("rejects malformed or oversized submissions", () => {
    assert.equal(
      authorizeSavedEmailDraft(world(), { ...submission, to: "not-an-email" }).allowed,
      false,
    );
    assert.equal(
      authorizeSavedEmailDraft(world(), { ...submission, body: "x".repeat(50_001) }).allowed,
      false,
    );
    assert.equal(authorizeSavedEmailDraft("{", submission).allowed, false);
  });
});
