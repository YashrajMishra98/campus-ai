const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctIndex: Number,
  explanation: String,
});

const quizSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    questions: [questionSchema],
    lastScore: { type: Number, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
