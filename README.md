# Quizzer

Placement and GATE preparation platform built with **Next.js 16**, **React 19**, **TypeScript**, and **Prisma 7** backed by **Neon PostgreSQL**. The repository also serves as the version-controlled source of truth for structured study notes and topic-wise quizzes.

## Current Contents

- **Web App (`src/`)** — Next.js App Router scaffold with a database health check endpoint (`GET /api/health`).
- **Database (`prisma/`)** — Prisma 7 configuration and initial schema (`User`, `Subject`, `Topic`, `Note`, `NoteVersion`) using `@prisma/adapter-neon`.
- **Study Notes (`notes/`)** — Markdown-authored notes organized by subject and topic. See [`notes/README.md`](notes/README.md) for formatting and frontmatter conventions.
  - **Operating Systems (`notes/os/`)** — 11 topics:
    1. OS Fundamentals
    2. Processes
    3. Threads
    4. CPU Scheduling
    5. Synchronization
    6. Deadlocks
    7. Memory Management
    8. Virtual Memory
    9. File Systems
    10. I/O and Disk Scheduling
    11. Protection and Security
- **Quizzes (`quizzes/`)** — Topic-wise Markdown quizzes (starting with `quizzes/os/cpu-scheduling/medium.md`).

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Language | TypeScript 5.9 |
| ORM / Migrations | Prisma 7 (`@prisma/adapter-neon`) |
| Database | Neon PostgreSQL |
| Linting | ESLint 9 (`eslint-config-next`) |
| Runtime | Node.js `>=22.12.0` |

## Repository Structure

```text
Quizzer/
├── notes/                  # Version-controlled study notes (Markdown)
│   ├── README.md           # Authoring & frontmatter conventions
│   └── os/                 # Operating Systems notes + _subject.json
├── quizzes/                # Topic-wise quiz files (Markdown)
│   └── os/
│       └── cpu-scheduling/
├── prisma/
│   └── schema.prisma       # Initial database schema
├── src/
│   ├── app/
│   │   ├── api/health/     # Health check API route
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── lib/
│       └── db.ts           # Prisma client setup
├── .env.example            # Required environment variable placeholders
├── next.config.ts
├── prisma.config.ts
└── tsconfig.json
```

## Getting Started

### Prerequisites

- **Node.js** `>=22.12.0`
- **npm**
- A **Neon PostgreSQL** database (pooled and direct connection strings)

### 1. Install dependencies

```bash
npm install
```

`postinstall` runs `prisma generate` automatically to generate the Prisma client into `src/generated/prisma`.

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Neon connection strings:

```bash
cp .env.example .env.local
```

```env
# Pooled connection (host contains "-pooler"), used by the application.
DATABASE_URL="postgresql://USER:PASSWORD@ENDPOINT-pooler.REGION.aws.neon.tech/DATABASE?sslmode=require"

# Direct connection, used by Prisma migrations.
DATABASE_URL_UNPOOLED="postgresql://USER:PASSWORD@ENDPOINT.REGION.aws.neon.tech/DATABASE?sslmode=require"
```

> Never commit `.env.local` or real database credentials.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You can check database connectivity at `/api/health`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run `next typegen` and TypeScript checking |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Create and apply migrations in development |
| `npm run db:deploy` | Apply pending migrations in production |
| `npm run db:status` | Check Prisma migration status |
| `npm run db:studio` | Open Prisma Studio |

## Database Setup Notes

- The application uses `DATABASE_URL` (pooled Neon connection) for normal queries.
- Prisma CLI migrations use `DATABASE_URL_UNPOOLED` (direct connection), configured in [`prisma.config.ts`](prisma.config.ts).
- Study notes are authored in `notes/` first; `Note.sourcePath` and `NoteVersion` are designed to mirror published Markdown files from Git into PostgreSQL (the importer is not implemented yet).

## Contributing Notes & Quizzes

- Follow the directory layout and Markdown rules in [`notes/README.md`](notes/README.md).
- Use lowercase `kebab-case` for file and directory names.
- Keep binary assets inside the relevant topic's `assets/` directory with relative links and alt text.
