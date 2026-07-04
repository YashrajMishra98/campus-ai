import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import TermCard from "../components/TermCard.jsx";

const tools = [
  {
    to: "/code-review",
    title: "Code Review",
    desc: "Paste any snippet and get a senior-engineer-style review: bugs, fixes, and a quality score.",
    cmd: "~/tools/code-review",
  },
  {
    to: "/project-analyzer",
    title: "Project Analyzer",
    desc: "Describe your project and get strengths, gaps, a suggested stack, and a build roadmap.",
    cmd: "~/tools/project-analyzer",
  },
  {
    to: "/quiz",
    title: "Quiz Generator",
    desc: "Generate a fresh MCQ quiz on any subject/topic to test yourself before exams.",
    cmd: "~/study/quiz",
  },
  {
    to: "/ask",
    title: "Ask a Doubt",
    desc: "Ask any CS concept question and get a clear, exam-focused answer with examples.",
    cmd: "~/study/ask",
  },
  {
    to: "/notes",
    title: "Notes",
    desc: "Keep subject-wise notes organized in one place.",
    cmd: "~/study/notes",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="page-title">Hey {user?.name?.split(" ")[0]} 👋</h1>
      <p className="page-subtitle">
        Your CS toolkit — pick a tool below to get started.
      </p>

      <div className="grid-2">
        {tools.map((t) => (
          <Link key={t.to} to={t.to} style={{ textDecoration: "none" }}>
            <TermCard label={t.cmd}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 16, marginBottom: 6, color: "var(--text)" }}>
                {t.title}
              </div>
              <div className="muted">{t.desc}</div>
            </TermCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
