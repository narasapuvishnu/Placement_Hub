// Shared job availability, deadline, and canonical URL rules

const canonicalizeJobUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.hash = "";
    const dropParams = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref", "gh_src"];
    dropParams.forEach((p) => parsed.searchParams.delete(p));
    let href = parsed.toString();
    if (href.endsWith("/")) href = href.slice(0, -1);
    return href.toLowerCase();
  } catch {
    return rawUrl.trim().toLowerCase();
  }
};

/**
 * Compute the effective end-of-day timestamp for date-only deadlines
 * in the publisher's timezone (e.g., "Asia/Kolkata", "UTC", "America/New_York").
 */
const computeDeadlineEnd = (deadline, timezone = "UTC") => {
  if (!deadline) return null;
  const d = new Date(deadline);
  if (Number.isNaN(d.getTime())) return null;

  // If time is midnight UTC (date-only), treat it as 23:59:59.999 in the publisher's timezone
  const isDateOnly =
    d.getUTCHours() === 0 &&
    d.getUTCMinutes() === 0 &&
    d.getUTCSeconds() === 0 &&
    d.getUTCMilliseconds() === 0;

  if (!isDateOnly) return d;

  try {
    const dateStr = d.toISOString().slice(0, 10); // YYYY-MM-DD
    // Approximate offset by formatting a known UTC noon in the target timezone
    const probe = new Date(`${dateStr}T12:00:00Z`);
    const tzParts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone || "UTC",
      timeZoneName: "shortOffset",
    }).formatToParts(probe);
    const offsetPart = tzParts.find((p) => p.type === "timeZoneName")?.value || "GMT";
    const match = offsetPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    let offsetMinutes = 0;
    if (match) {
      const sign = match[1] === "-" ? -1 : 1;
      const hrs = Number(match[2] || 0);
      const mins = Number(match[3] || 0);
      offsetMinutes = sign * (hrs * 60 + mins);
    }
    // End of day in target timezone = 23:59:59.999 local - offsetMinutes
    const endUtcMs = Date.parse(`${dateStr}T23:59:59.999Z`) - offsetMinutes * 60 * 1000;
    return new Date(endUtcMs);
  } catch {
    return new Date(Date.parse(`${d.toISOString().slice(0, 10)}T23:59:59.999Z`));
  }
};

/**
 * Single shared availability rule used across browse, counts,
 * recommendations, company pages, and job details.
 */
const isJobActive = (job, now = new Date()) => {
  if (!job) return false;
  if (job.status !== "Open") return false;
  if (job.isSample === true) return false;
  if (job.listingType === "search_page") return false;
  if (job.deadline) {
    const effectiveEnd = computeDeadlineEnd(job.deadline, job.deadlineTimezone || "UTC");
    if (effectiveEnd && effectiveEnd < now) return false;
  }
  return true;
};

/**
 * MongoDB query filter matching active, real vacancies.
 */
const buildActiveJobFilter = (now = new Date()) => ({
  status: "Open",
  isSample: { $ne: true },
  listingType: { $ne: "search_page" },
  $or: [{ deadline: null }, { deadline: { $exists: false } }, { deadline: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } }],
});

module.exports = {
  canonicalizeJobUrl,
  computeDeadlineEnd,
  isJobActive,
  buildActiveJobFilter,
};
