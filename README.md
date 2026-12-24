# 🎓 PlacementHub

PlacementHub is a full-stack placement preparation and personalised job recommendation platform built for engineering students, freshers, and entry-level software engineers.

- **Live Frontend:** [https://placement-hub-rouge-rho.vercel.app/](https://placement-hub-rouge-rho.vercel.app/)
- **Live Backend:** [https://placement-hub-z7fl.onrender.com/api/health](https://placement-hub-z7fl.onrender.com/api/health)
- **No-Signup Interactive Demo:** [https://placement-hub-rouge-rho.vercel.app/sample-demo](https://placement-hub-rouge-rho.vercel.app/sample-demo)
- **Repository:** [https://github.com/narasapuvishnu/Placement_Hub](https://github.com/narasapuvishnu/Placement_Hub)

---

## ✨ Key Features

- **🔐 Secure Authentication & Password Recovery**
  - JWT + HttpOnly cookie session management with `Remember Me` support.
  - Password strength indicator, inline validation, and rate-limited auth endpoints.
  - Email-based Forgot Password & Reset Password flow with single-use, 15-minute expiring SHA-256 hashed tokens (Resend API + dev console fallback).
- **🎯 Profile-Based Personalised Jobs**
  - Deterministic, weighted job matching (Technical Skills 40%, Target Role 25%, Degree 10%, Batch Year 10%, Experience 10%, Location/Work Mode 5%).
  - Skill, role, and location normalization (`Java` ≠ `JavaScript`, `React` = `React.js`, `Bangalore` = `Bengaluru`, `SDE` = `Software Development Engineer`).
  - Strict profile completion validation — never shows random jobs to users without a complete profile.
- **📄 Resume Studio & ATS Optimizer**
  - PDF & text resume parsing that extracts only verified details present in the resume.
  - AI-powered ATS gap analysis and optimized resume generation via Groq.
- **💻 Practice Hub (DSA, SQL, System Design, Aptitude)**
  - Filter-aware `Previous Problem` and `Next Problem` navigation with `X of Y` position tracking.
  - Bookmarking, Mark for Revision, hints, and reference solutions.
  - Optional isolated code execution via Judge0 CE (`JUDGE0_API_URL`).
- **🏢 Company-Wise Prep, Interview Stories & Resources**
  - Curated company preparation tracks, real interview experiences, and categorized learning resources.
- **🤖 PlacementHub AI Assistant**
  - Floating bottom-right AI chatbot powered by Groq for DSA hints, SQL/System Design help, and 30-day placement roadmaps, with opt-in profile context consent.
- **🎙️ Live Voice Mock Interview**
  - Interactive voice and text mock interview studio with AI evaluation.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, Bootstrap 5, Lucide React, Axios, React Router
- **Backend:** Node.js, Express 5, Mongoose, JWT, bcryptjs
- **Database:** MongoDB
- **AI & External Services:** Groq SDK, Resend API (email), Judge0 CE (optional code execution)
- **Deployment:** Vercel (Frontend) & Render (Backend)

---

## 🚀 Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/narasapuvishnu/Placement_Hub.git
cd Placement_Hub
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MongoDB URI, JWT_SECRET, GROQ_API_KEY, etc.
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend on `http://localhost:5000`.

---

## 🔑 Environment Variables (`backend/.env.example`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/placementhub
JWT_SECRET=your_super_secret_jwt_key_here
FRONTEND_URL=http://localhost:5173

# Email Service (Resend API for Forgot Password)
RESEND_API_KEY=
EMAIL_FROM=PlacementHub <onboarding@resend.dev>

# AI Integration (Groq)
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile

# Optional Isolated Code Execution (Judge0 CE)
JUDGE0_API_URL=
JUDGE0_API_KEY=
```

---

## 📡 Core API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- **Profile & Resume:** `GET /api/profile/me`, `PUT /api/profile/me`, `DELETE /api/profile/me`, `POST /api/profile/resume`, `POST /api/profile/resume/analyze`
- **Jobs:** `GET /api/jobs`, `GET /api/jobs/recommended`, `POST /api/jobs/:id/apply`, `POST /api/jobs/sync`
- **Practice:** `GET /api/practice`, `GET /api/practice/:id`, `POST /api/practice/:id/submit`, `POST /api/practice/:id/bookmark`
- **AI Chatbot:** `POST /api/chatbot`

---

## 🌐 Deployment

- **Frontend (Vercel):** Set root directory to `frontend`, build command `npm run build`, output directory `dist`, and environment variable `VITE_API_BASE_URL=https://placement-hub-z7fl.onrender.com`.
- **Backend (Render):** Set root directory to `backend`, build command `npm install`, start command `npm start`, health check `/api/health`, and configure all environment variables from `backend/.env.example` with `FRONTEND_URL=https://placement-hub-rouge-rho.vercel.app`.

---

## 🧪 Running Tests

```bash
# Backend unit & integration tests
node --test backend/utils/*.test.js

# Frontend lint & production build
npm run lint --prefix frontend
npm run build --prefix frontend
```

See [docs/PILOT_GUIDE.md](docs/PILOT_GUIDE.md) for the two-week student pilot guide.
