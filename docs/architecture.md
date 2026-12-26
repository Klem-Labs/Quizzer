# Quizzer Architecture

## Overview

Quizzer uses a **Git-as-Content-CMS** architecture backed by **Next.js 16 (App Router)**, **Prisma 7** (`@prisma/adapter-neon`), and **Neon PostgreSQL**:

- **Git repository** is the canonical authoring source of truth for study notes (`notes/`), binary/SVG assets (`notes/**/assets/`), canonical question banks (`content/questions/`), DSA problems (`content/dsa/`), the daily schedule (`content/schedule/`), official quiz blueprints (`content/quizzes/`), and syllabus plans (`content/syllabus/`).
- **PostgreSQL (Neon)** mirrors published content via idempotent, versioned snapshots (`NoteVersion`, `QuestionVersion`) so future attempts and historical scores remain immutable when content is updated.
- **Runtime quiz grading** is deterministic and zero-AI for `MCQ_SINGLE`, `MSQ_MULTI`, `NUMERICAL`, `CODE_OUTPUT`, and `SQL_QUERY` (executed locally on the user's device via `sql.js` / SQLite WASM). `INTERVIEW_ORAL` prompts carry `includeInQuizScore = false` and `points = 0` in quizzes.

## Static Assets Convention

- Source assets live in `notes/<subject>/<topic>[/<subtopic>]/assets/<file>`.
- `scripts/sync-assets.ts` (`npm run assets:sync`) copies every asset to `public/content-assets/<subject>/<topic>[/<subtopic>]/<file>` and removes stale files.
- `npm run assets:check` verifies zero drift between `notes/**/assets/` and `public/content-assets/`.
- `predev` and `prebuild` run `npm run assets:sync` automatically.
- Web pages and canonical question JSON reference assets via `/content-assets/<subject>/<topic>/<filename>`.

## Database Connection & Migrations

- **Application queries (`src/lib/db.ts`):** use `DATABASE_URL` (pooled Neon connection string containing `-pooler`).
- **Prisma CLI migrations (`prisma.config.ts`):** use `DATABASE_URL_UNPOOLED` (direct connection string).
- Never commit `.env.local` or real credentials.

### SQL-Only Constraints (Live in `prisma/migrations/`)

Prisma schema cannot express every PostgreSQL invariant directly. Keep these constraints in migrations whenever altering the schema:

1. **`User_email_lowercase_check`:** `CHECK ("email" = lower("email"))` ensures emails are stored in lowercase.
2. **`Topic_subjectId_parentId_slug_key`:** `UNIQUE NULLS NOT DISTINCT ("subjectId", "parentId", "slug")` prevents duplicate top-level topic slugs where `parentId IS NULL`.
3. **`Question_oral_not_scored_check`:** `CHECK (("type" = 'INTERVIEW_ORAL') = (NOT "includeInQuizScore"))` enforces that every oral question is unscored in quizzes and every auto-gradable question is scored.
4. **`QuizDefinitionQuestion_scored_points_check`:** `CHECK ((NOT "isScored" AND "points" = 0) OR ("isScored" AND "points" > 0))` prevents unscored quiz items from carrying points and scored items from having zero/negative points.
5. **`NoteVersion_contentHash_hex_check` / `QuestionVersion_contentHash_hex_check`:** lowercase 64-char SHA-256 hex check constraints (`"contentHash" ~ '^[0-9a-f]{64}$'`).
6. **`QuizDefinition_negativeMarking_check`:** `CHECK ("negativeMarkingFactor" >= 0 AND "negativeMarkingFactor" <= 1)`.
7. **`SyllabusPlanDay_day_week_check`:** `CHECK ("dayNumber" >= 1 AND "weekNumber" >= 1 AND "estimatedMinutes" > 0)`.

8. **`QuizAttempt_one_ranked_per_quiz_key`:** partial unique index on `("userId", "quizId") WHERE "isRanked"`, so each member has at most one ranked attempt per daily quiz, even with two simultaneous submissions.
9. **`QuizAttempt_submission_check`:** `submittedAt`, `score` and `day` are set together or not at all.
10. **`QuizAttempt_score_range_check`:** `CHECK ("total" > 0 AND ("score" IS NULL OR ("score" >= 0 AND "score" <= "total")))`.
11. **`User_leetcodeUsername_check`:** limits the characters and length of the LeetCode username.

## Runtime Data

The app reads notes, questions, DSA problems and the schedule from the repository files that ship with the build. PostgreSQL holds what members create:

| Table | Holds |
| --- | --- |
| `User` | Account, scrypt password hash and LeetCode username |
| `Session` | SHA-256 hash of each session token and its expiry. The token itself exists only in the member's cookie |
| `QuizAttempt` | Questions served, answers, score and the GMT day of submission |
| `StudyActivity` | One row per member, item and day for notes read, cards reviewed and DSA problems solved |
| `InterviewSession` | One AI audio-only mock interview sitting with redacted brief, compact `ledger`, delivery aggregates, and final `report` JSON |
| `InterviewTurn` | Ordered spoken/typed transcript turns (`interviewer` / `candidate`) with adaptive routing `decision`, `durationSec`, `wpm`, and `fillerCounts` |
| `SharedInterview` | Read-only sanitized report snapshot addressed by an unguessable slug (omits raw resume/JD by default) |

`content:sync` keeps versioned copies of notes and questions in PostgreSQL. Pages do not depend on them.

### Accounts

Members create an account with an email address, a password and their LeetCode username. There is no email service, so a forgotten password cannot be reset by the member.

### Day boundary

A day ends at 00:00 GMT (5:30 AM IST). `src/lib/day.ts` is the only place that computes the current day.

### Schedule

`content/schedule/daily.json` lists two quizzes of 10 questions and two DSA problems for each date. `npm run schedule:extend` only appends. Keeping it in Git means that all members get the same questions, and past days stay reproducible.

### Quiz attempts

- A member's first attempt at a daily quiz is **ranked** if it is timed and is taken on the quiz's own day. Practising a daily quiz first gives up the ranked attempt. Topic quizzes and later attempts are not ranked.
- A timed attempt has a deadline set by the server. Reloading resumes it, and a late submission is not ranked.
- While a timed attempt is running, its questions cannot be checked in another attempt.
- `startAttempt` stores the served question ids and returns questions without answers. `checkAnswer` works only in practice mode. `submitAttempt` grades on the server.

### Points and streaks

Defined in `src/lib/scoring.ts`:

- 5 points for each correct answer in a ranked quiz, so 50 for a perfect score
- 25 points for each scheduled DSA problem marked as solved
- A streak counts consecutive days with a submitted quiz or a solved DSA problem

Members mark DSA problems as solved themselves. LeetCode is not contacted to check them.

### AI Mock Interviews

- **Routes:** `/interview` (setup + history archive), `/interview/session/[id]` (live audio-only room with refresh-safe resume), `/interview/report/[id]` (owner report + exports), and `/interview/share/[slug]` (read-only sanitized share snapshot).
- **API endpoints:** `/api/interview/{providers,prep,turn,report,transcribe,share}` and `/api/interview/sessions{,/[id]}`. All endpoints except the read-only `/interview/share/[slug]` page require an active session (`getCurrentUser()`).
- **Zero-context-loss failover router (`src/lib/interview/providers.ts` & `engine.ts`):** Every turn replays the capped/PII-redacted brief, compact `InterviewLedger`, and full ordered `InterviewTurn[]` transcript from Postgres. Providers fail over automatically on HTTP `429`, transient `5xx`, timeouts, or malformed JSON in priority order: Gemini free tier (`gemini-3.5-flash-lite` turns / `gemini-3.8-flash` reports) → Groq (`openai/gpt-oss-20b` / `openai/gpt-oss-120b`) → OpenRouter (`openrouter/free`), all overridable via env vars.
- **Voice pipeline:** Browser `SpeechRecognition` (with auto-restart) and sentence-by-sentence `speechSynthesis` by default at `$0` voice cost, plus optional push-to-talk Groq Whisper (`whisper-large-v3-turbo`) when `GROQ_API_KEY` is configured and typed-answer fallback for browsers without speech recognition.
- **Quizzer-native grounding:** Prep and final reports match role/JD/weak spots against real `notes/{os,dbms,cn}/` files and `oral.json` marking points, linking study plan items straight to verified `/notes/[subject]/[topic]/[slug]` URLs.
- **Privacy & soft limits:** Emails and phone numbers are redacted before storage/LLM calls, raw resume/JD text is omitted from `SharedInterview` snapshots by default, and `INTERVIEW_DAILY_LIMIT` (default `6`) enforces a per-user daily soft cap using the `utcDay()` boundary.

## Versioning & Immutability

- **`Note` / `NoteVersion`:** `Note.publishedVersionId` uses a composite FK `(publishedVersionId, id) -> NoteVersion(id, noteId)` so a note can only publish one of its own versions. `NoteVersion` also caches extracted `keyFacts`, `commonlyConfused`, and `prerequisitePaths` during sync for instant revision cards and the prerequisite Skill Tree DAG.
- **`Question` / `QuestionVersion`:** `Question.currentVersionId` uses the same composite FK `(currentVersionId, id) -> QuestionVersion(id, questionId)`. `scripts/sync-content.ts` hashes canonicalized payload JSON (SHA-256) and inserts a new `QuestionVersion` row only when `contentHash` changes.
- **Cross-subject questions** map under the `cross-subject` subject slug (`Topic` belongs to `Subject`, keeping `Question.topicId` non-nullable).

## Canonical Content Pipeline

| Command | Script | Purpose |
| --- | --- | --- |
| `npm run assets:sync` | `scripts/sync-assets.ts` | Copy `notes/**/assets/` to `public/content-assets/` and prune stale files |
| `npm run assets:check` | `scripts/sync-assets.ts --check` | Fail if `public/content-assets/` drifts from `notes/**/assets/` |
| `npm run content:validate` | `scripts/validate-content.ts` | Validate JSON schemas (Zod), unique IDs, duplicate stems, note/asset refs, oral scoring invariant, DSA problems, schedule, at least 25 scored questions per topic, and execute every `SQL_QUERY` fixture in `sql.js` |
| `npm run dsa:verify` | `scripts/verify-dsa.ts` | Check each DSA slug, number, title, difficulty and free status against LeetCode |
| `npm run schedule:extend` | `scripts/extend-schedule.ts` | Append days to the daily schedule |
| `npm run content:sync:dry` | `scripts/sync-content.ts --dry-run` | Preview DB upserts without writing |
| `npm run content:sync` | `scripts/sync-content.ts` | Idempotently upsert subjects, topics, notes, questions, quizzes, and syllabus plans into Neon |

`scripts/convert-legacy-os-quizzes.ts` is the one-time converter used to migrate existing questions from `quizzes/os/*/medium.md` (132 MCQs + 33 oral questions) into `content/questions/os/<topic>/{medium,oral}.json`. Original Markdown quiz files remain untouched as an archive.

## Answer-Key Security Rule

Server actions and Server Components must **strip** `answer`, `distractorRationales`, `explanationMarkdown`, `solutionSql`, and non-sample `testCases` before sending questions to the browser during active official/timed attempts.
