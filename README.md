# CV Anta — AI Resume Analyzer & ATS Reviewer

CV Anta is a full-stack resume optimization platform. Upload a PDF/DOCX resume, get ATS scores and AI feedback with Google Gemini, apply rewrites across versions, match against job descriptions, generate cover letters, and practice mock interviews.

---

## Features

### 1. AI CV Analysis & ATS Scoring
- Analyze any resume version with Google Gemini (Groq fallback).
- Get an ATS score (0–100) with breakdown: keywords, formatting, impact, clarity.
- Receive issues with fixes, strengths, present/missing keywords, and bullet rewrites.
- Optional target role for role-specific scoring.

### 2. AI Rewrites & Version History
- Apply selected bullet rewrites or apply all to create a new version (V2, V3...).
- Original versions stay untouched; auto re-analysis runs on the new version.
- Compare any two versions with word/line diff.

### 3. CV Upload & AI Parsing
- Upload PDF or DOCX (up to 5 MB) stored on Cloudinary.
- Extract plain text and AI-parse structured sections (experience, education, projects, skills...).

### 4. ATS Job Matching
- Compare a resume version against a job description.
- Get match score, matching/missing keywords, and tailored suggestions.
- Save and review match history.

### 5. AI Cover Letter
- Generate a tailored cover letter from your CV and job info.
- Choose tone (professional, formal, creative), edit, improve with AI, export DOCX.

### 6. AI Interview Prep
- Generate technical or HR mock interview questions from your CV + JD.
- Answer each question, get per-question feedback, overall score, and tips.

### 7. Export, Dashboard & Insights
- Export resumes as PDF (client-side) or DOCX (server-side).
- Dashboard KPIs, score evolution, version stack, recent activity.
- Activity history (SSE stream) and Insights (top issues, keywords, trends).

### 8. Secure by Design
- Google/GitHub OAuth with one-time state and exchange code.
- Forgot/reset password via Gmail API.
- Helmet, CORS allow-list, rate limiting, Zod validation, ownership checks.
- Role-based admin dashboard (`user` / `admin`).

---

## 🛠️ Tech Stack

### **Frontend**

- **Framework**: React 19 + Vite 8
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4, Lucide React, Framer Motion
- **Routing & Data**: React Router 7, TanStack Query 5, Axios
- **Charts & Export**: Recharts, `@react-pdf/renderer`

### **Backend**

- **Framework**: Node.js + Express 5
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose
- **AI Integration**: Google Gemini (`@google/genai`), Groq fallback
- **Security & Auth**: Helmet, CORS, rate limiting, JWT, bcrypt, Google/GitHub OAuth
- **Files & Export**: Cloudinary, `multer`, `pdf-parse`, `mammoth`
- **Email**: Gmail API

---

## 📁 Repository Structure

```text
CV Anta/
├── backend/                  # Node.js / Express REST API Server
│   └── src/
│       ├── config/           # Env, MongoDB, Cloudinary, RBAC
│       ├── controllers/      # API request handlers
│       ├── middleware/       # Auth, validation, rate limit, upload
│       ├── models/           # Mongoose models
│       ├── prompts/          # AI prompt templates
│       ├── routes/           # Express route definitions
│       ├── services/         # Business logic, AI client, OAuth
│       ├── validators/       # Zod schemas
│       └── server.ts         # Server entry point
├── frontend/                 # React 19 + Vite Client Application
│   └── src/
│       ├── components/       # Reusable UI & feature components
│       ├── context/          # Auth, theme, UI contexts
│       ├── hooks/            # React Query hooks
│       ├── pages/            # Application views
│       ├── services/         # Axios API clients
│       └── routes.tsx        # Router configuration
└── README.md                 # Technical project documentation
```

---

## 📋 Prerequisites

- **Node.js** 20 or later
- **npm**
- **MongoDB** database
- **Cloudinary** account (required for resume storage)
- **Google Gemini API key** (recommended; optional Groq key as fallback)

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/trangiahuy17112005/Ai-Resume-Optimizer.git
cd Ai-Resume-Optimizer
```

### 2. Install dependencies

```bash
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure environment variables

**PowerShell (Windows):**

```powershell
Copy-Item backend\.env_example backend\.env
```

**Bash (macOS/Linux):**

```bash
cp backend/.env_example backend/.env
```

Fill in `backend/.env` (see `.env_example` for all options):

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string_here

JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=replace_this_with_another_long_random_string
REFRESH_TOKEN_TTL_DAYS=7
CLIENT_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
# Optional
GROQ_API_KEY=
# Optional: Google/GitHub OAuth and Gmail password reset
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GMAIL_REFRESH_TOKEN=
MAIL_FROM=
```

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start the application

Run the backend in one terminal:

```bash
cd backend
npm run dev
```

Run the frontend in another terminal:

```bash
cd frontend
npm run dev
```

The backend defaults to `http://localhost:5000`; the frontend runs at `http://localhost:5173`.

---

## 🧪 Scripts

### Backend (`backend/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with tsx watch |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Start the production server |
| `npm run typecheck` | Type-check without emitting |

### Frontend (`frontend/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
