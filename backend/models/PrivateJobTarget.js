const mongoose = require("mongoose");

const privateJobTargetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    role: { type: String, required: true, trim: true },
    employer: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    sourceUrl: { type: String, default: "" },
    deadline: { type: Date, default: null },
    isPrivate: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PrivateJobTarget", privateJobTargetSchema);
