const mongoose = require("mongoose");

const resumeVersionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    targetRole: { type: String, default: "", trim: true },
    targetCompany: { type: String, default: "", trim: true },
    content: { type: String, required: true },
    isMaster: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ResumeVersion", resumeVersionSchema);
