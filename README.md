# Campus AI

A full-stack SaaS toolkit for CS-branch college students, with AI baked into the core features:

- **Code Review** — paste any snippet, get a structured senior-engineer-style review (bugs, fixes, quality score).
- **Project Analyzer** — describe a project (idea or built), get strengths, gaps, a suggested stack, and a phased roadmap.
- **Study Prep** — subject-wise notes, AI-generated MCQ quizzes on any topic, and an "Ask a Doubt" Q&A assistant.

Auth is JWT-based, multi-user, with each user's history (reviews, analyses, notes, quizzes, Q&A) stored per-account in MongoDB.

## Stack

- **Frontend:** React (Vite), React Router, Axios, react-markdown
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt
- **AI:** Google Generative (Gemini) API

## Project structure

```
campus-ai/
  backend/     Express API, MongoDB models, Gemini integration
  frontend/    React app (Vite)
```

