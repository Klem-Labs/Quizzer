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
- Content is maintained in the Git repository (`notes/`, `content/questions/`, `content/dsa/`, `content/schedule/`) and mirrored as immutable versioned snapshots into Neon PostgreSQL (`NoteVersion`, `QuestionVersion`) so historical attempts and scores stay accurate when notes or questions change. Optional `content/quizzes/` and `content/syllabus/` files are supported by the validator and sync scripts.
- Repository stack is Next.js 16 (App Router), React 19, TypeScript, Prisma 7 (`@prisma/adapter-neon`), and Neon PostgreSQL, with local SQL fixture validation via `sql.js`.

## Capabilities and Constraints
- **Confirmed core focus:**
  - Daily quizzes, daily LeetCode-verified DSA challenges, AI audio-only mock interviews, and cohort leaderboards to maintain a consistent study streak.
  - Structured, verified study notes paired directly with topic-wise quizzes and revision cards.
- **Additional planned capabilities:** `SQL_QUERY` runner UI (schema/validator-ready via `sql.js`, 0 questions in bank yet), OOPS notes & question bank (waiting for a reference source), prerequisite skill tree DAG (`prerequisitePaths`), and forgot-password email reset.
- **Deterministic quiz grading:** `MCQ_SINGLE`, `MSQ_MULTI`, `NUMERICAL`, and `CODE_OUTPUT` are graded deterministically on the server without runtime AI. `INTERVIEW_ORAL` prompts carry `includeInQuizScore = false` and `points = 0` in quizzes and appear in `/revision` and AI mock interview grounding.
- **Answer-key security:** Active quiz attempts strip `answer`, `distractorRationales`, `explanationMarkdown`, `solutionSql`, and non-sample `testCases` before sending questions to the browser.
- **Source-of-truth constraint:** Git study notes and quiz definitions remain the canonical authoring source of truth; PostgreSQL mirrors published snapshots.
- **Responsive requirement:** Studying notes and taking quizzes must work smoothly on phones, not just laptops.
- **Existing app state:** Dashboard, schedule, notes, quizzes, revision, LeetCode-verified DSA, AI audio-only mock interviews, leaderboard, and account pages are all live and database-backed.
- **Decided:** Day boundary is **00:00 GMT (5:30 AM IST)**. A ranked daily quiz gives **5 points** per correct answer (**75 max** for 15-question quizzes; **50% cap** when started after its scheduled UTC day). A LeetCode-verified DSA solve gives **40 points**. A completed mock interview gives up to **150 points** (scaled from the 0–10 rubric score). Streaks count UTC days with a submitted quiz, a verified DSA solve, or a completed mock interview. Accounts use email, `scrypt` password, and a required LeetCode username.
- **Undecided facts:** Whether the app will later restrict signup to invite-only or open beyond a cohort, and how forgotten passwords are recovered.

## Brand Commitments
- **Name:** Quizzer (must be preserved).
- **Visual/brand assets:** No logo, color palette, or visual direction locked in yet.

## Evidence on Hand
- **Study notes (`notes/`):**
  - Operating Systems (`notes/os/`): 73 Markdown files and 101 SVG diagrams across 11 topics with `_subject.json`.
  - DBMS (`notes/dbms/`): 46 Markdown files and 44 SVG diagrams across 12 topics with `_subject.json`.
  - Computer Networks (`notes/cn/`): 46 Markdown files and 17 SVG diagrams across 10 topics with `_subject.json`.
  - OOPS and DSA notes do not exist yet.
- **Questions and quizzes:** 1,210 scored and 33 oral questions under `content/questions/` (OS 420/33, DBMS 445/0, CN 345/0), 161 DSA problems across 23 concepts under `content/dsa/problems.json`, and a 60-day schedule (`2026-12-26` to `2027-02-23`) under `content/schedule/daily.json` (15-question spiral days from `2026-12-27` onward: 9 current + 6 review; legacy 10-question Day 1 kept intact). Legacy OS Markdown quizzes remain under `quizzes/os/`.
- **Docs:** `README.md`, `AGENTS.md`, `notes/README.md`, and `docs/architecture.md`.
- **Absences not to fabricate:** No testimonials, user counts, placement outcomes or benchmarks exist.

## Product Principles
1. **Git is the source of truth:** Study notes and quiz definitions live, evolve, and stay verifiable in the repository; the app mirrors published snapshots without breaking historical scores.
2. **Paired learning over isolated drills:** Every quiz, revision prompt, and daily challenge ties back to structured, trusted notes so learners understand concepts rather than memorizing answers.
3. **Built for daily cohort rhythm:** Shared daily quizzes, DSA challenges, and leaderboards keep a small friend group or college cohort consistent and accountable.
4. **Phone-ready and calm for long sessions:** Reading notes and taking quizzes must be just as usable on a phone as on a laptop, with clear contrast, readable structure, and reliable keyboard support.

## Accessibility & Inclusion
- Prioritize high readability and clear contrast for long study sessions.
- Maintain reliable keyboard support across navigation, reading, and quiz-taking workflows.
- Ensure touch-friendly, responsive layouts for studying and taking quizzes on phones.
