# Quizzer

A shared study workspace for a college cohort preparing together for campus placements, OAs, and technical interviews. Members read verified core CS notes, take two daily quizzes, solve two daily LeetCode problems, run audio-only AI mock interviews, and track progress on a shared leaderboard.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Prisma 7** (`@prisma/adapter-neon`), and **Neon PostgreSQL**. This repository is also the version-controlled source of truth for all study notes, question banks, DSA problems, and the daily schedule.

## Features

| Route | What it does |
| --- | --- |
| `/` | Today's two daily quizzes and two daily DSA problems, streak, 26-week activity heatmap, and cohort standings |
| `/schedule` | Past and upcoming daily schedule with subjects, topics, direct note links, DSA problems, and completion status |
| `/notes`, `/notes/[subject]/[topic]/[slug]` | Distraction-free Markdown reader with KaTeX math, synced SVG diagrams, outline rail, Prev/Next navigation, and light/dark theme |
| `/quizzes`, `/quiz/[quizId]` | Daily and topic-wise quizzes in Practice or Timed mode, keyboard shortcuts, and a slide-over Paired Topic Notes drawer |
| `/revision` | Keyboard-driven flip deck extracted from note `Key facts`, `Commonly confused`, and OS `oral.json` prompts |
| `/dsa` | Daily LeetCode problems with concepts, hints, linked core CS notes, and live LeetCode submission verification |
| `/interview` | Audio-only AI mock interviews: setup (role/level/persona/resume/JD), live Web Speech or Groq Whisper room, rubric report, exports, and sanitized share links |
| `/leaderboard` | Weekly, monthly, and all-time cohort standings with subject accuracy and points breakdown (quizzes, DSA, interviews) |
| `/join`, `/login`, `/profile` | Cohort account creation, sign-in, display name, LeetCode username, and password management |

### Day Boundary, Scoring & Streaks

- **Day boundary:** Every daily rollover, streak, heatmap bucket, leaderboard window, and interview daily limit resets at **00:00 GMT (5:30 AM IST)** (`src/lib/day.ts`).
- **Ranked daily quizzes:** **5 points** per correct answer (**75 max** for a 15-question quiz; 50 for the legacy 10-question Day 1 quiz). Only a member's **first** attempt on a daily quiz in **Timed** mode is ranked. Missed daily quizzes started after their scheduled UTC day earn at most **50%** (`floor(raw × 0.5)`). Topic quizzes and practice attempts are unranked.
- **Daily DSA problems:** **40 points** per scheduled problem verified against the member's 20 most recent accepted LeetCode submissions (manual verify button on `/dsa` or nightly cron at **23:55 UTC / 5:25 AM IST**).
- **Mock interviews:** Up to **150 points** (`2 × 75`), scaled linearly from the 0–10 overall rubric score.
- **Streaks:** Count consecutive UTC days with at least one submitted quiz, verified DSA solve, or completed mock interview.
- **Navigation & shortcuts:** Desktop sidebar + `Ctrl+K` / `Cmd+K` quick jump. Mobile bottom bar surfaces **Today**, **Notes**, **Quizzes**, **Interview**, and **Leaderboard** (with **Schedule**, **DSA Problems**, **Revision Cards**, and **Profile** in the menu drawer). Inside quizzes: `1–5`/`A–E` select, `J`/`→` next, `K`/`←` prev, `F` flag, `N` notes drawer, `Enter` check. Inside revision cards: `Space`/`Enter` flip, `←/→` navigate, `1–4` rate.

## Current Content Bank

| Subject | Notes | Diagrams (SVG) | Scored questions | Oral prompts |
| --- | --- | ---: | ---: | ---: |
| Operating Systems (`os`) | 73 files, 11 topics | 101 | 420 | 33 |
| Database Management Systems (`dbms`) | 46 files, 12 topics | 44 | 445 | 0 |
| Computer Networks (`cn`) | 46 files, 10 topics | 17 | 345 | 0 |
| **Total** | **165 files, 33 topics** | **162** | **1,210** | **33** |

- **Question mix:** `MCQ_SINGLE` (921), `NUMERICAL` (144), `MSQ_MULTI` (107), `CODE_OUTPUT` (38), and `INTERVIEW_ORAL` (33 unscored prompts used in revision cards and mock-interview grounding). Difficulty split is ~**20% Easy / 60% Medium / 20% Hard** (245 / 755 / 243).
- **DSA pool:** **161** LeetCode problems across **23 concepts** in `content/dsa/problems.json`, favoring high-signal lesser-known problems.
- **Schedule:** `content/schedule/daily.json` currently spans **60 days** (`2026-12-26` through `2027-02-23`). Day `2026-12-26` uses 10-question quizzes; `2026-12-27` onward uses 15-question spiral quizzes.
- **Planned subjects:** OOPS notes will be added when a reference source is provided.

## Getting Started

Prerequisites: **Node.js `>=22.12.0`**, **npm**, and a **Neon PostgreSQL** database.

1. **Install dependencies** (also runs `prisma generate` into `src/generated/prisma/`):

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `DATABASE_URL` | Yes | Pooled Neon connection string (host contains `-pooler`), used at runtime |
   | `DATABASE_URL_UNPOOLED` | Yes (migrations) | Direct Neon connection string, used by Prisma CLI migrations |
   | `SESSION_SECRET` | Optional | Secret for HMAC-signing the short-lived `quizzer_user` companion cookie (falls back to `DATABASE_URL`) |
   | `CRON_SECRET` | Optional | Bearer token protecting `GET /api/cron/verify-dsa` (configured in `vercel.json`) |
   | `GEMINI_API_KEY` | Optional | Server-side key for AI mock interviews (Gemini free tier primary) |
   | `GEMINI_TURN_MODEL`, `GEMINI_REPORT_MODEL` | Optional | Overrides (defaults: `gemini-3.5-flash-lite`, `gemini-3.8-flash`) |
   | `GROQ_API_KEY` | Optional | Server-side key for Groq failover and optional push-to-talk Whisper STT |
   | `GROQ_TURN_MODEL`, `GROQ_REPORT_MODEL`, `GROQ_WHISPER_MODEL` | Optional | Overrides (defaults: `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, `whisper-large-v3-turbo`) |
   | `OPENROUTER_API_KEY`, `OPENROUTER_FREE_MODEL` | Optional | Tertiary `:free` backup (default: `openrouter/free`) |
   | `INTERVIEW_DAILY_LIMIT` | Optional | Per-user daily soft cap for new mock interviews per UTC day (default: `6`) |

   All AI keys remain strictly server-side. Emails and phone numbers are redacted from resume/JD text before LLM calls and storage, and free-tier providers may log anonymized requests—omit confidential personal data. Never commit `.env.local` or real credentials.

3. **Run database migrations:**

   ```bash
   npm run db:deploy
   ```

4. **Start the dev server** (automatically syncs note SVGs to `public/content-assets/` via `predev`):

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Check `/api/health` to verify database connectivity.

## Extending the Daily Schedule

`content/schedule/daily.json` is static in Git so every cohort member sees the exact same questions and past days stay immutable. Extend it before it runs out:

```bash
npm run schedule:extend -- --days 30
npm run content:validate
```

- Only appends days after the last entry; never edits past days.
- Rotates through every subject where **all** topics have at least **25** scored questions (`INTERVIEW_ORAL` excluded).
- Each generated daily quiz has **15 questions** in a **60/40 spiral**: **9** from the current least-used topic plus **6** review questions (**3** from the last 3 covered topics and **3** from older least-used topics; a subject's first day caps at 9).
- Topic quizzes also serve **15 questions** per attempt, prioritizing questions the member has seen least and avoiding today's daily questions.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Sync assets (`predev`) and start the Next.js dev server |
| `npm run build`, `npm run start` | Sync assets (`prebuild`), build for production, and start |
| `npm run typecheck` | Run `next typegen && tsc --noEmit` |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run unit tests via `tsx --test src/lib/*.test.ts` |
| `npm run assets:sync`, `npm run assets:check` | Mirror `notes/**/assets/` into `public/content-assets/` or fail on drift |
| `npm run content:validate` | Validate question schemas, unique IDs, duplicate stems, note/asset refs, oral scoring invariant, DSA pool, schedule, 25/topic floor, and `SQL_QUERY` fixtures via `sql.js` |
| `npm run content:sync:dry`, `npm run content:sync` | Preview or write idempotent versioned content snapshots into Neon |
| `npm run dsa:verify` | Verify DSA problem slugs, numbers, titles, difficulties, and free status against LeetCode |
| `npm run schedule:extend` | Append days to `content/schedule/daily.json` |
| `npm run db:generate`, `npm run db:migrate`, `npm run db:deploy`, `npm run db:status`, `npm run db:studio` | Prisma 7 database commands |

## Repository Structure

```text
notes/<subject>/<topic>/          Markdown study notes, _subject.json, and topic assets/
content/questions/<subject>/      Canonical question banks (JSON, grouped by topic)
content/dsa/problems.json         DSA problem pool (verified against LeetCode)
content/schedule/daily.json       Daily quiz and DSA schedule keyed by UTC date
quizzes/os/                       Legacy OS Markdown quiz archive (read-only reference)
public/content-assets/            Synced mirror of notes/**/assets/ (auto-generated)
prisma/                           Prisma schema and SQL migrations (with SQL-only CHECK/unique indexes)
scripts/                          Validation, asset sync, DB content sync, DSA check, schedule generator
src/app/                          Next.js App Router pages, Server Actions, and API routes
src/components/                   Client and Server UI components
src/lib/                          Auth, DB, day boundary, content/schedule loaders, grading, scoring, LeetCode, AI interview engine
docs/architecture.md              Design and database constraint reference
AGENTS.md                         Complete onboarding guide for coding agents
```

## Contributing Content

- **Notes:** Follow [`notes/README.md`](notes/README.md). Keep files in lowercase kebab-case, place diagrams under each topic's `assets/` folder, and end notes with `Key facts`, `Commonly confused`, and `Prerequisites`. Run `npm run assets:sync` after adding or editing SVGs.
- **Questions:** Ground every question in `notes/`, include `distractorRationales` for every wrong choice, keep at least **25** scored questions per topic, and run `npm run content:validate`.
- **DSA:** Select free, non-premium, high-signal problems across concepts and run `npm run dsa:verify` after editing `content/dsa/problems.json`.

For deeper architectural details, file formats, and agent conventions, see [`AGENTS.md`](AGENTS.md) and [`docs/architecture.md`](docs/architecture.md).
