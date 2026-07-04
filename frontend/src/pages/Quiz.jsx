import { useEffect, useState } from "react";
import api from "../api/axios";
import TermCard from "../components/TermCard.jsx";

export default function Quiz() {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    const res = await api.get("/study/quiz");
    setHistory(res.data.quizzes);
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setActiveQuiz(null);
    setAnswers({});
    setSubmitted(false);
    try {
      const res = await api.post("/study/quiz/generate", { subject, topic, numQuestions });
      setActiveQuiz(res.data.quiz);
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.error || "Could not generate quiz.");
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(qIndex, optIndex) {
    if (submitted) return;
    setAnswers((a) => ({ ...a, [qIndex]: optIndex }));
  }

  async function handleSubmitQuiz() {
    setSubmitted(true);
    const correct = activeQuiz.questions.filter((q, i) => answers[i] === q.correctIndex).length;
    const score = Math.round((correct / activeQuiz.questions.length) * 100);
    try {
      await api.post(`/study/quiz/${activeQuiz._id}/score`, { score });
      loadHistory();
    } catch {
      /* ignore */
    }
  }

  const correctCount = activeQuiz
    ? activeQuiz.questions.filter((q, i) => answers[i] === q.correctIndex).length
    : 0;

  return (
    <div>
      <h1 className="page-title">Quiz Generator</h1>
      <p className="page-subtitle">Generate an MCQ quiz on any subject/topic and test yourself.</p>

      {error && <div className="error-banner">{error}</div>}

      <TermCard label="quiz.generate()">
        <form onSubmit={handleGenerate}>
          <div className="grid-2">
            <div className="field">
              <label>Subject</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. DBMS" required />
            </div>
            <div className="field">
              <label>Topic</label>
              <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Normalization" required />
            </div>
          </div>
          <div className="field" style={{ maxWidth: 160 }}>
            <label>Number of questions</label>
            <input
              type="number"
              min={3}
              max={10}
              value={numQuestions}
              onChange={(e) => setNumQuestions(e.target.value)}
            />
          </div>
          <button className="btn" disabled={loading}>
            {loading ? "Generating..." : "Generate Quiz"}
          </button>
        </form>
      </TermCard>

      {activeQuiz && (
        <TermCard label={`${activeQuiz.subject} · ${activeQuiz.topic}`}>
          {activeQuiz.questions.map((q, qi) => (
            <div key={qi} style={{ marginBottom: 22 }}>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>
                {qi + 1}. {q.question}
              </div>
              {q.options.map((opt, oi) => {
                const isSelected = answers[qi] === oi;
                const isCorrect = submitted && oi === q.correctIndex;
                const isWrongPick = submitted && isSelected && oi !== q.correctIndex;
                return (
                  <div
                    key={oi}
                    onClick={() => selectAnswer(qi, oi)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      marginBottom: 6,
                      cursor: submitted ? "default" : "pointer",
                      background: isCorrect
                        ? "#4ade8022"
                        : isWrongPick
                        ? "#fb718522"
                        : isSelected
                        ? "var(--accent-soft)"
                        : "transparent",
                      borderColor: isCorrect ? "var(--success)" : isWrongPick ? "var(--danger)" : "var(--border)",
                    }}
                  >
                    {opt}
                  </div>
                );
              })}
              {submitted && (
                <div className="muted" style={{ marginTop: 6 }}>
                  {q.explanation}
                </div>
              )}
            </div>
          ))}

          {!submitted ? (
            <button
              className="btn"
              onClick={handleSubmitQuiz}
              disabled={Object.keys(answers).length !== activeQuiz.questions.length}
            >
              Submit Quiz
            </button>
          ) : (
            <div className="badge">
              Score: {correctCount}/{activeQuiz.questions.length}
            </div>
          )}
        </TermCard>
      )}

      {history.length > 0 && (
        <>
          <div className="sidebar-section-label" style={{ padding: "18px 0 6px" }}>
            past quizzes
          </div>
          {history.slice(0, 6).map((h) => (
            <TermCard key={h._id} label={new Date(h.createdAt).toLocaleDateString()}>
              <div style={{ fontWeight: 600 }}>
                {h.subject} · {h.topic}
              </div>
              <div className="muted">{h.lastScore != null ? `Last score: ${h.lastScore}%` : "Not attempted"}</div>
            </TermCard>
          ))}
        </>
      )}
    </div>
  );
}
