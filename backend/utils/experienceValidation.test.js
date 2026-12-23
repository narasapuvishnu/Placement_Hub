const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeDuplicateKey, validateSourceUrl, toPublicExperience } = require("./experienceValidation");

test("normalizes equivalent report keys consistently", () => {
  const first = normalizeDuplicateKey({ company: "Acme", role: "SWE", title: "Campus 2026", batchYear: 2026 });
  const second = normalizeDuplicateKey({ company: " acme ", role: "swe", title: "Campus   2026", batchYear: 2026 });
  assert.equal(first, second);
});

test("accepts only absolute HTTP or HTTPS source URLs", () => {
  assert.equal(validateSourceUrl("https://example.com/report"), "https://example.com/report");
  assert.equal(validateSourceUrl("javascript:alert(1)"), null);
  assert.equal(validateSourceUrl("not a url"), null);
  assert.equal(validateSourceUrl(""), "");
});

test("public story projection excludes report details and duplicate keys", () => {
  const result = toPublicExperience({
    title: "A candidate report",
    sourceUrl: "https://example.com/report",
    moderationStatus: "Published",
    duplicateKey: "private-key",
    sourceReviewedAt: new Date(),
    salaryDetails: "private salary",
    reports: [{ reason: "personal report", user: "user-id" }],
    upvotes: [],
  });

  assert.equal(result.title, "A candidate report");
  assert.equal(result.salaryDetails, "");
  assert.equal("reports" in result, false);
  assert.equal("duplicateKey" in result, false);
  assert.equal("moderationStatus" in result, false);
  assert.equal("sourceReviewedAt" in result, false);
});