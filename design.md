# PlacementHub Design

## 1. Design Intent

Build a focused career-preparation workspace: calm enough for repeated study sessions, information-dense enough to compare employers and reports, and clear about what is verified versus community-reported. Preserve the existing React/Vite + Bootstrap + Lucide conventions and Plus Jakarta Sans / JetBrains Mono typography rather than introducing a second UI stack.

The requested navy, indigo, and mint palette is a direction, not permission to use indigo as the only accent. Use navy for structure, indigo for primary actions and active navigation, mint for success/progress, and neutral surfaces for reading. Meet WCAG AA contrast, visible keyboard focus, touch target sizing, and reduced-motion preferences.

## 2. Shared Interaction System

- Establish shared design tokens for page background, surface, text, muted text, border, primary, accent, success, warning, danger, focus ring, spacing, and elevation. Replace scattered inline colors incrementally where pages are touched.
- Use restrained 4-8px radii, predictable content widths, clear heading hierarchy, consistent form controls, and Lucide icons with accessible names/tooltips where an icon is unfamiliar.
- Define shared states: loading skeleton, empty state with a relevant next action, recoverable error with retry, confirmation for destructive user actions, disabled/busy state, and success feedback.
- Respect reduced motion. Use short, purposeful transitions for route/content reveal and state changes; never make animation necessary to understand the state.
- Use semantic headings, labels, buttons/links, keyboard operability, focus management for dialogs, and live announcements for async status.

## 3. Navigation and Route State

- Build one reusable `BackButton` that accepts a safe fallback destination and accessible label. Use router history only when the previous entry is an in-app destination; otherwise navigate to the explicit fallback.
- Preserve list state using URL query parameters for shareable filters/search/sort/page and router location state or session-scoped restoration for transient scroll position. Avoid storing sensitive data in URLs.
- Keep detail route IDs and selected tabs addressable. Validate tab query values and fall back to the default tab.
- Add an intentional not-found view and maintain backend SPA rewrite behavior for direct links.

## 4. Companies and Roadmaps

- Directory layout: compact title/summary, search, responsive filter/sort toolbar, result count, then a responsive company grid/list with logo, employer category, industry, location, evidence freshness, and preparation-progress state.
- Company cards use official logo assets where available, constrained with `object-fit: contain`; a stable initials tile handles missing/broken assets. Do not use decorative fake logos.
- Detail view groups employer profile, evidence-graded hiring notes, suggested roadmap, practice topics/questions, related candidate stories, and official links into addressable tabs/sections. Label the source and review date next to the relevant claim, not only in a footer.
- Roadmap content separates employer-published process, candidate-reported patterns, and PlacementHub-suggested preparation visually and textually. Do not imply that a common candidate report is an official hiring policy.
- Checklist state is user-specific and written through an authenticated API. Unauthenticated visitors may browse public content but must not see another user's progress.

## 5. Interview Stories

- Use a searchable feed with filters that fit small screens, latest-first default, stable result ordering, and pagination/incremental loading. Keep actual interview date distinct from story submission date.
- Each story preview prioritizes employer/role/level, reported date and source status, concise original summary, round count, difficulty, and helpful/save actions. Avoid exposing author email or unnecessary profile details.
- Story detail provides rounds and question descriptions, reported outcome if supplied, preparation reflection, related problems, source link, and report/takedown action.
- Use visible labels for `Candidate-reported`, `PlacementHub summary`, `Employer-confirmed`, and `Unverified legacy`. Moderation state is visible only to authorized admins/contributors where appropriate.
- Share flow communicates required fields and moderation timing; duplicate warnings link to existing candidates without preventing legitimate distinct reports.

## 6. Mock Interview

- Add a setup stage for role, experience, duration, topics, and camera preference. Request camera only on user action; do not ask for it on page load.
- Preview frame uses intrinsic aspect ratio or a responsive aspect-ratio wrapper, full-frame contain behavior, and orientation-aware layout. Mirror is a display transform only and must not affect stored or transmitted media.
- Controls: camera toggle, mirror toggle, fullscreen, and explicit voice/text mode. Provide clear permission/unsupported errors, retain camera-free progression, and show a private/local-only notice near preview controls.
- Session view prioritizes question and answer interaction; camera is a secondary responsive panel, never a fixed crop. Feedback separates observed strengths from specific next actions and stays tied to the answer/session.
- Centralize cleanup for all media tracks, speech recognition/synthesis, recording timers, and session timers on finish, disable, errors, and unmount.

## 7. Dashboard

- Open with a concise personalized greeting and a compact daily-goal/progress row. Follow with evidence-backed metrics, company checklist progress, and a clear continue-work item.
- Place recent activity, saved stories, interview outcomes, applications, and job matches in scannable sections with links to the source workflow. Avoid overloading the page with repeated decorative cards.
- Every metric has an API field and data definition. Empty states say what data is needed; recommendations show why they match and are withheld when profile requirements are unmet.
- Company progress and application history must be computed from persisted records, not client-only state.

## 8. Proposed Data/Service Boundaries

Final field names and endpoint contracts are subject to approval. Candidate boundaries:

- `Company`: identity, category, official careers URL, overview, roles, and sourced evidence items with evidence type, source URL, and reviewed date. Existing free-text rounds become legacy evidence until reviewed; do not silently treat them as confirmed.
- `CompanyPreparationProgress`: unique user/company relation plus checklist completion and timestamps; only owner/admin can read or mutate.
- `Experience`: existing authored story plus source URL, interview date as reported, experience level, source type, moderation/report state, normalized deduplication key, and related practice references. Defaults preserve old documents.
- `Bookmark`: extend item types with story/company only after ensuring existing unique index semantics and validating referenced IDs. Keep records independent of content deletion.
- `JobApplication`: compatible stage mapping plus append-only status events, deadline, reminder preference, and notes. Existing rows are not overwritten or discarded.
- Existing `Job`, `Profile`, `Submission`, and `MockInterview` remain the sources for their respective metrics. Prefer aggregation/query services with indexes and pagination over loading all user records into memory.

Potential API surfaces to validate in implementation:

- Company catalog/detail and authenticated preparation progress read/update.
- Story list with `page`, `limit`, search, filters, and stable sort; create pending story; save/unsave; vote; report; admin moderation/archival.
- Application list and status transition with validation and history.
- Dashboard summary with documented metric definitions and bounded activity/history payloads.

Mutating endpoints require authentication, owner checks, validation, rate limiting where appropriate, and consistent error envelopes. Public endpoints return only public-safe fields. Company/story ingestion is an admin or controlled service operation, not an unrestricted public trigger.

## 9. Trust, Security, and Operations

- Research records include an auditable source, retrieval/review date, and content classification. External sites remain the source of truth; PlacementHub summaries link out and can be marked stale.
- Restrict CORS to configured origins. Apply admin middleware to catalog/story management. Avoid leaking auth reset fields, author email, or private resume/profile data in responses and logs.
- Add request validation and bounded pagination before performance tuning. Build indexes from observed filters/sorts; evaluate duplicate keys and migration impact before deployment.
- Migration plan: backup, dry-run/report counts, additive field/index migration, verification, rollback strategy. No destructive operation in this release.
- Use deployment previews and environment-specific secrets; never commit secrets. Deployment and live DB migration require explicit user approval.

## 10. Verification Design

- Unit/API tests: permissions, field validation, source labels, date handling, duplicate behavior, compatible status mapping, and old-document fallbacks.
- Frontend tests: back navigation/fallback, list-state restoration, filters, loading/empty/error states, keyboard interactions, and media cleanup.
- Browser verification: representative desktop and mobile viewports for directory, story list/detail, dashboard, and mock interview in portrait/landscape camera aspect ratios.
- Performance/security gates: bounded pagination, query/index review, safe CORS, no private public payload fields, and SPA direct-route loading.