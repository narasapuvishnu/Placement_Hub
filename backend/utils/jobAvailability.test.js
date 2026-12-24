const test = require("node:test");
const assert = require("node:assert/strict");
const {
  canonicalizeJobUrl,
  computeDeadlineEnd,
  isJobActive,
} = require("./jobAvailability");

test("canonicalizeJobUrl strips tracking params, hash, and trailing slash", () => {
  const a = canonicalizeJobUrl("https://boards.greenhouse.io/acme/jobs/123/?utm_source=linkedin#apply");
  const b = canonicalizeJobUrl("https://boards.greenhouse.io/acme/jobs/123");
  assert.equal(a, b);
});

test("computeDeadlineEnd respects publisher timezone for date-only deadlines", () => {
  const dateOnly = new Date("2026-12-24T00:00:00.000Z");
  const istEnd = computeDeadlineEnd(dateOnly, "Asia/Kolkata");
  // 2026-12-24 23:59:59.999 IST == 2026-12-24 18:29:59.999 UTC
  assert.equal(istEnd.toISOString(), "2026-12-24T18:29:59.999Z");
});

test("isJobActive excludes closed, sample, search_page, and expired jobs", () => {
  const now = new Date("2026-12-24T19:00:00.000Z");

  assert.equal(isJobActive({ status: "Open", isSample: false, listingType: "vacancy" }, now), true);
  assert.equal(isJobActive({ status: "Closed", isSample: false, listingType: "vacancy" }, now), false);
  assert.equal(isJobActive({ status: "Open", isSample: true, listingType: "vacancy" }, now), false);
  assert.equal(isJobActive({ status: "Open", isSample: false, listingType: "search_page" }, now), false);
  assert.equal(
    isJobActive({ status: "Open", deadline: "2026-12-24T00:00:00.000Z", deadlineTimezone: "Asia/Kolkata" }, now),
    false
  );
  assert.equal(
    isJobActive({ status: "Open", deadline: "2026-12-24T00:00:00.000Z", deadlineTimezone: "America/New_York" }, now),
    true
  );
});
