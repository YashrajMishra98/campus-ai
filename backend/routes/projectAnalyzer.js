const express = require("express");
const requireAuth = require("../middleware/auth");
const ProjectAnalysis = require("../models/ProjectAnalysis");
const { askClaude } = require("../utils/aiClient");

const router = express.Router();

const SYSTEM_PROMPT = `You are a technical mentor evaluating a college CS student's project idea or existing project, for purposes like resume-building, academic submission, or portfolio strength.
Respond in this exact markdown structure:

## Overview
One or two sentences restating what the project does.

## Strengths
Bullet list of what's technically or conceptually strong about it.

## Gaps & Risks
Bullet list of missing pieces, scalability concerns, weak spots, or scope issues.

## Suggested Tech Stack
Bullet list of recommended technologies/tools, with a one-line reason for each.

## Roadmap
A numbered, phased plan (e.g. Phase 1, Phase 2, Phase 3) to build or improve it, realistic for a student working part-time on it.

## Resume Pitch
A single polished sentence the student could put on a resume or portfolio describing this project.

Be concrete and specific to what was described. Do not give generic startup advice.`;

// POST /api/project-analyzer
router.post("/", requireAuth, async (req, res) => {
  try {
    const { projectName, description, techStack } = req.body;
    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Please describe the project to analyze." });
    }

    const prompt = `Project name: ${projectName || "Untitled"}\nCurrent/planned tech stack: ${
      techStack || "not specified"
    }\n\nDescription:\n${description}`;

    const analysis = await askClaude(SYSTEM_PROMPT, prompt, 2000);

    const saved = await ProjectAnalysis.create({
      user: req.userId,
      projectName: projectName || "Untitled project",
      description,
      techStack: techStack || "",
      analysis,
    });

    res.status(201).json({ result: saved });
  } catch (err) {
    console.error("Project analysis failed:", err.response?.data || err.message);
    const configurationError = err.message?.includes("GEMINI_API_KEY");
    res.status(configurationError ? 503 : 502).json({
      error: configurationError
        ? "AI service is not configured. Add GEMINI_API_KEY to the backend environment."
        : "The AI service could not analyze the project. Please try again.",
    });
  }
});

// GET /api/project-analyzer (history)
router.get("/", requireAuth, async (req, res) => {
  const items = await ProjectAnalysis.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json({ items });
});

// DELETE /api/project-analyzer/:id
router.delete("/:id", requireAuth, async (req, res) => {
  await ProjectAnalysis.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});

module.exports = router;
