const mongoose = require("mongoose");

const prepTaskSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true },
    title: { type: String, required: true },
    topic: { type: String, default: "SQL" },
    estimatedMinutes: { type: Number, default: 15 },
    whyItMatters: { type: String, default: "" },
    completed: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
    nextReviewAt: { type: Date, default: null },
    followUpNote: { type: String, default: "" },
  },
  { _id: false }
);

const prepPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetRole: { type: String, required: true },
    targetCompany: { type: String, default: "Target Employer" },
    resumeVersion: { type: String, default: "" },
    minutesPerDay: { type: Number, enum: [15, 30, 60], default: 30 },
    focusArea: { type: String, default: "" },
    deadline: { type: Date, default: null },
    applyUrl: { type: String, default: "" },
    tasks: [prepTaskSchema],
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PrepPlan", prepPlanSchema);
