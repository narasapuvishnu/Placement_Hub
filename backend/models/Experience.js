const mongoose = require("mongoose");

const ExperienceRoundSchema = new mongoose.Schema({
  roundName: {
    type: String,
    required: true,
  },
  roundType: {
    type: String,
    enum: ["Online Assessment", "Technical Coding", "System Design", "Behavioral / HR", "Bar Raiser"],
    default: "Technical Coding",
  },
  description: {
    type: String,
    required: true,
  },
  questionsAsked: [
    {
      type: String,
    },
  ],
  tips: {
    type: String,
    default: "",
  },
});

const ExperienceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    companyLogo: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    outcome: {
      type: String,
      enum: ["Offered", "Rejected", "Pending", "Declined", "Selected", "Not reported"],
      default: "Not reported",
    },
    batchYear: {
      type: Number,
      default: null,
    },
    jobType: {
      type: String,
      enum: ["Full-Time", "Internship", "Co-Op", "Scholarship", "Not reported"],
      default: "Not reported",
    },
    experienceLevel: {
      type: String,
      enum: ["Internship", "Fresher", "Entry-level", "Student", "Not reported"],
      default: "Not reported",
    },
    interviewDate: { type: Date, default: null },
    reportedAt: { type: Date, default: null },
    sourceReviewedAt: { type: Date, default: null },
    sourceUrl: { type: String, trim: true, default: "" },
    sourceType: {
      type: String,
      enum: ["Candidate-submitted", "Public-candidate-report", "Unverified-legacy"],
      default: "Candidate-submitted",
    },
    moderationStatus: {
      type: String,
      enum: ["Pending", "Published", "Rejected", "Archived"],
      default: "Pending",
    },
    duplicateKey: { type: String, trim: true, default: undefined },
    reports: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      reason: { type: String, required: true, trim: true, maxlength: 500 },
      createdAt: { type: Date, default: Date.now },
    }],
    overallDifficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard", "Very Hard", "Not reported"],
      default: "Not reported",
    },
    salaryDetails: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "Remote / Onsite",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
    },
    rounds: [ExperienceRoundSchema],
    tags: [
      {
        type: String,
      },
    ],
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

ExperienceSchema.index({ moderationStatus: 1, interviewDate: -1, createdAt: -1 });
ExperienceSchema.index({ duplicateKey: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Experience", ExperienceSchema);
