import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import api from "../api/axios";
import TermCard from "../components/TermCard.jsx";

const LANGUAGES = ["javascript", "python", "java", "c", "cpp", "typescript", "go", "sql"];

export default function CodeReview() {
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const res = await api.get("/code-review");
      setHistory(res.data.items);
    } catch {
      /* ignore */
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post("/code-review", { title, language, code });
      setResult(res.data.result);
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Code Review</h1>
      <p className="page-subtitle">Paste a snippet and get a structured, senior-engineer-style review.</p>

      {error && <div className="error-banner">{error}</div>}

      <TermCard label="new_review.submit()">
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label>Title (optional)</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Binary search fix" />
            </div>
            <div className="field">
              <label>Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Code</label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              required
            />
          </div>
          <button className="btn" disabled={loading}>
            {loading ? "Reviewing..." : "Review Code"}
          </button>
        </form>
      </TermCard>

      {result && (
        <TermCard label={`review_output ${result.score ? "· score " + result.score + "/10" : ""}`}>
          <div className="md-output">
            <ReactMarkdown>{result.review}</ReactMarkdown>
          </div>
        </TermCard>
      )}

      {history.length > 0 && (
        <>
          <div className="sidebar-section-label" style={{ padding: "18px 0 6px" }}>
            recent reviews
          </div>
          {history.slice(0, 6).map((h) => (
            <TermCard key={h._id} label={`${h.language} · ${new Date(h.createdAt).toLocaleDateString()}`}>
              <div style={{ marginBottom: 4, fontWeight: 600 }}>{h.title}</div>
              <div className="muted">{h.score ? `Score: ${h.score}/10` : "Not scored"}</div>
            </TermCard>
          ))}
        </>
      )}
    </div>
  );
}
