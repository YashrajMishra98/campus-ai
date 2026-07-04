const mongoose = require("mongoose");

const projectAnalysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    projectName: { type: String, default: "Untitled project" },
    description: { type: String, required: true },
    techStack: { type: String, default: "" },
    analysis: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProjectAnalysis", projectAnalysisSchema);
