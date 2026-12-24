# Quizzer Architecture

## Overview

Quizzer uses a **Git-as-Content-CMS** architecture backed by **Next.js 16 (App Router)**, **Prisma 7** (`@prisma/adapter-neon`), and **Neon PostgreSQL**:

- **Git repository** is the canonical authoring source of truth for study notes (`notes/`), binary/SVG assets (`notes/**/assets/`), canonical question banks (`content/questions/`), official quiz blueprints (`content/quizzes/`), and syllabus plans (`content/syllabus/`).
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

## Versioning & Immutability

- **`Note` / `NoteVersion`:** `Note.publishedVersionId` uses a composite FK `(publishedVersionId, id) -> NoteVersion(id, noteId)` so a note can only publish one of its own versions. `NoteVersion` also caches extracted `keyFacts`, `commonlyConfused`, and `prerequisitePaths` during sync for instant revision cards and the prerequisite Skill Tree DAG.
- **`Question` / `QuestionVersion`:** `Question.currentVersionId` uses the same composite FK `(currentVersionId, id) -> QuestionVersion(id, questionId)`. `scripts/sync-content.ts` hashes canonicalized payload JSON (SHA-256) and inserts a new `QuestionVersion` row only when `contentHash` changes.
- **Cross-subject questions** map under the `cross-subject` subject slug (`Topic` belongs to `Subject`, keeping `Question.topicId` non-nullable).

## Canonical Content Pipeline

| Command | Script | Purpose |
| --- | --- | --- |
| `npm run assets:sync` | `scripts/sync-assets.ts` | Copy `notes/**/assets/` to `public/content-assets/` and prune stale files |
| `npm run assets:check` | `scripts/sync-assets.ts --check` | Fail if `public/content-assets/` drifts from `notes/**/assets/` |
| `npm run content:validate` | `scripts/validate-content.ts` | Validate JSON schemas (Zod), unique IDs, duplicate stems, note/asset refs, oral scoring invariant, and execute every `SQL_QUERY` fixture in `sql.js` |
| `npm run content:sync:dry` | `scripts/sync-content.ts --dry-run` | Preview DB upserts without writing |
| `npm run content:sync` | `scripts/sync-content.ts` | Idempotently upsert subjects, topics, notes, questions, quizzes, and syllabus plans into Neon |

`scripts/convert-legacy-os-quizzes.ts` is the one-time converter used to migrate existing questions from `quizzes/os/*/medium.md` (132 MCQs + 33 oral questions) into `content/questions/os/<topic>/{medium,oral}.json`. Original Markdown quiz files remain untouched as an archive.

## Answer-Key Security Rule

Future quiz API routes and Server Components must **strip** `answer`, `distractorRationales`, `explanationMarkdown`, `solutionSql`, and non-sample `testCases` before sending questions to the browser during active official/timed attempts.
