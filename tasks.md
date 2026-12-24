# PlacementHub Implementation Tasks

## Workflow Gate

The user approved implementation. Tasks are marked complete only when their checks are verified. No production deployment or live database seed/migration has been run. The read-only local MongoDB ping currently returns `ECONNREFUSED`; seed and database-backed integration checks remain blocked until a database is available.

## Phase 1 - Existing Project Analysis and Bug Fixes (In Progress)

- [x] Confirm current local build/lint behavior and document the test baseline; add a Node backend test harness.
- [x] Trace the main auth/session, job recommendation, application, dashboard, company, experience, admin, and mock-interview paths; compare README claims with executable behavior.
- [ ] Fix confirmed high-risk issues in scope: unrestricted CORS callback, public company creation, public story sync trigger, public author email exposure, unbounded story/admin/dashboard queries, and unsafe/weakly validated inputs.
- [ ] Add consistent API validation, error responses, limits, and authorization tests; protect administrative operations with existing role middleware.
- [ ] Write a non-destructive DB migration/backup/restore plan and baseline counts for affected collections before any schema/data operation.
- [x] Confirm the isolated CORS, checklist validation, story URL/duplicate, and Mongo URI fixes with focused tests; do not modify unrelated behavior.

## Phase 2 - Navigation and UI Design System (Complete)

- [x] Add shared design tokens using existing CSS/Bootstrap/Lucide patterns.
- [x] Add reusable `BackButton`, safe direct-entry fallback, catch-all not-found view, and direct-route loading support.
- [x] Preserve company/story/job/practice list filters, sort, page, and scroll on detail entry/return and browser navigation.
- [x] Add responsive loading, empty, retry/error, success, and confirmation states to the touched flows.
- [x] Verify keyboard back-button activation, visible focus, reduced motion support, mobile widths, and desktop rendering.

## Phase 3 - Companies and Interview Roadmaps (In Progress)

- [ ] Research target employers during implementation using official careers/recruiting pages and accessible public reports; record URLs, evidence type, and checked date. Respect source access restrictions.
- [ ] Audit existing company seed values and distinguish verified facts, candidate reports, suggested preparation, and unverified legacy claims. Do not display unsupported salary/round/eligibility assertions as fact.
- [ ] Design additive company provenance/category and user-company progress data changes; review migration safety and indexes before applying.
- [ ] Implement company search/filter/sort, sourced logo fallback, responsive cards, and at least 50 sufficiently verified company records, or report an evidence-based shortfall rather than fabricate completeness.
- [ ] Implement company roadmap detail and authenticated checklist/bookmark persistence; expose relevant openings, practice, resources, and stories with attribution.
- [ ] Add API and UI tests for search, filters, evidence status, progress ownership, legacy data, and direct navigation.

## Phase 4 - Interview Stories and Content Updates (In Progress)

- [ ] Review existing seeded/imported stories for unsupported dates, outcomes, salaries, rounds, and questions; preserve source records and mark questionable legacy entries unverified pending admin review.
- [ ] Research candidate reports on the requested accessible sources; publish original summaries with source attribution, never copied content, and keep reported dates unchanged.
- [ ] Add source/report date, level, moderation, report, and deduplication fields using additive migration/backfill rules.
- [x] Implement paginated latest-first search/filter feed, internship/fresher filters, story detail, save-for-later, helpful voting, share form, and related practice links.
- [x] Implement pending moderation, admin review/report/archive, duplicate warning, privacy-safe public output, and an idempotent source seed command.
- [ ] Test sorting semantics (reported date vs submission date), legacy records, duplication, permissions, moderation transitions, and source attribution.

## Phase 5 - Mock Interview Camera Improvements (Complete)

- [x] Implement user-initiated camera permission and pre-interview preview; preserve camera-free start and voice/text modes.
- [x] Replace fixed crop with aspect-ratio-aware full-frame rendering for landscape/portrait; add mirror, fullscreen, and camera-toggle controls.
- [x] Make permission/device/security errors recoverable and accessible; never upload or record camera video.
- [x] Centralize and browser-test camera-track cleanup on off, finish, and in-app unmount; existing shared cleanup also stops recognition, synthesis, and timers.
- [x] Add role-topic selection while retaining the existing role-specific question and feedback contracts.
- [x] Verify granted/denied camera paths, camera-free continuation, `object-fit: contain`, mobile overflow, and track stop on off/finish/unmount.

## Phase 6 - Dashboard and User Experience (In Progress)

- [ ] Define source and calculation for every dashboard metric; use persisted user records only and align endpoint/frontend types.
- [x] Add company progress, saved stories, continue-preparation, recent activity, mock-interview performance, and recent application views with honest empty states.
- [x] Replace dashboard fallback/random recommendations with profile-gated, explainable recommendations using the existing deterministic matcher and active jobs.
- [ ] Add backwards-compatible application stage mapping and history/deadline requirements only if approved as part of this release; otherwise document as next-release proposal.
- [ ] Improve Home, Practice, Resources, Companies, Stories, Jobs, Resume Studio, Login, and Registration as scoped by the shared design system.
- [ ] Verify actual database metrics, user privacy boundaries, mobile layout, and regression flows for returning users.

## Phase 7 - Testing and Production Readiness (In Progress)

- [ ] Complete frontend build/lint, backend unit/integration tests, API permission/validation tests, and regression tests for existing authentication and progress.
- [ ] Run responsive browser checks for direct routes, navigation state, company/story workflows, dashboard, and mock interview camera states.
- [ ] Check accessibility (keyboard, focus, labels, contrast, reduced motion), loading/error/empty states, and SPA SEO/deep-link behavior.
- [ ] Review database indexes, bounded pagination, query plans where available, CORS, rate limits, secrets handling, privacy exposure, logging, and sync idempotency.
- [ ] Validate backup and recovery instructions and document environment/deployment configuration. Do not deploy or run live migrations without separate explicit approval.
- [ ] Report modified/new files, database/API changes, tests and results, known gaps, deployment steps, and next-release proposals.

## Next-Release Proposal Backlog (Not Included Without Scope Approval)

- [ ] Intelligent profile-based job recommendations with graduation eligibility, match explanations, verified links, and expired-job suppression.
- [ ] Full application tracking workflow with deadlines, reminders, notes, and immutable history.
- [ ] Editable 7/15/30-day personalized preparation plans.
- [ ] Opt-in placement notifications and email preferences.
- [ ] Source-grounded AI placement assistant with citations, profile-consent controls, and recruitment-claim safeguards.
- [ ] Expanded admin content lifecycle and audit tools for companies, stories, jobs, questions, resources, users, reports, and stale content.