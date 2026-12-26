# Quizzer

A shared study workspace for a cohort preparing for placements and GATE. Members read verified notes, take two daily quizzes, solve two daily DSA problems and compare progress. It is built with **Next.js 16**, **React 19**, **TypeScript** and **Prisma 7** on **Neon PostgreSQL**.

This repository is also the source of truth for the content: notes, questions, DSA problems and the daily schedule.

## Features

| Page | What it does |
| --- | --- |
| `/` | Today's two quizzes and two DSA problems, streak, activity heatmap and standings |
| `/schedule` | Every past and upcoming day, with topics, note links and completion status |
| `/quizzes`, `/quiz/[quizId]` | Daily and topic quizzes, in practice or timed mode, with the notes beside the questions |
| `/notes` | Markdown notes with formulas and diagrams |
| `/revision` | Flip cards made from the notes |
| `/dsa` | Daily LeetCode problems with hints and related notes |
| `/leaderboard` | Cohort standings by week, month and all time |
| `/interview` | Audio-only AI mock interviews with setup, live Web Speech/Whisper room, rubric reports, and sanitized share links |
| `/join`, `/login`, `/profile` | Accounts, LeetCode username and password change |

A day ends at **00:00 GMT (5:30 AM IST)** everywhere in the app.

## Content

| Subject | Notes | Scored questions |
| --- | --- | --- |
| Operating Systems | 73 files, 11 topics | 275 |
| Database Management Systems | 46 files, 12 topics | 300 |
| Computer Networks | 46 files, 10 topics | 250 |

There are 131 DSA problems in `content/dsa/problems.json`. OOPS notes will be added when a source is available.

## Getting started

You need **Node.js** `>=22.12.0`, npm and a **Neon PostgreSQL** database.

1. Install the packages. This also generates the Prisma client.

   ```bash
   npm install
   ```

2. Copy the environment file and fill it in.

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | Pooled Neon connection (host contains `-pooler`), used by the app |
   | `DATABASE_URL_UNPOOLED` | Direct Neon connection, used by migrations |
   | `GEMINI_API_KEY` | Optional server-side key for AI mock interviews (Gemini free tier primary) |
   | `GROQ_API_KEY` | Optional server-side key for Groq free-tier failover and Whisper STT |
   | `OPENROUTER_API_KEY` | Optional server-side key for OpenRouter `:free` tertiary backup |
   | `GEMINI_TURN_MODEL`, `GEMINI_REPORT_MODEL` | Optional Gemini model overrides (defaults: `gemini-3.5-flash-lite`, `gemini-3.8-flash`) |
   | `GROQ_TURN_MODEL`, `GROQ_REPORT_MODEL`, `GROQ_WHISPER_MODEL` | Optional Groq model overrides (defaults: `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, `whisper-large-v3-turbo`) |
   | `OPENROUTER_FREE_MODEL` | Optional OpenRouter model override (default: `openrouter/free`) |
   | `INTERVIEW_DAILY_LIMIT` | Optional per-user daily soft limit on mock interviews (UTC day, default `6`) |

   All AI provider keys stay strictly server-side and are never requested in the UI. Before sending resume/JD text to free-tier LLMs or saving summaries, emails and phone numbers are redacted automatically; free-tier providers may log anonymized requests, so omit confidential data. Never commit `.env.local` or real credentials.

3. Apply the migrations.

   ```bash
   npm run db:deploy
   ```

4. Start the app and open [http://localhost:3000](http://localhost:3000). `/api/health` reports whether the database can be reached.

   ```bash
   npm run dev
   ```

Set the same two variables in the hosting environment when you deploy.

## Extending the schedule

The app shows the days listed in `content/schedule/daily.json`. When the schedule runs out, there are no new daily quizzes, so extend it in advance:

```bash
npm run schedule:extend -- --days 30
npm run content:validate
```

The script only adds days after the last one. It rotates through every subject that has at least 25 scored questions in each topic, and it uses the least-used topics, questions and problems first. Do not edit past days, because members' results refer to them.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build`, `npm run start` | Build and start the production server |
| `npm run typecheck`, `npm run lint`, `npm test` | Code checks |
| `npm run assets:sync`, `npm run assets:check` | Copy note diagrams to `public/`, or check that the copies match |
| `npm run content:validate` | Check questions, notes references, DSA problems, the schedule and topic coverage |
| `npm run content:sync:dry`, `npm run content:sync` | Preview, or write, a versioned copy of the content in Neon |
| `npm run dsa:verify` | Check DSA problems against LeetCode |
| `npm run schedule:extend` | Add days to the schedule |
| `npm run db:migrate`, `npm run db:deploy`, `npm run db:status`, `npm run db:studio` | Prisma database commands |

## Repository structure

```text
notes/<subject>/<topic>/          study notes and their diagrams
content/questions/<subject>/      question banks (JSON)
content/dsa/problems.json         DSA problems
content/schedule/daily.json       daily quizzes and problems by date
prisma/                           schema and migrations
scripts/                          content checks, sync and schedule tools
src/app/                          pages and server actions
src/components/                   interface components
src/lib/                          grading, scoring, sessions, content and schedule loading
```

## Contributing content

- Notes: follow [`notes/README.md`](notes/README.md).
- Questions: ground every question in a note, and keep at least 25 scored questions in each topic. `npm run content:validate` checks this.
- DSA: run `npm run dsa:verify` after adding a problem. It must be free on LeetCode.

See [`docs/architecture.md`](docs/architecture.md) for how scoring, attempts and answer security work.
