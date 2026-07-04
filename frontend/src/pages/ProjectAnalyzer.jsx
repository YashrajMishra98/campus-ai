import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import api from "../api/axios";
import TermCard from "../components/TermCard.jsx";

export default function ProjectAnalyzer() {
  const [projectName, setProjectName] = useState("");
  const [techStack, setTechStack] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const res = await api.get("/project-analyzer");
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
      const res = await api.post("/project-analyzer", { projectName, techStack, description });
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
      <h1 className="page-title">Project Analyzer</h1>
      <p className="page-subtitle">
        Describe a project idea or an existing one. Get strengths, gaps, stack suggestions, and a roadmap.
      </p>

      {error && <div className="error-banner">{error}</div>}

      <TermCard label="new_analysis.run()">
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label>Project name</label>
              <input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. Campus Marketplace" />
            </div>
            <div className="field">
              <label>Current/planned tech stack (optional)</label>
              <input value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="e.g. React, Firebase" />
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does the project do? Who's it for? What have you built so far?"
              required
            />
          </div>
          <button className="btn" disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Project"}
          </button>
        </form>
      </TermCard>

      {result && (
        <TermCard label="analysis_output">
          <div className="md-output">
            <ReactMarkdown>{result.analysis}</ReactMarkdown>
          </div>
        </TermCard>
      )}

      {history.length > 0 && (
        <>
          <div className="sidebar-section-label" style={{ padding: "18px 0 6px" }}>
            past analyses
          </div>
          {history.slice(0, 6).map((h) => (
            <TermCard key={h._id} label={new Date(h.createdAt).toLocaleDateString()}>
              <div style={{ fontWeight: 600 }}>{h.projectName}</div>
            </TermCard>
          ))}
        </>
      )}
    </div>
  );
}
