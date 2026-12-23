const normalizeDuplicateKey = ({ company, role, title, interviewDate, batchYear }) =>
  [company, role, title, interviewDate || batchYear || "unknown"]
    .map((value) => String(value || "").trim().toLowerCase().replace(/\s+/g, " "))
    .join("|");

const validateSourceUrl = (value) => {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return url.toString();
  } catch {
    return null;
  }
};

const toPublicExperience = (experience) => {
  const {
    reports,
    duplicateKey,
    moderationStatus,
    sourceReviewedAt,
    salaryDetails,
    ...publicExperience
  } = experience;

  return {
    ...publicExperience,
    salaryDetails: "",
    sourceStatus: experience.sourceUrl
      ? "Candidate-reported with source"
      : experience.moderationStatus === "Published" && experience.sourceType === "Candidate-submitted"
        ? "Community-submitted"
        : "Unverified legacy",
    upvotesCount: experience.upvotes?.length || 0,
  };
};

module.exports = { normalizeDuplicateKey, validateSourceUrl, toPublicExperience };