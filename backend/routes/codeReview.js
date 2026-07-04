const express = require("express");
const requireAuth = require("../middleware/auth");
const CodeReview = require("../models/CodeReview");
const { askClaude } = require("../utils/aiClient");

const router = express.Router();

const SYSTEM_PROMPT = `You are a senior software engineer mentoring a computer science student.
Review the submitted code and respond in this exact structure using markdown:

## Summary
One or two sentences on what the code does and overall quality.

## Issues Found
Bullet list of bugs, edge cases, or correctness problems. If none, say "No correctness issues found."

## Improvements
Bullet list of suggestions for readability, performance, and best practices.

## Corrected / Improved Code
A revised code block, only if changes are meaningfully needed.

## Score
A single line: "Score: X/10" reflecting overall code quality.

Be direct, specific, and educational. Reference exact line behavior where relevant. Do not pad with generic praise.`;

// POST /api/code-review
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, language, code } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ error: "Please provide code to review." });
    }

    const prompt = `Language: ${language || "unspecified"}\n\nCode:\n\`\`\`\n${code}\n\`\`\``;
    const review = await askClaude(SYSTEM_PROMPT, prompt, 2000);

    const scoreMatch = review.match(/Score:\s*(\d+(?:\.\d+)?)\s*\/\s*10/i);
    const score = scoreMatch ? parseFloat(scoreMatch[1]) : null;

    const saved = await CodeReview.create({
      user: req.userId,
      title: title || "Untitled snippet",
      language: language || "javascript",
      code,
      review,
      score,
    });

    res.status(201).json({ result: saved });
  } catch (err) {
    res.status(500).json({ error: "Code review failed.", details: err.message });
  }
});

// GET /api/code-review (history)
router.get("/", requireAuth, async (req, res) => {
  const items = await CodeReview.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json({ items });
});

// GET /api/code-review/:id
router.get("/:id", requireAuth, async (req, res) => {
  const item = await CodeReview.findOne({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ error: "Review not found." });
  res.json({ item });
});

// DELETE /api/code-review/:id
router.delete("/:id", requireAuth, async (req, res) => {
  await CodeReview.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});

module.exports = router;
