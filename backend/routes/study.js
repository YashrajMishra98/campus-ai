const express = require("express");
const requireAuth = require("../middleware/auth");
const Note = require("../models/Note");
const Quiz = require("../models/Quiz");
const QALog = require("../models/QALog");
const { askClaude } = require("../utils/aiClient");

const router = express.Router();

/* ---------------- Notes ---------------- */

router.post("/notes", requireAuth, async (req, res) => {
  const { subject, title, content } = req.body;
  if (!subject || !title || !content) {
    return res.status(400).json({ error: "Subject, title, and content are required." });
  }
  const note = await Note.create({ user: req.userId, subject, title, content });
  res.status(201).json({ note });
});

router.get("/notes", requireAuth, async (req, res) => {
  const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ notes });
});

router.put("/notes/:id", requireAuth, async (req, res) => {
  const { subject, title, content } = req.body;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { subject, title, content },
    { new: true }
  );
  if (!note) return res.status(404).json({ error: "Note not found." });
  res.json({ note });
});

router.delete("/notes/:id", requireAuth, async (req, res) => {
  await Note.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});

/* ---------------- AI Quiz Generation ---------------- */

const QUIZ_SYSTEM_PROMPT = `You are an exam-prep assistant for a college computer science student.
Generate a multiple-choice quiz on the given subject/topic.
Respond with ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:
{
  "questions": [
    {
      "question": "string",
      "options": ["string","string","string","string"],
      "correctIndex": 0,
      "explanation": "string, one sentence"
    }
  ]
}
Generate the number of questions requested. Make questions test real understanding, not trivia. Options should be plausible, same length roughly, only one clearly correct.`;

router.post("/quiz/generate", requireAuth, async (req, res) => {
  try {
    const { subject, topic, numQuestions } = req.body;
    if (!subject || !topic) {
      return res.status(400).json({ error: "Subject and topic are required." });
    }
    const count = Math.min(Math.max(parseInt(numQuestions) || 5, 3), 10);

    const prompt = `Subject: ${subject}\nTopic: ${topic}\nNumber of questions: ${count}`;
    const raw = await askClaude(QUIZ_SYSTEM_PROMPT, prompt, 2500);

    let parsed;
    try {
      const cleaned = raw.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      return res.status(502).json({ error: "AI returned an unexpected format. Please try again." });
    }

    const quiz = await Quiz.create({
      user: req.userId,
      subject,
      topic,
      questions: parsed.questions || [],
    });

    res.status(201).json({ quiz });
  } catch (err) {
    res.status(500).json({ error: "Quiz generation failed.", details: err.message });
  }
});

router.get("/quiz", requireAuth, async (req, res) => {
  const quizzes = await Quiz.find({ user: req.userId }).sort({ createdAt: -1 }).limit(30);
  res.json({ quizzes });
});

router.post("/quiz/:id/score", requireAuth, async (req, res) => {
  const { score } = req.body;
  const quiz = await Quiz.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { lastScore: score },
    { new: true }
  );
  if (!quiz) return res.status(404).json({ error: "Quiz not found." });
  res.json({ quiz });
});

router.delete("/quiz/:id", requireAuth, async (req, res) => {
  await Quiz.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});

/* ---------------- AI Q&A on syllabus/topics ---------------- */

const QA_SYSTEM_PROMPT = `You are a patient, precise teaching assistant for a college CS student preparing for exams.
Answer the student's question clearly:
- Give a direct answer first.
- Follow with a short explanation with an example (code example if it's a technical/programming concept).
- Keep it exam-relevant and concise; avoid unnecessary padding.
Use markdown formatting with code blocks where useful.`;

router.post("/ask", requireAuth, async (req, res) => {
  try {
    const { subject, question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: "Please enter a question." });
    }

    const prompt = subject ? `Subject: ${subject}\nQuestion: ${question}` : question;
    const answer = await askClaude(QA_SYSTEM_PROMPT, prompt, 1500);

    const log = await QALog.create({
      user: req.userId,
      subject: subject || "General",
      question,
      answer,
    });

    res.status(201).json({ log });
  } catch (err) {
    res.status(500).json({ error: "Could not get an answer.", details: err.message });
  }
});

router.get("/ask/history", requireAuth, async (req, res) => {
  const logs = await QALog.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json({ logs });
});

module.exports = router;
