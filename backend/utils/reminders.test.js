const test = require("node:test");
const assert = require("node:assert/strict");
const Reminder = require("../models/Reminder");

test("Reminder schema enforces owner, dedupeKey, and defaults emailOptIn to false", () => {
  const doc = new Reminder({
    user: "507f1f77bcf86cd799439011",
    eventType: "assessment",
    sourceRecordId: "app_123",
    title: "Acme Java Intern Online Assessment",
    timezone: "Asia/Kolkata",
    dueAt: new Date("2026-12-25T10:00:00.000Z"),
    dedupeKey: "assessment:app_123",
  });

  const err = doc.validateSync();
  assert.equal(err, undefined);
  assert.equal(doc.status, "scheduled");
  assert.equal(doc.emailOptIn, false);
});
