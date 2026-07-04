const mongoose = require("mongoose");

const codeReviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "Untitled snippet" },
    language: { type: String, default: "javascript" },
    code: { type: String, required: true },
    review: { type: String, required: true },
    score: { type: Number, min: 0, max: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CodeReview", codeReviewSchema);
