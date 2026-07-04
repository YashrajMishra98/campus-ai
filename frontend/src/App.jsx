import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import CodeReview from "./pages/CodeReview.jsx";
import ProjectAnalyzer from "./pages/ProjectAnalyzer.jsx";
import Notes from "./pages/Notes.jsx";
import Quiz from "./pages/Quiz.jsx";
import Ask from "./pages/Ask.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import Sidebar from "./components/Sidebar.jsx";

function Shell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <PrivateRoute>
            <Shell>
              <Dashboard />
            </Shell>
          </PrivateRoute>
        }
      />
      <Route
        path="/code-review"
        element={
          <PrivateRoute>
            <Shell>
              <CodeReview />
            </Shell>
          </PrivateRoute>
        }
      />
      <Route
        path="/project-analyzer"
        element={
          <PrivateRoute>
            <Shell>
              <ProjectAnalyzer />
            </Shell>
          </PrivateRoute>
        }
      />
      <Route
        path="/notes"
        element={
          <PrivateRoute>
            <Shell>
              <Notes />
            </Shell>
          </PrivateRoute>
        }
      />
      <Route
        path="/quiz"
        element={
          <PrivateRoute>
            <Shell>
              <Quiz />
            </Shell>
          </PrivateRoute>
        }
      />
      <Route
        path="/ask"
        element={
          <PrivateRoute>
            <Shell>
              <Ask />
            </Shell>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
