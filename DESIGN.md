---
name: Quizzer
description: Calm, high-contrast study workspace for cohort placement and GATE prep pairing structured OS, DBMS and CN notes with daily quizzes, DSA challenges, and streak tracking.
colors:
  canvas: "#F8FAFC"
  surface: "#FFFFFF"
  subtle: "#F1F5F9"
  accent-soft: "#EFF6FF"
  accent-border: "#BFDBFE"
  ink-primary: "#0F172A"
  ink-secondary: "#334155"
  ink-muted: "#475569"
  ink-subtle: "#64748B"
  border-default: "#E2E8F0"
  border-strong: "#CBD5E1"
  cobalt-primary: "#2563EB"
  cobalt-hover: "#1D4ED8"
  emerald-success: "#059669"
  emerald-bg: "#ECFDF5"
  emerald-text: "#047857"
  amber-warning: "#D97706"
  amber-bg: "#FFFBEB"
  amber-text: "#B45309"
  crimson-danger: "#DC2626"
  crimson-bg: "#FEF2F2"
  crimson-text: "#B91C1C"
  teal-subject: "#0E7490"
typography:
  page-title:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  note-h1:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.96875rem"
    fontWeight: 400
    lineHeight: 1.72
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  page-desktop: "28px"
  page-mobile: "16px"
  card-pad: "20px 22px"
  grid-gap: "16px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt-primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 15px"
    height: "38px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "0 15px"
    height: "38px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "20px 22px"
---

## Overview

Quizzer follows a clean, familiar light/dark study-workspace direction (`canon`) tuned to the craft bar of Linear, LeetCode, Stripe Docs / Mintlify, and Notion. The interface stays quiet and highly readable for long reading sessions on both laptops and phones, supporting Light, Dark, and System themes while keeping synced light-background SVG diagrams uninverted on crisp white inner plates.

## Colors

- **Canvas & Surfaces:** Cool slate-tinted canvas (`#F8FAFC`) behind crisp white cards, sidebar, and reading panes (`#FFFFFF`).
- **Ink:** Deep slate primary text (`#0F172A`) and calibrated secondary/muted tiers (`#334155`, `#475569`, `#64748B`) for comfortable contrast.
- **Primary Accent:** Cobalt blue (`#2563EB`, hover/active `#1D4ED8`, soft tint `#EFF6FF`, hairline `#BFDBFE`) reserved for active navigation, primary actions, selected quiz options, and links.
- **Semantic States:** Emerald (`#059669`) for completed/correct states and DBMS subject dots; Teal (`#0E7490`) for the Computer Networks subject; Amber (`#D97706`) for due-today, streaks, flags, and Medium DSA tags; Crimson (`#DC2626`) for incorrect quiz states and low timed-quiz countdowns.
- **Streak Heatmap Ramp (Light):** `#E2E8F0` → `#BBF7D0` → `#4ADE80` → `#16A34A` → `#15803D`.
- **Dark Mode Palette (`:root[data-theme="dark"]`):** Cool slate canvas (`#0B1120`), elevated surface (`#111827`), subtle surface (`#1E293B`), borders (`#253349` / `#3B4C66`), primary text (`#F1F5F9`), secondary (`#CBD5E1`), muted/subtle (`#94A3B8`), cobalt links/accents (`#60A5FA` text, `#2563EB` solid button), dark cobalt soft tint (`#172554`), calibrated emerald/amber/crimson/teal semantic surfaces, and dark heatmap ramp (`#1E293B` → `#0E4429` → `#006D32` → `#26A641` → `#39D353`).
- **Diagrams in Dark Mode:** `.reader-figure` frames use `--diagram-frame-bg` while the `<img>` sits on a white inner plate (`background: #FFFFFF; padding: 10px;`) with zero CSS color inversion.

## Typography

- **UI & Long-form Prose:** `Inter` via `next/font/google` across navigation, dashboard cards, quiz stems, and notes (`72ch` max reading measure, `1.72` line height).
- **Code, Formulas, Shortcuts & Tabular Data:** `JetBrains Mono` strictly for code blocks, SQL/constraints, keyboard shortcut chips, and right-aligned tabular numeric columns. Mathematical expressions render via KaTeX.

## Layout

- **Desktop Shell:** Sticky `240px` left sidebar + sticky `60px` top bar with `Ctrl+K` quick-jump palette.
- **Page set:** Dashboard, Schedule, Notes, Quizzes, Revision, DSA, Leaderboard, Interview and Profile, plus sign-in and join screens outside the shell.
- **Mobile Shell (`≤960px`):** Sidebar collapses into a slide-over drawer; fixed `60px` bottom navigation bar surfaces Today, Notes, Quizzes, Interview, and Leaderboard (with Schedule, DSA Problems, Revision Cards, and Profile in the menu drawer).
- **Notes Reader:** 3-column desktop grid (`260px` topic tree / `minmax(0, 1fr)` reading card / `232px` outline & practice rail). Right rail hides at `≤1140px`; left tree moves to a drawer button at `≤960px`.
- **Dashboard:** Two daily subject quizzes side by side, two daily DSA challenges side by side, followed by the 26-week LeetCode-style streak heatmap and cohort leaderboard.

## Elevation & Depth

Cards rely on `1px solid #E2E8F0` hairlines and subtle elevation (`0 1px 2px rgba(15, 23, 42, 0.04)`). Overlays (command palette and slide-over drawers) use `0 16px 40px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.06)` over a muted slate backdrop.

## Shapes

- Small chips, code tags, and quiz key caps: `6px`
- Buttons, inputs, search bar, and quiz options: `8px`
- Primary cards and dialog containers: `12px`
- Status badges and streak avatars: `999px`

## Components

- **Task Cards:** Clean metadata row (subject + duration + completion/due badge), crisp title/summary, paired topic note chips, and primary/secondary actions.
- **Notes Reader Header:** Minimal breadcrumb, `In review` status pill, reading duration, and `Mark read` button.
- **Quiz Runner:** Practice vs Timed mode switch (Timed mode hides answers until submit), numbered question navigator with flag indicators, full keyboard navigation (`1-5`/`A-E`, `J`/`→`, `K`/`←`, `F`, `N`, `Enter`, `Esc`), and slide-over Paired Topic Notes Drawer preserving active quiz progress.
- **Revision Cards:** Keyboard-driven flip deck (`Space`, `1-4`, `←/→`) extracted directly from note `Key facts`, `Commonly confused`, and `oral.json` marking points.

## Do's and Don'ts

- **Do** pair every daily quiz, topic quiz, DSA prompt, and revision card directly back to its real Git Markdown note.
- **Do** show an honest empty state when a member or cohort has no activity yet. Every number comes from the database.
- **Do** clearly label any incomplete or pending feature as unavailable.
- **Don't** invent placement outcomes, testimonials, or live backend metrics.
- **Don't** clutter the distraction-free notes reader with full source-PDF provenance or editorial tags inline; keep only the minimal status badge in the header.
- **Don't** use dark-mode inversion hacks on light-background note diagrams.
