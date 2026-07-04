require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const codeReviewRoutes = require("./routes/codeReview");
const projectAnalyzerRoutes = require("./routes/projectAnalyzer");
const studyRoutes = require("./routes/study");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json({ limit: "2mb" }));

// Basic rate limiting to protect the AI endpoints from abuse
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { error: "Too many AI requests. Please wait a bit and try again." },
});
app.use("/api/code-review", aiLimiter);
app.use("/api/project-analyzer", aiLimiter);
app.use("/api/study/quiz/generate", aiLimiter);
app.use("/api/study/ask", aiLimiter);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/code-review", codeReviewRoutes);
app.use("/api/project-analyzer", projectAnalyzerRoutes);
app.use("/api/study", studyRoutes);

// Fallback error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Campus AI backend running on port ${PORT}`));
});
