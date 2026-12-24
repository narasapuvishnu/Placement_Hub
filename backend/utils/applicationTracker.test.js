const test = require("node:test");
const assert = require("node:assert/strict");
const JobApplication = require("../models/JobApplication");

test("JobApplication schema supports manual entries, history audit trail, and legacy Selected", () => {
  const doc = new JobApplication({
    user: "507f1f77bcf86cd799439011",
    isManual: true,
    manualCompany: "Acme Corp",
    manualTitle: "Java Intern",
    status: "Selected",
    originalStatus: "Selected",
    confirmedByUser: true,
    history: [
      { fromStatus: "Saved", toStatus: "Applied", source: "user", actor: "507f1f77bcf86cd799439011" },
    ],
  });

  const err = doc.validateSync();
  assert.equal(err, undefined);
  assert.equal(doc.isManual, true);
  assert.equal(doc.history.length, 1);
  assert.equal(doc.history[0].toStatus, "Applied");
});
