# PlacementHub Requirements

## 1. Purpose

Transform PlacementHub into a trustworthy placement-preparation product for college students, freshers, and entry-level candidates. The work must preserve the React/Vite, Express, Mongoose, and MongoDB stack; existing authentication; stored records; and user progress. Do not deploy or perform destructive database operations without explicit approval.

This document records the proposed requirements for review. Product-code implementation starts only after the user approves these specifications.

## 2. Existing Project Baseline

- The frontend is a React 19/Vite SPA using React Router, Bootstrap, Axios, Lucide, and a shared `AuthContext`.
- The backend is Express 5 with Mongoose models for users, profiles, companies, interview experiences, jobs, applications, questions, submissions, bookmarks, resources, and mock interviews.
- Existing routes cover home, auth, dashboard, jobs, companies, practice, experiences, resources, resume, mock interviews, and admin. There is no explicit not-found route.
- Existing company data has descriptions, logo URLs, careers URLs, roles, topics, interview rounds, and a salary field. It has no evidence/source status or reviewed date. The company list UI advertises all rounds as verified and presents compensation.
- Existing story records have author, company, role, batch year, outcome, difficulty, summary, rounds, questions, and upvotes. The model has no original source URL, reported interview date, moderation state, or duplicate key. Public reads currently populate author email; story synchronization is publicly callable; and records are returned without pagination.
- Existing applications use `Applied`, `Saved`, `Interview`, `Rejected`, `Selected`, and `Withdrawn`. The dashboard summary aggregates submissions, applications, mock interviews, streak, activity, and job suggestions. Dashboard job suggestions must be checked against the separate recommended-jobs API before redesign.
- The mock-interview UI already supports roles, topics, duration, voice/text input, feedback, and stopping camera tracks on session end/unmount. Its preview is fixed-height and uses `object-fit: cover`; there is no pre-session preview step.
- The backend package has no configured test suite. Frontend scripts include build and lint.
- `README.md` describes some product capabilities more completely than can be inferred from this scan; implementation must verify behavior and tests rather than treating documentation as proof.

## 3. Product Principles

1. Never present preparation advice as an employer-confirmed process.
2. Never invent hiring dates, eligibility, compensation, interview rounds, candidate reports, or questions.
3. Keep reported dates and batch years as submitted; do not make old material appear recent.
4. Attribute external material with source links and original summaries. Respect access restrictions and takedown requests.
5. Use actual persisted user activity for metrics. Do not substitute sample values or arbitrary job recommendations.
6. Preserve current records and progress through additive migrations, compatibility mappings, and backups.
7. Keep camera video local to the browser. Do not record, upload, or persist video or camera audio.
8. Restrict administrative mutations and private data to authorized users; collect and return only necessary personal information.

## 4. Functional Requirements

### FR-1 Navigation and route resilience

- Provide a reusable accessible back control with an arrow icon, hover/focus states, and a descriptive accessible name.
- Replace the company-detail plain-text back link and use the control on appropriate detail/workflow pages.
- Preserve list query/filter/sort/page state and scroll position when a user opens an item and returns, including browser back/forward navigation.
- Directly opened detail links must have a sensible parent fallback; unknown routes must show a useful not-found page.
- Retain shareable URL state for search and filters where practical. Do not make browser history unusable by pushing an entry for each keystroke.

### FR-2 Companies and preparation roadmaps

- Redesign the company directory with search, category/industry filters, sorting, responsive cards, authentic logo assets or robust initials fallback, and loading/error/empty states.
- Cover service firms, product firms, startups, multinational employers, and Indian IT employers. Target at least 50 companies for the initial directory, subject to reliable identity, careers link, category, and evidence status for each entry.
- Provide company detail/roadmap sections for overview, roles, eligibility where source-verified, recruitment information, assessment preparation, aptitude, technical and coding preparation, core CS, HR preparation, related stories, resources, official careers page, source notes, and reviewed date.
- Show a visible evidence label for every hiring-process assertion: employer-confirmed, candidate-reported, or PlacementHub preparation suggestion. Unknown values remain unknown; do not infer them from generic hiring patterns.
- Support user bookmarks and a personalized, persistent preparation checklist/progress by company. Progress must be private to the owner and survive navigation and sign-in sessions.
- Do not display unsupported salary estimates. Existing values without reliable provenance must be reviewed and clearly marked, removed from public display, or retained only as legacy/unverified data pending review; do not silently delete existing records.
- External research during implementation must prioritize official employer careers/recruiting pages and accessible public candidate reports, and record source URL, retrieval/review date, and evidence type. Do not bypass login, robots, rate limits, paywalls, or other access controls.

### FR-3 Interview stories

- Provide search, latest-first ordering by actual interview date when reported (otherwise by submission/creation date with a clear label), company/role filters, internship/fresher filters, difficulty, and pagination or incremental loading.
- Display company, role, level, reported date, rounds, questions, HR topics, difficulty, outcome when reported, preparation takeaways, related practice problems, and source attribution where available.
- Clearly distinguish candidate-reported content from editorial guidance. Never alter interview dates or batch years.
- Support save-for-later, helpful voting, share flow, duplicate detection, and admin moderation/report review.
- New user-submitted stories must enter a moderation state before public display. Existing records must remain intact and be treated through a documented, reversible legacy-review policy.
- Store original summaries and source links only; do not republish copied article text. Make sync/import authenticated and controlled, idempotent, rate-limited, and compliant with each source's access terms.
- Remove personal contact data from public responses. Apply owner/admin authorization to edit/delete and admin-only moderation actions.

### FR-4 Mock interview and camera

- Add a pre-interview camera preview with permission status and camera on/off, mirror, and fullscreen controls. Interview start must remain possible without camera permission.
- Render the whole camera frame without forced cropping; support portrait and landscape aspect ratios with responsive sizing and no fixed-height crop.
- Explain denied, unavailable, insecure-context, and unsupported-device states accessibly. Camera failures must not block voice/text interview participation.
- Stop every acquired media track on camera off, interview finish, route unmount, or failed setup. Video must stay in memory/client rendering only and never be uploaded or recorded.
- Preserve existing role, experience, duration, topic selection, question, answer, feedback, and history behavior while making questions more role- and topic-relevant and feedback specific and actionable.

### FR-5 Dashboard and app-wide experience

- Use actual records for welcome context, daily goals, solved problems, streak, company progress, resume/learning continuation, saved stories, mock-interview results, job matches, application stages, recent activity, and skill suggestions.
- If a metric has no backing data, show an honest empty state rather than a fabricated count or recommendation.
- Keep dashboard aggregates consistent with source APIs and pagination. Avoid exposing email or other unnecessary PII in public and admin payloads.
- Improve home, practice, resources, companies, stories, jobs, resume, login, and registration with consistent navigation, responsive behavior, accessible form feedback, loading skeletons, empty/error states, and confirmation for consequential actions.
- Retain and refine the existing typography and component stack; use the requested navy/indigo/mint design direction with sufficient contrast and reduced-motion support.

### FR-6 Product and platform quality

- Review authentication/session behavior, role checks, validation, CORS, rate limits, data exposure, database indexes, pagination, API error shapes, SEO metadata, and deployment settings.
- Ensure admin routes protect all content-management operations. Public browsing remains public where intended; user progress mutations require authentication and ownership checks.
- Verify job links, closing/deadline state, batch/degree eligibility, and source. Expired/closed jobs must not appear as open recommendations.
- Keep sync jobs idempotent and safe to rerun. No automatic job/company/story sync may overwrite user-authored content or erase user progress.

## 5. Data and API Compatibility Requirements

- Proposed additive data additions include company evidence/provenance and category fields; company-preparation progress; story source/report-date/moderation/deduplication fields; experience/company bookmark support; application history/deadline/reminders; and recommendation explanations. Exact schema/API contracts require approval during design review.
- Existing application statuses must be mapped compatibly to the new user-facing stages. Preserve `Selected`/`Withdrawn` history; do not reinterpret a historical status as a confirmed offer without evidence.
- Add indexes only after query patterns are established. Include a reversible migration/backfill plan, dry-run counts, backup/restore procedure, and verification of document counts and representative user progress.
- Existing records lacking new fields remain readable through defaults and safe fallbacks. Migration must not delete, truncate, or rewrite user-owned content.
- API changes must validate inputs, cap page sizes, use stable sorting, avoid regex injection/unbounded queries, and return a consistent envelope without secrets or unnecessary PII.

## 6. Next-Release Proposals (Evaluate, Do Not Build in This Release)

1. Intelligent recommendations: require a sufficiently complete profile; match skills, roles, location, experience, degree, and graduating batch against verified, live job requirements; show match explanations; suppress expired or unverifiable links; do not show random fallback matches.
2. Application tracking: provide Saved, Applied, Assessment, Interview, Offer, and Rejected stages with notes, deadlines, reminders, and immutable status history. Map legacy states compatibly.
3. Personalized roadmaps: create 7-, 15-, and 30-day plans using target employers, available time, profile skills, job descriptions, and mock-interview performance. Explain assumptions and allow user editing.
4. Placement notifications: opt-in recruitment, internship, assessment/deadline, and daily-preparation notifications with unsubscribe and preference controls; email remains optional.
5. Grounded AI assistant: provide interview, DSA-hint, resume, company-preparation, study-plan, and job guidance using curated sources and user-approved context; refuse to assert unverified recruitment facts and distinguish citations from generated advice.
6. Admin console: add safe create/update/archive/moderate/report/outdated-content workflows for companies, stories, jobs, questions, resources, and users; require audit history and least-privilege access.

These are proposals for a separately prioritized release unless the user approves expanding the implementation scope.

## 7. Acceptance Gates

- Every claim presented as confirmed has a traceable source; unsupported details are labeled unknown or suggested preparation.
- Direct-route navigation, list-state restoration, filters, and scroll behavior pass browser tests on desktop and mobile.
- Company preparation and story bookmarks/moderation are authorized, persistent, and covered by API tests.
- Story feeds are paginated, source-attributed, date-honest, duplicate-aware, and omit private author data.
- Camera can be enabled before start, fits both orientations without cropping, permits camera-free sessions, and releases tracks on all end paths.
- Dashboard values reconcile with database-backed API data; no placeholder metrics or profile-incomplete random job matches are shown.
- Existing database records and progress are verified before/after migrations; no destructive migration or production deployment occurs without approval.
- Frontend build/lint, backend tests, API authorization/validation tests, and responsive/accessibility checks pass. Any unavailable test gate is reported with the reason.