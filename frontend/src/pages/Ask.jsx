import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import api from "../api/axios";
import TermCard from "../components/TermCard.jsx";

export default function Ask() {
  const [subject, setSubject] = useState("");
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    const res = await api.get("/study/ask/history");
    setHistory(res.data.logs);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/study/ask", { subject, question });
      setQuestion("");
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.error || "Could not get an answer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Ask a Doubt</h1>
      <p className="page-subtitle">Ask any CS concept question — get a clear, exam-focused answer.</p>

      {error && <div className="error-banner">{error}</div>}

      <TermCard label="ask.submit()">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Subject (optional)</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Computer Networks" />
          </div>
          <div className="field">
            <label>Your question</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What's the difference between TCP and UDP?"
              required
            />
          </div>
          <button className="btn" disabled={loading}>
            {loading ? "Thinking..." : "Ask"}
          </button>
        </form>
      </TermCard>

      {history.map((h) => (
        <TermCard key={h._id} label={`${h.subject} · ${new Date(h.createdAt).toLocaleDateString()}`}>
          <div style={{ fontWeight: 600, marginBottom: 10 }}>{h.question}</div>
          <div className="md-output">
            <ReactMarkdown>{h.answer}</ReactMarkdown>
          </div>
        </TermCard>
      ))}

      {history.length === 0 && <p className="muted">No questions asked yet.</p>}
    </div>
  );
}
