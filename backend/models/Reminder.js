const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      enum: ["assessment", "review", "vacancy"],
      default: "assessment",
    },
    sourceRecordId: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    timezone: { type: String, default: "UTC" },
    dueAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ["scheduled", "snoozed", "dismissed", "cancelled", "delivered"],
      default: "scheduled",
    },
    dedupeKey: { type: String, required: true },
    emailOptIn: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reminderSchema.index({ user: 1, dedupeKey: 1 }, { unique: true });

module.exports = mongoose.model("Reminder", reminderSchema);
