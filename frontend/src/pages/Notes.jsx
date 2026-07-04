import { useEffect, useState } from "react";
import api from "../api/axios";
import TermCard from "../components/TermCard.jsx";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const res = await api.get("/study/notes");
    setNotes(res.data.notes);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/study/notes", { subject, title, content });
      setSubject("");
      setTitle("");
      setContent("");
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save note.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    await api.delete(`/study/notes/${id}`);
    load();
  }

  return (
    <div>
      <h1 className="page-title">Notes</h1>
      <p className="page-subtitle">Keep subject-wise notes in one place.</p>

      {error && <div className="error-banner">{error}</div>}

      <TermCard label="new_note.save()">
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label>Subject</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Operating Systems" required />
            </div>
            <div className="field">
              <label>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Deadlock conditions" required />
            </div>
          </div>
          <div className="field">
            <label>Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your notes here..." required />
          </div>
          <button className="btn" disabled={loading}>
            {loading ? "Saving..." : "Save Note"}
          </button>
        </form>
      </TermCard>

      {notes.map((n) => (
        <TermCard key={n._id} label={`${n.subject} · ${new Date(n.createdAt).toLocaleDateString()}`}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{n.title}</div>
              <div className="muted" style={{ whiteSpace: "pre-wrap" }}>
                {n.content}
              </div>
            </div>
            <button className="btn btn-danger" onClick={() => handleDelete(n._id)}>
              Delete
            </button>
          </div>
        </TermCard>
      ))}

      {notes.length === 0 && <p className="muted">No notes yet — add your first one above.</p>}
    </div>
  );
}
