const mongoose = require("mongoose");

const historyEntrySchema = new mongoose.Schema(
  {
    fromStatus: String,
    toStatus: String,
    changedAt: { type: Date, default: Date.now },
    source: { type: String, default: "user" },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false }
);

const jobApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", default: null },
    isManual: { type: Boolean, default: false },
    manualCompany: { type: String, default: "" },
    manualTitle: { type: String, default: "" },
    manualUrl: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Saved", "Applied", "Assessment", "Interview", "Offer", "Rejected", "Withdrawn", "Selected"],
      default: "Saved",
    },
    originalStatus: { type: String, default: "" },
    confirmedByUser: { type: Boolean, default: false },
    resumeVersion: { type: String, default: "" },
    assessmentDate: { type: Date, default: null },
    nextAction: { type: String, default: "" },
    reminderAt: { type: Date, default: null },
    notes: { type: String, default: "" },
    history: [historyEntrySchema],
  },
  { timestamps: true }
);

jobApplicationSchema.index(
  { user: 1, job: 1 },
  { unique: true, partialFilterExpression: { job: { $type: "objectId" } } }
);

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
