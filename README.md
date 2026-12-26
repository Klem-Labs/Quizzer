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
| `/interview` | Placeholder screens for audio mock interviews. There is no backend yet |
| `/join`, `/login`, `/profile` | Invite-only accounts, LeetCode username and password change |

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
   | `INVITE_CODE` | Code that members enter to create an account. Leave it empty to close sign-ups |

   Never commit `.env.local` or real credentials.

3. Apply the migrations.

   ```bash
   npm run db:deploy
   ```

4. Start the app and open [http://localhost:3000](http://localhost:3000). `/api/health` reports whether the database can be reached.

   ```bash
   npm run dev
   ```

Set the same three variables in the hosting environment when you deploy.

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
