const test = require("node:test");
const assert = require("node:assert/strict");
const { runDryRunImport } = require("./contentManifest");

test("runDryRunImport inserts new items on first run and zero duplicates on second run", () => {
  const items = [
    { slug: "two-sum", title: "Two Sum" },
    { slug: "left-join-report", title: "Left Join Report" },
    { slug: "two-sum", title: "Two Sum Duplicate" },
  ];

  const firstRun = runDryRunImport(items, new Set(), (x) => x.slug);
  assert.equal(firstRun.wouldInsert, 2);
  assert.equal(firstRun.duplicatesInManifest.length, 1);

  const existing = new Set(["two-sum", "left-join-report"]);
  const secondRun = runDryRunImport(items, existing, (x) => x.slug);
  assert.equal(secondRun.wouldInsert, 0);
  assert.equal(secondRun.wouldSkip, 2);
});
