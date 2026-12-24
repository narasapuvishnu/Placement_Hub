const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    companyLogo: { type: String, default: "" },
    description: { type: String, required: true },
    responsibilities: [{ type: String }],
    location: { type: String, default: "Not specified" },
    skills: [{ type: String }],
    experience: { type: String, default: "Not specified" },
    employmentType: { type: String, default: "Not specified" },
    salary: { type: String, default: "Not specified" },
    batchEligible: [{ type: String }],
    degreeEligible: [{ type: String }],
    workMode: {
      type: String,
      enum: ["In-Office", "Remote", "Hybrid", "Not specified"],
      default: "Not specified",
    },
    category: {
      type: String,
      enum: ["OFF_CAMPUS", "ON_CAMPUS", "EXCLUSIVE", "INTERNSHIP"],
      default: "OFF_CAMPUS",
    },
    listingType: {
      type: String,
      enum: ["vacancy", "search_page"],
      default: "vacancy",
    },
    source: { type: String, default: "PlacementHub" },
    sourceUrl: { type: String },
    applyUrl: { type: String },
    canonicalUrl: { type: String, index: true },
    externalId: { type: String, index: true },
    sourceJobId: { type: String, index: true },
    deadline: { type: Date, default: null },
    deadlineTimezone: { type: String, default: "UTC" },
    isBatchExplicit: { type: Boolean, default: false },
    isDegreeExplicit: { type: Boolean, default: false },
    isExperienceExplicit: { type: Boolean, default: false },
    isDeadlineExplicit: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
    needsReview: { type: Boolean, default: false },
    lastSeenAt: { type: Date, default: null },
    lastCheckedAt: { type: Date, default: null },
    status: { type: String, enum: ["Open", "Closed"], default: "Open" },
  },
  { timestamps: true }
);

jobSchema.index({ source: 1, sourceJobId: 1 }, { sparse: true });

module.exports = mongoose.model("Job", jobSchema);
