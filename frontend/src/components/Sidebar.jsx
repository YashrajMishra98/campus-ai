import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Dashboard", icon: "◧" },
];

const aiLinks = [
  { to: "/code-review", label: "Code Review", icon: "</>" },
  { to: "/project-analyzer", label: "Project Analyzer", icon: "▣" },
];

const studyLinks = [
  { to: "/notes", label: "Notes", icon: "▤" },
  { to: "/quiz", label: "Quiz Generator", icon: "?" },
  { to: "/ask", label: "Ask a Doubt", icon: "»" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="dot" />
        campus_ai
      </div>

      <div className="sidebar-section-label">workspace</div>
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          end
        >
          <span>{l.icon}</span> {l.label}
        </NavLink>
      ))}

      <div className="sidebar-section-label">ai tools</div>
      {aiLinks.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
        >
          <span>{l.icon}</span> {l.label}
        </NavLink>
      ))}

      <div className="sidebar-section-label">study prep</div>
      {studyLinks.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
        >
          <span>{l.icon}</span> {l.label}
        </NavLink>
      ))}

      <div className="sidebar-footer">
        <div style={{ fontSize: 13, marginBottom: 8 }}>{user?.name}</div>
        <button className="btn btn-secondary" style={{ width: "100%" }} onClick={logout}>
          Log out
        </button>
      </div>
    </aside>
  );
}
