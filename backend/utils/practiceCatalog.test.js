const test = require("node:test");
const assert = require("node:assert/strict");
const { buildPracticeCatalog50 } = require("../services/practiceCatalogData");

test("Practice catalog provides >= 50 unique problems in each of DSA, SQL, Aptitude, and System Design", () => {
  const catalog = buildPracticeCatalog50();
  const byCat = { DSA: 0, SQL: 0, Aptitude: 0, "System Design": 0 };
  const titles = new Set();

  for (const q of catalog) {
    byCat[q.category] = (byCat[q.category] || 0) + 1;
    assert.equal(titles.has(q.title), false, `Duplicate title found: ${q.title}`);
    titles.add(q.title);
  }

  assert.ok(byCat.DSA >= 50, `Expected >= 50 DSA, got ${byCat.DSA}`);
  assert.ok(byCat.SQL >= 50, `Expected >= 50 SQL, got ${byCat.SQL}`);
  assert.ok(byCat.Aptitude >= 50, `Expected >= 50 Aptitude, got ${byCat.Aptitude}`);
  assert.ok(byCat["System Design"] >= 50, `Expected >= 50 System Design, got ${byCat["System Design"]}`);
});
