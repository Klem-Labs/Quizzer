# AGENTS.md — Quizzer Build & UI Handoff Guide

Read this file **before making any UI, feature, or architectural changes** to Quizzer.

## 1. Mandatory First Step: Install `impeccable`

Before starting any UI or frontend work, install the **Impeccable** skill in this repository so you follow the project's established design discipline and anti-slop checks:

```bash
npx impeccable install
```

- Non-interactive option (adjust providers to match your agent harness):
  ```bash
  npx impeccable install -y --providers=claude,codex --scope=project
  ```
- Reload your agent session if required, then read:
  - [`PRODUCT.md`](./PRODUCT.md) — product truth, audience, constraints, and non-fabrication rules.
  - [`DESIGN.md`](./DESIGN.md) and [`.impeccable/design.json`](./.impeccable/design.json) — locked color tokens, typography (`Inter` + `JetBrains Mono` + `KaTeX`), spacing, radii, and component standards.
  - [`.impeccable/surfaces/src-app-page-tsx.md`](./.impeccable/surfaces/src-app-page-tsx.md) — surface brief and direction contract.
- Run deterministic UI checks after UI edits:
  ```bash
  npx impeccable detect src/app src/components
  ```

## 2. Build the Final Product From This Prototype

The current Next.js App Router implementation is a **complete, clickable UI prototype** that defines the visual language, layout hierarchy, navigation, keyboard shortcuts, and responsive phone/laptop behavior. Follow this prototype closely when wiring the real Neon PostgreSQL / Prisma backend and remaining production features:

- `/` — Daily Prep Dashboard (`src/app/page.tsx`, `src/components/DashboardClient.tsx`)
- `/notes` & `/notes/[subject]/[topic]/[slug]` — Real OS & DBMS Markdown reader with KaTeX math and synced SVG diagrams (`src/app/notes/`, `src/components/MarkdownRenderer.tsx`)
- `/quizzes` & `/quiz/[quizId]` — Topic-wise quizzes, daily subject quizzes, Practice vs Timed mode, and the in-quiz slide-over Paired Topic Notes drawer (`src/app/quizzes/`, `src/app/quiz/[quizId]/`, `src/components/QuizRunner.tsx`)
- `/revision` — Flip deck extracted from note `Key facts`, `Commonly confused`, and `oral.json` prompts (`src/app/revision/`, `src/components/RevisionClient.tsx`)
- `/dsa` — Daily DSA challenges screen (`src/app/dsa/`, `src/components/DsaClient.tsx`)
- `/leaderboard` — Cohort standings & subject accuracy comparison (`src/app/leaderboard/`, `src/components/LeaderboardClient.tsx`)
- `src/components/AppShell.tsx` — Desktop left sidebar, `Ctrl+K` quick jump palette, mobile drawer, and bottom navigation bar
- `src/components/Heatmap.tsx` — LeetCode-style 26-week activity heatmap

Replace client-side `localStorage` state (`src/lib/progress.ts`) and synthetic preview data (`src/lib/prototype-data.ts`) with real database-backed API routes while preserving:
- High readability and calm light-mode visual balance (do **not** invert light-background OS/DBMS SVG diagrams).
- Reliable keyboard navigation (`Ctrl+K`, `1-4`/`A-D`, `←/→`, `F` flag, `N` topic notes drawer, `Space` flip cards).
- Full phone usability alongside desktop.
- Answer-key security: never send `answer`, `distractorRationales`, `explanationMarkdown`, `solutionSql`, or non-sample `testCases` to the browser during an active official/timed quiz attempt.

## 3. Required Product Decisions for the Final Product

Every requirement below must be implemented in the final product (unless explicitly marked "skip implementation for now"):

### Daily Cadence
- **2 daily quizzes**, each with **10 questions** (one quiz per selected subject — default: Operating Systems and DBMS; expand cleanly as CN/OOPS notes land).
- **2 daily DSA problems** paired with relevant core CS concepts/notes whenever applicable.
- For every quiz (both on dashboard/index cards and inside the active quiz screen), keep the **notes for the covered topics immediately accessible**.
- **Day boundary:** A day ends at **00:00 GMT (5:30 AM IST)**. Use UTC (`00:00:00Z`) consistently for daily quiz/DSA rollovers, streak calculations, LeetCode-style heatmap buckets, and leaderboard day cutoffs.

### Full Schedule Page (`/schedule`)
- Add a dedicated **Schedule** page (linked in navigation) that displays the complete upcoming and past schedule for:
  - Daily subject quizzes (date, subject, covered topics, direct note links, completion status).
  - Daily DSA problems (date, problem title, concept tag, difficulty, external LeetCode link, completion status).
- Highlight the current day based on the **00:00 GMT / 5:30 AM IST** boundary.

### AI Audio-Only Interviews (Pages Only — Skip Implementation for Now)
- **Create the UI pages/routes for AI (audio-only) mock interviews**, linked from the app navigation, **but skip the real audio/AI backend implementation for now** (show clean empty/placeholder states without pretending audio streaming works).
- Design the setup flow so interviews can be generated from:
  - An uploaded/pasted **resume**, and/or
  - A **job description or skill list**.
- Align future scoring rules with existing repo conventions: `INTERVIEW_ORAL` prompts carry `includeInQuizScore = false` and `points = 0` inside quizzes.

### Minimal Authentication & Member Profiles
- Keep **minimal authentication** because only a small friend group / college cohort will use Quizzer (e.g., lightweight invite/passcode + member identity, or simple magic link / OAuth / credentials — avoid heavy enterprise auth flows).
- **Ask every member for their LeetCode username** during onboarding and allow editing it in profile settings so cohort DSA tracking/links work cleanly.

### Content Bank & Notes Expansion
- **Quiz bank coverage:** Create **at least 25 quiz questions for every topic** (across Operating Systems, DBMS, and any future subjects), grounded directly in `notes/` and validated with `npm run content:validate`. Count only scorable quiz items toward the 25-question minimum (`INTERVIEW_ORAL` prompts stay separate since `includeInQuizScore = false`).
- **Computer Networks (CN) notes:** Create structured CN notes under `notes/cn/` **only if a reference/book is attached or provided** (for example, supplied in the session or placed locally inside `/referances/`). **If no reference/book is provided for CN, do not create CN notes yet** — wait until a source is supplied. Never commit copyrighted reference PDFs.

### Lesser-Known, High-Signal LeetCode Problems by Concept
- For the daily DSA schedule, avoid filling the entire calendar with only overdone textbook problems (like *Two Sum*, *Valid Parentheses*, or *Climbing Stairs*).
- Select **not-very-popular, yet well-crafted ("hidden gem") LeetCode problems** for **every DSA concept** so cohort members actually test structural understanding.
- Verify every LeetCode slug, difficulty, and free/non-premium status before seeding into the production schedule database.

Suggested starting pool to verify and expand across remaining concepts (hash maps, two pointers, linked lists, heaps, tries, union-find, bit manipulation, greedy, backtracking):

| Concept | Problem | Difficulty | Why it's valuable |
| --- | --- | --- | --- |
| Sliding Window | `1438. Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit` | Medium | Requires maintaining dynamic min/max bounds with two monotonic deques |
| Sliding Window | `992. Subarrays with K Different Integers` | Hard | Teaches the `atMost(k) - atMost(k - 1)` transformation |
| Monotonic Stack | `907. Sum of Subarray Minimums` | Medium | Teaches contribution counting using left/right monotonic bounds |
| Monotonic Stack / 2D | `85. Maximal Rectangle` | Hard | Turns a 2D matrix into row-by-row histogram stack execution |
| Binary Search on Answer | `1011. Capacity To Ship Packages Within D Days` | Medium | Clean parametric binary search template |
| Binary Search + Graph | `778. Swim in Rising Water` | Hard | Bridges feasibility grid traversal with optimization |
| Trees / Tree DP | `687. Longest Univalue Path` | Medium | Separates local upward branch return values from global split-path updates |
| Graphs / Validation | `1361. Validate Binary Tree Nodes` | Medium | Tests in-degree, cycle detection, and single-root connectivity |
| Shortest Path + Counting | `1976. Number of Ways to Arrive at Destination` | Medium | Adapts Dijkstra to track shortest-path counts modulo `10^9 + 7` |
| DP + Binary Search | `1235. Maximum Profit in Job Scheduling` | Hard | Combines interval sorting, upper-bound binary search, and DP |
| Interval DP | `664. Strange Printer` | Hard | Sharp state-reduction interval DP |

## 4. Repository & Verification Rules

- **Git is the source of truth** for study notes (`notes/`) and question definitions (`content/questions/`). Run `npm run assets:sync` after touching note SVGs and `npm run content:validate` after content edits.
- **Never fabricate** placement outcomes, testimonials, benchmarks, or live cohort stats in production copy; label any preview/seed records clearly.
- **Never commit** `.env.local`, credentials, API keys, or copyrighted PDFs (`/referances/`).
- Before pushing changes, verify:
  ```bash
  npm run typecheck
  npx eslint src
  npm run build
  ```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
