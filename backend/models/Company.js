const mongoose = require("mongoose");

const InterviewRoundSchema = new mongoose.Schema(
  {
    roundNumber: Number,
    name: String,
    roundType: String,
    duration: String,
    description: String,
    tips: String,
  },
  { _id: false }
);

const CompanyEvidenceSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    evidenceType: {
      type: String,
      enum: ["Employer-confirmed", "Candidate-reported", "Preparation-suggestion"],
      required: true,
    },
    sourceUrl: { type: String, default: "" },
    reviewedAt: { type: Date, default: null },
  },
  { _id: false }
);

const CompanySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    logo: {
      type: String,
      default: "",
    },
    website: {
      type: String,
      default: "",
    },
    industry: {
      type: String,
      default: "Technology",
    },
    companyTypes: [{
      type: String,
      enum: ["Service-based", "Product-based", "Startup", "Multinational", "Indian IT"],
    }],
    headquarters: {
      type: String,
      default: "Global",
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard", "Very Hard"],
      default: "Medium",
    },
    hiringRoles: [
      {
        type: String,
      },
    ],
    interviewRounds: [InterviewRoundSchema],
    frequentTopics: [
      {
        type: String,
      },
    ],
    salaryRange: {
      type: String,
      default: "",
    },
    evidenceItems: [CompanyEvidenceSchema],
    sourceStatus: {
      type: String,
      enum: ["reviewed", "unreviewed", "unverified-legacy"],
      default: "unverified-legacy",
    },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", CompanySchema);
