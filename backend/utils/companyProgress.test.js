const test = require("node:test");
const assert = require("node:assert/strict");
const { COMPANY_CHECKLIST, normalizeCompanyChecklist } = require("./companyProgress");

test("normalizes valid checklist updates to the allowed keys", () => {
  const result = normalizeCompanyChecklist([{ key: "coding", completed: true }]);

  assert.equal(result.length, COMPANY_CHECKLIST.length);
  assert.equal(result.find((item) => item.key === "coding").completed, true);
  assert.equal(result.find((item) => item.key === "aptitude").completed, false);
});

test("rejects unknown, duplicate, or malformed checklist items", () => {
  assert.equal(normalizeCompanyChecklist([{ key: "invented", completed: true }]), null);
  assert.equal(normalizeCompanyChecklist([
    { key: "coding", completed: true },
    { key: "coding", completed: false },
  ]), null);
  assert.equal(normalizeCompanyChecklist([{ key: "coding", completed: "yes" }]), null);
  assert.equal(normalizeCompanyChecklist("coding"), null);
});