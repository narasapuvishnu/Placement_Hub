# 🎓 PlacementHub

PlacementHub helps engineering students and early-career developers find relevant jobs, practise interview skills and track applications. Students can compare a job description with their résumé, work through a related exercise and prepare for a mock interview.

[**Try the demo without signing up**](https://placement-hub-rouge-rho.vercel.app/sample-demo) · [Live application](https://placement-hub-rouge-rho.vercel.app/) · [API health](https://placement-hub-z7fl.onrender.com/api/health) · [Repository](https://github.com/narasapuvishnu/Placement_Hub)

## Try a sample internship

The demo follows a fictional **Java Backend Intern** opportunity. It runs without a résumé upload or a real application.

1. Compare the role's SQL requirement with a sample résumé.
2. Choose a query that counts orders for every customer, including customers with zero orders. Try another answer to see how the feedback changes.
3. Move the simulated application from **Saved** to **Applied**, undo the change or reset the demo.

## What's new

### Responsive navigation and shared theme

The first stage of the redesign introduces a shared React layout in `frontend/src/components/AppShell.jsx`. The desktop layout uses a fixed navy sidebar and a sticky white top bar. On smaller screens, the main destinations move to a bottom navigation bar.

- **Today** brings daily goals, preparation activity and progress together.
- **Jobs** and **Applications** separate finding opportunities from tracking submissions.
- **Practice**, **Mock Interview** and **Resume Studio** are available directly from the sidebar.
- **Explore** groups Companies, Interview Stories and Resources. Admin tools remain restricted to authorised users.

The shared styles in `frontend/src/styles/theme.css` use navy, teal and mint on a light background. The theme defines 19px card corners, a minimum button height of 44px and responsive breakpoints at 1120px and 940px. The layout is integrated through `App.jsx` and `main.jsx`.

### MongoDB startup and health checks

The connection logic in `backend/config/db.js` makes up to three startup attempts, waiting three seconds before the second attempt and six seconds before the third. Express stays available during a database outage so the health endpoint can report the connection state.

| Response from `GET /api/health` | Meaning |
| --- | --- |
| HTTP 200 with `dbReady: true` | The API is running and MongoDB is connected. |
| HTTP 503 with `dbReady: false` | The API is reachable, but database-backed features are unavailable. |
| Connection refused | Check whether the backend process is running and whether the client is using the right port. |

After all three attempts fail, correct the database configuration or network issue and restart the backend.

## Student features

| Area | What students can do |
| --- | --- |
| Personalised jobs | Review matched and missing skills, eligibility information and reasons for a recommendation. |
| Applications | Open an employer's website, confirm an application separately and undo a confirmation. |
| Resume Studio | Upload a PDF or text résumé, review extracted details, compare them with a job description and generate suggested edits. |
| Practice Hub | Work on DSA, SQL, aptitude and system design. Use hints, bookmarks, revision markers and previous or next navigation within the selected filters. |
| Company preparation | Browse company roadmaps, related practice questions, interview stories and learning resources. |
| Mock interviews | Practise in voice or text mode, review feedback and revisit interview history. |
| PlacementHub AI | Ask for coding hints, SQL explanations, system design help or a preparation plan. Sharing profile context is optional. |
| Account access | Register, sign in, use Remember Me and request a single-use password reset link that expires after 15 minutes. |

## How recommendations work

Personalised results require résumé text, a college or university, technical skills and at least one target role. Students with missing details are directed to Resume Studio. General job browsing remains available separately.

The matcher excludes expired listings and checks explicit graduation and degree restrictions. It normalises names such as `React.js` and `React`, recognises `Bengaluru` and `Bangalore`, and keeps `Java` distinct from `JavaScript`.

| Ranking factor | Maximum points |
| --- | ---: |
| Technical skills | 40 |
| Target role | 25 |
| Degree | 10 |
| Graduation year | 10 |
| Experience | 10 |
| Location and work mode | 5 |
| **Total** | **100** |

A recommendation needs at least one matching technical skill and a score of **55 or higher**. The score measures relevance to the profile. Confirm eligibility, deadlines and application instructions with the employer.

## Technology

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router, Bootstrap 5, Lucide React, Axios |
| Backend | Node.js, Express 5, Mongoose, JWT, HttpOnly cookies, bcryptjs |
| Database | MongoDB Community Server or MongoDB Atlas |
| Optional services | Groq for AI features, Resend for email, Judge0 CE for isolated code execution |
| Hosting | Vercel for the frontend, Render for the API |

## Run locally

Use Node.js 22.12 or later, npm and a running MongoDB instance. The commands below start from the repository root. If you already have a local checkout, skip the clone step.

```sh
git clone https://github.com/narasapuvishnu/Placement_Hub.git
cd Placement_Hub
```

### 1. Install dependencies

```sh
npm ci --prefix backend
npm ci --prefix frontend
```

### 2. Configure the backend

Create `backend/.env` from [the example file](backend/.env.example) if it does not already exist. Preserve any existing credentials.

**Windows PowerShell**

```powershell
if (-not (Test-Path backend/.env)) {
    Copy-Item backend/.env.example backend/.env
}
```

**macOS or Linux**

```sh
cp -n backend/.env.example backend/.env
```

Generate a local secret and paste the output into `JWT_SECRET` in `backend/.env`.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For a local MongoDB instance, use these settings with your generated secret.

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/placementhub
JWT_SECRET=replace_with_the_generated_value
FRONTEND_URL=http://localhost:5173
DISABLE_STARTUP_SYNC=false
```

`MONGODB_URI` takes precedence over the legacy `MONGO_URI` variable. Set only one. Use a development database because startup synchronisation can write sample content and job listings. Set `DISABLE_STARTUP_SYNC=true` to skip startup imports and the scheduled job sync.

### 3. Configure the frontend

Add the API origin to `frontend/.env.local`. The application adds the `/api` prefix to requests.

```dotenv
VITE_API_BASE_URL=http://localhost:5000
```

### 4. Start both services

Run each command in a separate terminal from the repository root.

**Terminal 1 — Express API**

```sh
npm run dev --prefix backend
```

**Terminal 2 — Vite frontend**

```sh
npm run dev --prefix frontend
```

Open the [local health check](http://localhost:5000/api/health) and confirm `dbReady` is true. Then open the [local app](http://localhost:5173/) or [sample demo](http://localhost:5173/sample-demo).

### Optional integrations

Set these variables only in the backend environment. Keep API keys, JWT secrets, private reset links and database credentials out of Git and all `VITE_` variables.

| Backend variables | Purpose |
| --- | --- |
| `GROQ_API_KEY`, `GROQ_MODEL` | AI assistant, résumé analysis and mock interview feedback. The example model is `llama-3.3-70b-versatile`. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Password recovery email. Use a verified sender for production. Without a key, development mode can print the private reset link in the backend terminal. |
| `JUDGE0_API_URL`, `JUDGE0_API_KEY` | External code execution. The key depends on the configured Judge0 service. |

## Troubleshooting MongoDB Atlas on Windows

If the backend reports `querySrv ECONNREFUSED`, check whether the machine running Node.js can resolve the Atlas SRV record. Replace `YOUR_CLUSTER_HOST` with the hostname from the Atlas connection string, without credentials or the database name.

```powershell
nslookup -type=SRV _mongodb._tcp.YOUR_CLUSTER_HOST
```

1. Confirm the cluster is available and the hostname matches the connection string supplied by Atlas.
2. If the SRV lookup fails, try an allowed network that supports SRV lookups, use the local MongoDB URI above, or obtain the complete standard non-SRV connection string from Atlas. Changing the URI prefix alone is insufficient.
3. Once DNS works, check the database user and the Atlas network access entry for your client IP. Restart the API and check `/api/health` again.

See [MongoDB Atlas connection troubleshooting](https://www.mongodb.com/docs/atlas/troubleshoot-connection/) for more diagnostics.

## Selected API endpoints

All paths below are relative to `/api`. Account-specific operations require authentication. The table includes backend capabilities that may be accessed directly through the API.

| Area | Routes |
| --- | --- |
| Health and dashboard | `GET /health`, `GET /dashboard/summary` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Password recovery | `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Profile | `GET /profile/me`, `PUT /profile/me`, `DELETE /profile/me` |
| Résumés | `POST /profile/resume`, `POST /profile/resume/text`, `POST /profile/resume/analyze`, `POST /profile/resume/generate-optimized` |
| Résumé versions | `GET /profile/resume/versions`, `POST /profile/resume/versions` |
| Jobs | `GET /jobs`, `GET /jobs/recommended`, `GET /jobs/:id`, `POST /jobs/private-targets` |
| Application confirmation | `POST /jobs/:id/apply`, `DELETE /jobs/:id/apply` |
| Application records | `GET /jobs/applications/me`, `POST /jobs/applications/manual`, `PATCH /jobs/applications/:appId`, `GET /jobs/applications/export` |
| Practice | `GET /practice`, `GET /practice/:id`, `POST /practice/:id/submit`, `POST /practice/:id/bookmark` |
| Daily preparation | `POST /prep-plan`, `GET /prep-plan/today`, `POST /prep-plan/grade-sql`, `POST /prep-plan/followup` |
| Reminders | `GET /reminders`, `POST /reminders`, `PATCH /reminders/:id` |
| Explore | `GET /companies`, `GET /experiences`, `GET /resources` |
| Mock interviews | `POST /mock-interviews/start`, `POST /mock-interviews/:id/answer`, `POST /mock-interviews/:id/finish`, `GET /mock-interviews/history` |
| AI assistant | `POST /chatbot` |
| Admin | `POST /jobs/sync` |

## Tests and build

```sh
npm test --prefix backend
npm run lint --prefix frontend
npm run build --prefix frontend
```

### Validation snapshot · 24 December 2026

| Check | Result |
| --- | --- |
| Backend tests | 26 of 27 passed |
| Frontend lint | 0 errors, 44 warnings |
| Frontend production build | Passed |

**Known grading issue** — When Judge0 is unconfigured, a coding submission can be stored as `Wrong Answer` instead of `Ungraded`. The regression test in [practiceGrading.test.js](backend/utils/practiceGrading.test.js) covers this case.

See the [two-week student pilot guide](docs/PILOT_GUIDE.md) for the evaluation plan and a blank report template.

## Deployment

| Setting | Frontend · Vercel | Backend · Render |
| --- | --- | --- |
| Root directory | `frontend` | `backend` |
| Build command | `npm run build` | `npm ci` |
| Output or start command | `dist` | `npm start` |
| Health check | — | `/api/health` |

On Vercel, set `VITE_API_BASE_URL=https://placement-hub-z7fl.onrender.com` before building. On Render, set `NODE_ENV=production`, `FRONTEND_URL=https://placement-hub-rouge-rho.vercel.app`, the production MongoDB URI, a unique JWT secret and the credentials for enabled integrations. Keep the [Vercel route rewrite](frontend/vercel.json) so direct links such as `/sample-demo` work after refresh.
