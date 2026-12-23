const mongoose = require("mongoose");

const checklistItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

const companyPreparationProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    checklist: { type: [checklistItemSchema], default: [] },
  },
  { timestamps: true }
);

companyPreparationProgressSchema.index({ user: 1, company: 1 }, { unique: true });

module.exports = mongoose.model("CompanyPreparationProgress", companyPreparationProgressSchema);