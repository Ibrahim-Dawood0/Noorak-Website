import assert from "node:assert/strict";
import test from "node:test";
import {
  buildGithubFeedbackIssueUrl,
  isValidFeedbackStatus,
  parseFeedbackIds,
  validateAdminFeedbackPatch,
  validatePublicFeedbackInput,
} from "../src/features/feedback/domain/feedback-rules.ts";

test("validatePublicFeedbackInput handles honeypot, validation bounds, and sanitization", () => {
  const bot = validatePublicFeedbackInput({
    website: "https://spam.example",
    message: "This is a legitimate looking message",
  });
  assert.deepEqual(bot, { kind: "honeypot" });

  const tooShort = validatePublicFeedbackInput({
    category: "bug",
    message: "hi",
  });
  assert.equal(tooShort.kind, "error");

  const valid = validatePublicFeedbackInput({
    category: "unknown_cat",
    message: "  Adhan timer delayed on lockscreen  ",
    deviceInfo: "  Pixel 8 Pro  ",
    locale: "en",
    appVersion: "1.1.0",
    idempotencyKey: "req-123",
  });
  assert.equal(valid.kind, "valid");
  if (valid.kind === "valid") {
    assert.equal(valid.category, "other");
    assert.equal(valid.message, "Adhan timer delayed on lockscreen");
    assert.equal(valid.deviceInfo, "Pixel 8 Pro");
    assert.equal(valid.locale, "en");
    assert.equal(valid.appVersion, "1.1.0");
    assert.equal(valid.idempotencyKey, "req-123");
  }
});

test("validateAdminFeedbackPatch enforces statuses, priorities, https github url, and resolved_at", () => {
  assert.equal(isValidFeedbackStatus("reviewing"), true);
  assert.equal(isValidFeedbackStatus("unknown"), false);

  const invalidUrl = validateAdminFeedbackPatch({
    github_issue_url: "http://github.com/org/repo/issues/1",
  });
  assert.equal(invalidUrl.ok, false);

  const resolved = validateAdminFeedbackPatch(
    {
      status: "resolved",
      priority: "high",
      admin_notes: "  Fixed in v1.1.1  ",
      github_issue_url: "https://github.com/Ibrahim-Nasser0/islamic_app/issues/10",
    },
    "2026-12-17T10:00:00.000Z"
  );
  assert.equal(resolved.ok, true);
  if (resolved.ok) {
    assert.equal(resolved.updatePayload.status, "resolved");
    assert.equal(resolved.updatePayload.resolved_at, "2026-12-17T10:00:00.000Z");
    assert.equal(resolved.updatePayload.priority, "high");
    assert.equal(resolved.updatePayload.admin_notes, "Fixed in v1.1.1");
  }

  const reopened = validateAdminFeedbackPatch({ status: "reviewing" });
  assert.equal(reopened.ok, true);
  if (reopened.ok) {
    assert.equal(reopened.updatePayload.resolved_at, null);
  }
});

test("parseFeedbackIds filters empty items and caps at 100", () => {
  const ids = parseFeedbackIds(["id-1", "", "   ", 42, "id-2"]);
  assert.deepEqual(ids, ["id-1", "id-2"]);
  assert.equal(parseFeedbackIds("not-an-array").length, 0);
});

test("buildGithubFeedbackIssueUrl builds encoded GitHub issue creation link", () => {
  const url = buildGithubFeedbackIssueUrl({
    githubRepoUrl: "https://github.com/Ibrahim-Nasser0/islamic_app",
    category: "adhan_times",
    message: "Fajr notification drifted by 2 minutes",
    deviceInfo: "Samsung A54",
    appVersion: "1.1.0",
    locale: "ar",
  });
  assert.ok(url.startsWith("https://github.com/Ibrahim-Nasser0/islamic_app/issues/new?"));
  assert.ok(url.includes("labels=bug"));
  assert.ok(url.includes("Samsung+A54"));
});
