---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/notes/page.tsx","src/app/quiz/page.tsx"]
---

# Quizzer Prototype Surface Brief

## Scope
Clickable Next.js App Router web app prototype replacing the placeholder page across:
- `/` — Daily Prep Dashboard
- `/notes` and `/notes/[subject]/[topic]/[slug]` — Structured Study Notes Reader with real OS & DBMS notes
- `/quizzes` and `/quiz/[quizId]` — Topic-wise quizzes, daily subject quizzes (OS & DBMS), and clean quiz-taking screen with paired topic notes drawer
- `/revision` — Flashcards generated from real notes' Key facts, Commonly confused, and oral marking points
- `/dsa` — Two daily DSA challenges paired with OS/DBMS notes
- `/leaderboard` — Full cohort leaderboard with timeframe filters and subject accuracy breakdown

## Mode
Operate (dashboard, quizzes, DSA, revision, leaderboard) + Read (notes reader).

## Audience & Job
Small friend group or college cohort preparing together for campus placements and GATE exams, keeping a daily habit across core CS subjects and DSA on both laptops and phones.

## User-Confirmed Decisions
- Two daily subject quizzes (default: Operating Systems and DBMS, both backed by real `notes/`).
- Two daily DSA questions (clearly marked as synthetic sample prompts since DSA notes do not exist in Git yet).
- LeetCode-style study streak heatmap.
- Easy access to the exact paired topic notes from every quiz card and inside the active quiz screen.
- Clean distraction-free notes reader with only a minimal status indicator (`In review`) in the header.
- Craft bar benchmarked against Linear, LeetCode, Stripe Docs / Mintlify, and Notion.
- Synthetic cohort members, leaderboard scores, and streak history clearly labeled as sample cohort data; no invented placement claims.

## Direction contract
- **THESIS:** Quizzer delivers the clean, calm, familiar white-and-blue study workspace (`canon`) engineered to Linear/LeetCode/Stripe Docs/Notion precision, uniting two daily subject quizzes, two daily DSA problems, a LeetCode-style streak heatmap, and direct access to real version-controlled OS and DBMS notes.
- **OWN-WORLD:** Crisp `#F8FAFC` slate-tinted canvas, `#FFFFFF` cards and left sidebar, `#0F172A` high-contrast slate ink, `#2563EB` primary blue (`#1D4ED8` active/hover), `#E2E8F0` hairline borders, emerald/amber/rose strictly for semantic quiz/streak states, Inter UI sans paired with JetBrains Mono only for code, SQL, formulas, keyboard hints, and tabular numbers.
- **STORY:** A cohort member opens Quizzer, immediately sees today's two subject quizzes (with paired note links) and two daily DSA challenges above their streak heatmap and cohort standings, jumps straight into distraction-free OS/DBMS notes or a keyboard-driven quiz with an inline topic notes drawer, reviews flashcards from real Key facts, and tracks daily consistency side by side with friends.
- **FIRST VIEWPORT:** White 240px left sidebar (`Quizzer` mark, Today, Study Notes, Topic Quizzes, DSA Challenges, Revision Cards, Leaderboard, plus OS/DBMS quick jumps and streak footer), clean 64px top bar with `Ctrl+K` quick jump, followed by the 2x2 daily grid (two subject quiz cards paired with note access on top, two daily DSA cards beside/below) leading straight into the LeetCode-style heatmap and cohort leaderboard.
- **FORM:** `canon` ("The usual") chosen explicitly from the visual direction decision round, seed:75cde6bdd01d4021.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
