# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Primary users:** A small friend group or college cohort preparing together for campus placements and GATE exams, running shared daily quizzes and tracking progress side by side.
- **Job to be done:** Build and keep a consistent daily study habit across core CS subjects and DSA by reading verified study notes, taking daily and topic-wise quizzes, reviewing key facts, and comparing progress with peers.

## Product Purpose
Quizzer keeps a cohort's placement and GATE preparation in one place: structured, verified study notes paired directly with topic-wise quizzes, daily quizzes, daily DSA challenges, revision cards, and leaderboards. Success means cohort members show up daily, reinforce weak topics from trusted notes, and measure real progress without switching tools.

## Positioning
Unlike generic prep sites with unverified question dumps or ad-hoc study groups, Quizzer pairs every quiz and revision flow directly with structured, version-controlled study notes authored in Git, backed by daily cohort quizzes, DSA challenges, and leaderboards that turn solo exam prep into a shared routine.

## Operating Context
- Web application accessed on both laptops/desktops and phones during daily study sessions and long reading/revision blocks.
- Content is maintained in the Git repository (`notes/`, `content/questions/`, `content/quizzes/`, `content/syllabus/`) and mirrored as immutable versioned snapshots into Neon PostgreSQL (`NoteVersion`, `QuestionVersion`) so historical attempts and scores stay accurate when notes or questions change.
- Repository stack is Next.js 16 (App Router), React 19, TypeScript, Prisma 7 (`@prisma/adapter-neon`), and Neon PostgreSQL, with local SQL execution supported via `sql.js`.

## Capabilities and Constraints
- **Confirmed core focus:**
  - Daily quizzes, daily DSA challenges, and cohort leaderboards to maintain a consistent study streak.
  - Structured, verified study notes paired directly with topic-wise quizzes and revision cards.
- **Additional planned capabilities documented in repo specs:** Topic-wise practice and revision, prerequisite skill tree DAG (`prerequisitePaths`), progress analytics, and AI mock interviews (`INTERVIEW_ORAL` prompts marked `includeInQuizScore = false`, `points = 0` in quizzes).
- **Deterministic quiz grading:** `MCQ_SINGLE`, `MSQ_MULTI`, `NUMERICAL`, `CODE_OUTPUT`, and `SQL_QUERY` (executed client-side via `sql.js`) are graded deterministically without runtime AI.
- **Answer-key security:** Active official/timed quiz responses must strip `answer`, `distractorRationales`, `explanationMarkdown`, `solutionSql`, and non-sample `testCases` before sending questions to the browser.
- **Source-of-truth constraint:** Git study notes and quiz definitions remain the canonical authoring source of truth; PostgreSQL mirrors published snapshots.
- **Responsive requirement:** Studying notes and taking quizzes must work smoothly on phones, not just laptops.
- **Existing app state:** Current web UI is an early scaffold (`src/app/page.tsx`, `src/app/layout.tsx`, and `GET /api/health`). Quiz UI, notes reader, daily challenges, and leaderboards are not yet built.
- **Undecided facts:** Cohort onboarding/auth flow, exact scoring/streak rules for leaderboards, and whether the app will later open beyond a cohort remain open decisions.

## Brand Commitments
- **Name:** Quizzer (must be preserved).
- **Visual/brand assets:** No logo, color palette, or visual direction locked in yet.

## Evidence on Hand
- **Study notes (`notes/`):**
  - Operating Systems (`notes/os/`): 73 Markdown files across 11 topics with `_subject.json`.
  - DBMS (`notes/dbms/`): 46 Markdown files across 12 topics with `_subject.json`.
  - CN, OOPS, and DSA notes are referenced in product docs (`CLAUDE.md`) as planned subjects and do not exist yet.
- **Questions and quizzes:** 22 canonical question JSON files under `content/questions/` and legacy OS Markdown quizzes under `quizzes/os/`; 0 official quiz blueprints under `content/quizzes/` and 0 syllabus plans under `content/syllabus/` so far.
- **Docs:** `README.md`, `notes/README.md`, and `docs/architecture.md`.
- **Absences not to fabricate:** No testimonials, user counts, placement outcomes, benchmarks, or live leaderboard data exist yet.

## Product Principles
1. **Git is the source of truth:** Study notes and quiz definitions live, evolve, and stay verifiable in the repository; the app mirrors published snapshots without breaking historical scores.
2. **Paired learning over isolated drills:** Every quiz, revision prompt, and daily challenge ties back to structured, trusted notes so learners understand concepts rather than memorizing answers.
3. **Built for daily cohort rhythm:** Shared daily quizzes, DSA challenges, and leaderboards keep a small friend group or college cohort consistent and accountable.
4. **Phone-ready and calm for long sessions:** Reading notes and taking quizzes must be just as usable on a phone as on a laptop, with clear contrast, readable structure, and reliable keyboard support.

## Accessibility & Inclusion
- Prioritize high readability and clear contrast for long study sessions.
- Maintain reliable keyboard support across navigation, reading, and quiz-taking workflows.
- Ensure touch-friendly, responsive layouts for studying and taking quizzes on phones.
