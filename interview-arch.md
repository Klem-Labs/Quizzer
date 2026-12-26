# Quizzer Interview 

 It pairs native browser speech recognition and synthesis (with optional Groq Whisper STT) with a **portable server-side free-tier AI router** (`gemini-3.5-flash-lite` + `gemini-helium` out of the box, plus optional Groq and OpenRouter `:free` models) 

---

### User Review & Critical Decisions

> [!IMPORTANT]
> **Matched to Quizzer's Exact Stack (`Next.js 16` · `React 19` · `Prisma 7 + Neon` · `Zod 4`)**
> Thanks for sharing `package.json`! Because this AI Studio preview runs on Vite + Express while your repo runs on Next.js 16 + Prisma 7 (Neon PostgreSQL), we will build the app so it **works live right here** AND every core layer is **directly portable into Quizzer**:
> - **UI Components**: Pure React 19 + `lucide-react` + Tailwind (`"use client"`-safe, no Vite-only APIs inside studio components).
> - **Validation & Types**: Shared **Zod 4** schemas for prep, turn decisions, delivery telemetry, and final rubric reports—identical between this Express preview and Quizzer's Next.js App Router `route.ts` handlers.
> - **Framework-Agnostic AI Core**: Pure TypeScript handler functions (`runPrep`, `runTurn`, `runReport`, `transcribeAudio`) wrapped by thin Express routes here so you simply wrap the exact same functions in Quizzer's Next.js route handlers.
> - **Persistence Contract**: Clean 5-method `InterviewStore` interface backed by `localStorage` in this preview, paired with a ready-to-paste **Prisma 7 + Neon PostgreSQL** schema and Next.js adapter snippet inside the app's **Quizzer Integration** panel (matching Quizzer's existing user auth and `db:migrate` workflow).

> [!NOTE]
> **Confirmed Choices from Our Q&A & Revisions**
> - **No Duplicate Login**: Quizzer already handles auth; this module skips creating a login screen and accepts Quizzer's optional `{ userId, displayName }` context.
> - **Zero-Cost AI Engine**: **Multi-provider free-tier router** on the server—uses **Gemini free tier** (`gemini-3.5-flash-lite` for fast live turns + `gemini-helium` for detailed final reports) via standard `GEMINI_API_KEY`, and automatically enables **Groq** (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, and optional **Whisper** STT) or **OpenRouter (`:free`)** when `GROQ_API_KEY` / `OPENROUTER_API_KEY` are set in `.env` / Secrets. **No AI Studio hosting required.**
> - **Voice Pipeline**: Browser Web Speech API (STT + TTS) for **$0 voice cost** by default, plus optional push-to-talk **Groq Whisper (`whisper-large-v3-turbo`)** for sharper technical-term recognition when `GROQ_API_KEY` is present.
> - **Interview Setup**: Custom role, seniority level, interview focus (including DSA / System Design presets matching Quizzer's prep focus), and pasted resume or job description.
> - **Reports & Sharing**: Detailed multi-criteria evaluation reports saved locally in this preview behind `InterviewStore`, with **Shareable Read-Only Report Links**, **Print / PDF-ready layout**, **Markdown Summary**, and **JSON Export**.
> - **Visual Aesthetic**: Calm warm studio (light editorial) — archival paper canvas, editorial serif headings, quiet dividers, and focused audio-room choreography.

> [!WARNING]
> **Browser Speech & Free-Tier Quota Handling**
> Chrome, Edge, and Safari support continuous browser speech recognition cleanly. For friends on browsers without microphone speech APIs (such as Firefox), the studio provides a seamless typed-response fallback (or Groq Whisper push-to-talk if configured). If any provider returns a `429` rate limit, the server automatically fails over to the next configured free provider so an interview never stalls mid-question.

---

### 1. Overview & Core Concept

- **What It Does**: Cadence runs realistic, spoken-only mock interviews that sound focused and unhurried. You configure a target role, seniority, duration, and optionally paste your resume and job description. During the call, the interviewer speaks each question aloud, listens to your spoken answer, decides in real time whether to dig deeper, clarify, escalate difficulty, or move on, and never loses track of earlier answers. When you finish (or click **End & Generate Report**), Cadence produces an editorial-grade evaluation report grading technical knowledge, communication skills, problem solving, structure, and role alignment.
- **Who It Is For**: You and your friends preparing for technical, product, or behavioral interviews together—comparing detailed rubric feedback via private share links without burning API budget on audio streaming.
- **Key Value**: Effectively **$0 voice/audio cost**, fast turn-around latency, airtight full-interview context memory, and objective evidence-backed scoring derived from both *what* you said (Gemini evaluation) and *how* you delivered it (client-side pacing, WPM, pause, and filler-word analytics).

---

### 2. Cost & Free-Model Analysis (Groq vs. OpenRouter vs. Gemini Free Tier)

You raised a great point about keeping **both voice and LLM costs strictly at $0** using free models like Groq alongside Gemini. Here is the honest, side-by-side breakdown for a small group of friends running audio interviews:

#### A. Speech-to-Text (STT) & Text-to-Speech (TTS)

| Voice Option | Cost | Free-Tier Limits | Accuracy & Feel | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Default: Browser Web Speech API (STT + TTS)** | **$0** (unlimited, local/OS-native) | None (no daily caps) | Instant start; good in Chrome/Edge/Safari, occasional glitches on rare jargon | **Best primary default.** Zero quota pressure even if friends run 10 interviews/day. |
| **Optional: Groq Whisper (`whisper-large-v3-turbo`)** | **$0** (free tier, no card) | **10 RPM · 100 RPD · 30 min audio/hr · 2 hrs audio/day** (org-wide) | Noticeably sharper for accents, code terms & system-design acronyms | **Great optional upgrade** for push-to-talk turns when `GROQ_API_KEY` is added (~6–8 full interviews/day shared). |
| Gemini Live API (`gemini-4-live`) | Quota-heavy | Burns audio tokens every second (even silence) | Most natural barge-in | Skip for zero-cost goal. |

#### B. Interviewer Brain & Report Generator (Text LLM)

| LLM Provider | Active Free Models | Free-Tier Constraints & Catch | Setup Effort | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Gemini Free Tier (`gemini-3.5-flash-lite` + `gemini-helium`)** | `gemini-3.5-flash-lite` (fast turns), `gemini-helium` (deep reports) | $0, no card required; project-level RPM/TPM/RPD caps; paid fallback is ultra-cheap (~$0.25–0.30/1M input on Flash-Lite) if you ever scale | **Zero setup** (pre-wired in AI Studio) | **Best default.** Works immediately, crisp structured JSON, generous context window. |
| **Groq Free Tier** | `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `qwen/qwen3.8-27b` *(Note: mainstream Meta Llama 3.1/3.3 moved to Enterprise-only)* | $0, no card required; ultra-fast LPU inference; strict org-wide RPM/RPD caps shared across keys | Add `GROQ_API_KEY` in Secrets | **Best optional speed/failover engine.** Blazing turn speed and easy JSON mode via OpenAI-compatible API. |
| **OpenRouter `:free` Models** | Rotating `:free` open-weight models (`qwen`, `gpt-oss`, etc.) | **20 RPM · 50 RPD** (free account) or **1,000 RPD** (after $10 lifetime credit); free endpoints rotate & face congestion | Add `OPENROUTER_API_KEY` in Secrets | **Good tertiary backup** when primary free providers hit rate limits. |

> [!TIP]
> **The Practical Zero-Cost Winner: "Browser Voice + Dual Free-Tier LLM Router"**
> A single 25-minute interview uses roughly **12–18 short LLM calls** plus **1 final report call**. Using `gemini-3.5-flash-lite` for live turns (fast, lightest quota footprint) and `gemini-helium` for the final report costs **$0** on the free tier—and adding `GROQ_API_KEY` lets you switch live turns to Groq (`openai/gpt-oss-20b` / `120b` or `qwen/qwen3.8-27b`) or automatically fail over on `429` limits, plus opt into Groq Whisper transcription for technical jargon.

**How We Guarantee Zero Context Loss (Across Any Provider)**
1. **Provider-Agnostic Context Replay**: Every turn—whether handled by Gemini, Groq, or OpenRouter—receives the **complete structured conversation transcript**, your role/resume/JD brief, and a compact **Interview Ledger** (topics planned, topics covered, follow-up depth, observed weak points, and difficulty level). Because everything is replayed statelessly (`store: false` on Gemini), you can even switch providers mid-interview on a `429` rate limit without losing a single sentence of context.
2. **Structured Adaptive Decision Engine**: Every interviewer turn returns strict JSON containing the spoken prompt, the routing decision (`follow_up`, `probe_deeper`, `clarify`, `pivot_topic`, or `wrap_up`), the active topic, difficulty shift (`easier`, `steady`, `harder`), and updated ledger notes. All three providers support JSON output with server-side schema validation + safe retry parsing.
3. **Final Report Pass**: At wrap-up, a dedicated evaluation request analyzes the complete transcript, the role/JD brief, and client-measured delivery metrics (speaking speed in WPM, turn durations, filler word counts, silence pauses) to generate a consistent, evidence-quoted report.

**Smart Latency Optimizations**
- Use `gemini-3.5-flash-lite` (minimal/low thinking) or Groq's ultra-fast LPUs for live conversational turns so responses feel snappy and natural, while reserving `gemini-helium` (or `openai/gpt-oss-120b` if Groq is selected) for the detailed final report.
- Sentence-by-sentence playback into `speechSynthesis` so the interviewer begins speaking naturally without awkward freezes.
- Local audio metering via Web Audio `AnalyserNode` for an organic, calm waveform ring responding strictly to real microphone volume.

---

### 3. User Experience & Visual Design

- **Key User Flows**:
  1. **Studio Overview & Quick Entry**: An unhurried archival editorial entry screen introducing the zero-cost audio interview studio, with an immediate **Start New Interview** CTA and quick access to saved past reports—no login friction inside this drop-in module.
  2. **Interview Setup Sheet**: Choose or customize Role Title, Experience Level (Junior / Mid / Senior / Staff / Custom), Interview Type (Technical, System Design, Behavioral, Mixed), Target Duration / Question Depth, Interviewer Persona (Warm & Encouraging, Crisp & Analytical, Bar-Raiser), active free AI engine selector (auto-detected from `/api/providers`), optional **Resume** and **Job Description** paste fields, and browser voice/speed selector with a one-click audio test button.
  3. **Live Audio-Only Interview Room**: Minimal, distraction-free studio frame centered around a warm acoustic ring visualizer synced to real mic/speaker amplitude. Displays clean unboxed session metadata (elapsed time, question index, active phase, current topic) with bottom controls: **Mute/Unmute**, **Done Speaking / Send**, **Repeat Question**, **Live Captions Toggle** (default off for pure audio-only realism, one click to reveal), and **End & Generate Report**. Users can interrupt the AI voice immediately by pressing **Space** or clicking **Answer Now**.
  4. **Report Generation Transition**: Calm step-by-step progress screen while the AI evaluates the full transcript and computes rubric scores.
  5. **Detailed Final Report**: Editorial monograph layout featuring:
     - **Executive Summary & Recommendation** (overall score, hire-readiness tier, interviewer synopsis, top strengths, priority growth areas).
     - **Multi-Criteria Rubric Matrix**: Scored breakdown (0–10 with weighted totals and crisp horizontal bar comparisons) covering **Technical Knowledge**, **Communication Skills**, **Problem Solving & Trade-offs**, **Structure & Clarity**, **Role / JD Alignment**, and **Listening & Adaptability**. Each criterion includes concrete rationale and verbatim evidence quotes from your answers.
     - **Delivery & Communication Metrics**: Real client-measured speaking pace (WPM), average response length, filler-word breakdown (`um`, `uh`, `like`, `basically`, `actually`), and conciseness notes.
     - **Question-by-Question Review**: Expandable timeline pairing each AI question (with decision tag: *Follow-up*, *Deep dive*, *Pivot*), your spoken transcript, what worked well, what was missed, and a concise example of a stronger answer.
     - **Actionable Study Plan**: Targeted next steps and recommended follow-up interview drills based on gaps.
     - **Export & Share with Friends**: Copy a clean **Markdown Summary**, download **JSON Report**, open **Print / Save as PDF**, or copy a **Shareable Report Link** (in the standalone preview, encodes a stripped read-only snapshot in the URL hash with optional resume/JD omission; in Quizzer, stores the snapshot via your `InterviewStore.publishShare` adapter method).
  6. **History & Archive**: Clean tabular archive listing past interviews (role, date, duration, overall score, technical vs. communication scores, AI model used) with search, type filter, trend comparison, and delete confirmation—plus a clean **Quizzer Integration** tab containing copy-ready **Prisma 7 + Neon** models, **Next.js 16 App Router** route wrappers, `.env` keys, and the `InterviewStore` adapter snippet.

- **Visual Identity & Theme : Follow the application's theme

- **Interactive Feedback & Motion**:
  - Subtle 150–200ms hover and state transitions (`transform`/`opacity` only).
  - Live Web Audio canvas/SVG acoustic halo while listening or speaking (paused cleanly under `prefers-reduced-motion`).
  - Clear inline microphone permission recovery, empty-history onboarding prompt, skeleton loaders for saved reports, and non-blocking toast confirmations for copying share links or deleting sessions.

---

### 4. Key Product Decisions & Trade-Offs

- **Decision 1: Browser Web Speech API + Optional Groq Whisper STT**
  - *Chosen Approach*: Client-side `SpeechRecognition` + `speechSynthesis` by default, with optional push-to-talk **Groq `whisper-large-v3-turbo`** audio transcription when `GROQ_API_KEY` is configured on the server (auto-falling back to browser speech on cap/error).
  - *Why*: Achieves zero audio cost with unlimited everyday practice, while giving you a free high-accuracy Whisper upgrade path for tricky technical terms and accents.
  - *Alternatives Considered*: Gemini Live API and Gemini TTS (both consume audio token quotas every second of silence or playback).
- **Decision 2: Dual-Tier Free Model Strategy + Multi-Provider Failover Adapter**
  - *Chosen Approach*: Default to `gemini-3.5-flash-lite` for fast live turns and `gemini-helium` for detailed final reports (`store: false`, full-transcript + Ledger replay), wrapped in a unified server adapter that also supports **Groq** (`openai/gpt-oss-120b` / `openai/gpt-oss-20b` / `qwen/qwen3.8-27b`) and **OpenRouter (`:free`)** via server-side environment secrets, with automatic failover on `429` rate limits.
  - *Why*: Works on day one with zero extra keys, dramatically minimizes free-tier quota consumption, lets you plug in Groq/OpenRouter anytime with zero code changes, and keeps full context even if one provider hits a temporary rate limit.
  - *Alternatives Considered*: Hard-coding exclusively to Groq (breaks out-of-the-box before adding an external key and risks hitting shared 100 RPD caps when multiple friends practice) or using `previous_interaction_id` chaining (locks interviews to one provider and expires after 1 day on free tier).
- **Decision 3: Hybrid Communication Scoring (Objective + AI Rubric)**
  - *Chosen Approach*: Measure WPM, filler words, duration, and pause counts deterministically in the browser during the interview; pass those exact metrics alongside the transcript to Gemini for final scoring.
  - *Why*: Text-only AI cannot hear "um"s or measure speaking pace accurately unless given real telemetry; combining both makes the communication score genuinely actionable.
- **Decision 4: Swappable `InterviewStore` Adapter + Prisma 7 / Neon Blueprint**
  - *Chosen Approach*: Isolate persistence behind a minimal 5-method `InterviewStore` interface (`listSessions`, `getSession`, `saveSession`, `deleteSession`, `createShareSnapshot`). Implement it with `localStorage` for this live preview (plus URL-hash read-only sharing and JSON/Markdown/Print export), and bundle the exact **Prisma 7 + Neon PostgreSQL** model snippet matching Quizzer's `@prisma/adapter-neon` setup.
  - *Why*: Lets you test the full audio interview flow right now with zero login friction, and drop cleanly into Quizzer's existing database and `npm run db:migrate` workflow in minutes.
- **Decision 5: Framework-Agnostic AI Core + Thin Route Wrappers**
  - *Chosen Approach*: Keep prompts, **Zod 4** schemas, multi-provider LLM router, and Whisper STT inside pure TypeScript handler functions (`runPrep`, `runTurn`, `runReport`, `transcribeAudio`), mounted on Express routes here (`/api/providers`, `/api/interview/prep`, `/api/interview/turn`, `/api/interview/report`, `/api/transcribe`).
  - *Why*: Zero lock-in to Express or AI Studio—in Quizzer you simply call those exact same pure functions from Next.js 16 App Router `route.ts` handlers protected by Quizzer's existing auth guard, using standard `.env` keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, and/or `OPENROUTER_API_KEY`).

---

### 5. Technical Architecture & Data Strategy *(Technical Reference)*

```
┌─────────────────────────────────────────────────────────────────────────┐
│             Quizzer Interview Studio (React 19 · "use client")          │
│                                                                         │
│  ┌──────────────┐   ┌──────────────────┐   ┌─────────────────────────┐  │
│  │  Top Bar &   │   │  Studio Setup &  │   │   Live Audio Room       │  │
│  │  Overview    ├──►│  Voice Check     ├──►│   Web Speech STT / TTS  │  │
│  │  (No Login)  │   │  (Role/Resume/JD)│   │   Mic Level + Metrics   │  │
│  └──────┬───────┘   └────────┬─────────┘   └───────────┬─────────────┘  │
│         │                    │                         │                │
│         ▼                    ▼                         ▼                │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │   History Archive · Detailed Report · Share · Quizzer Adapter     │  │
│  └───────────────────────────┬──────────────────────────┬────────────┘  │
└──────────────────────────────┼──────────────────────────┼───────────────┘
                               │ HTTPS JSON + Zod 4       │ Swappable Interface
                               ▼                          ▼
┌──────────────────────────────────────────┐  ┌───────────────────────────┐
│   Pure TypeScript Interview Engine       │  │  InterviewStore Adapter   │
│   (Express here · Next.js 16 in Quizzer) │  │                           │
│                                          │  │  Preview: localStorage    │
│  GET  /api/providers                     │  │   + URL-hash share link   │
│   └─ Reports available free engines      │  │   + JSON / MD / PDF print │
│                                          │  │                           │
│  POST /api/interview/prep                │  │  In Quizzer (copy-ready): │
│   └─ runPrep(Zod input) -> Ledger        │  │   • Prisma 7 models       │
│                                          │  │     (InterviewSession,    │
│  POST /api/interview/turn                │  │      InterviewTurn,       │
│   └─ runTurn(transcript+Ledger) -> JSON  │  │      SharedInterview)     │
│                                          │  │   • Neon PostgreSQL       │
│  POST /api/interview/report              │  │   • Quizzer's existing    │
│   └─ runReport(transcript+stats) ->      │  │     logged-in userId      │
│      Detailed Rubric & Q&A Evaluation    │  └───────────────────────────┘
│                                          │
│  POST /api/transcribe (optional)         │
│   └─ Groq Whisper-large-v3-turbo STT     │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  Multi-Provider Free LLM Router    │  │
│  │  1. Gemini Free (default, 0 setup) │  │
│  │     • Turns: gemini-3.5-flash-lite │  │
│  │     • Report: gemini-helium        │  │
│  │  2. Groq Free (if GROQ_API_KEY)    │  │
│  │     • openai/gpt-oss-120b / 20b    │  │
│  │     • qwen/qwen3.8-27b             │  │
│  │  3. OpenRouter :free (if key set)  │  │
│  │  → Auto-failover on HTTP 429       │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

**Core Data Entities (Portable + Prisma 7 / Neon Ready)**
- **Interview Session (`InterviewSession`)**: `id`, optional `userId` (maps straight to Quizzer's existing User relation), role title, level, interview type (`technical`, `system_design`, `dsa`, `behavioral`, `mixed`), duration target, persona, brief summary (resume/JD text capped for safe payload bounds), current status (`active`, `completed`), Interview Ledger (`topicsPlanned`, `topicsCovered`, `currentDifficulty`), delivery aggregates (avg WPM, filler counts, total duration), overall & category scores, full structured final report JSON, provider/model metadata, and timestamps.
- **Transcript Turn (`TranscriptTurn`)**: Ordered turn entries (`id`, `sessionId`, `index`, `speaker`: `interviewer` | `candidate`, `text`, `decision`, `topic`, `durationSec`, `wpm`, `fillerCounts`, `timestamp`). Maps directly to a child Prisma table with `@@index([sessionId, index])`.
- **Shared Report Snapshot (`SharedReportSnapshot`)**: Sanitized read-only projection (omits raw resume/JD text by default) supporting instant URL-hash sharing in this preview and a share-slug Prisma table in Quizzer.

**Interactive Component & State Mapping**
- **Setup View**: Queries `/api/providers` on mount so users can pick any active free engine (Gemini Free Tier always ready; Groq / OpenRouter / Groq Whisper appear cleanly when their secret is configured). Offers quick presets (including DSA & Algorithms, Frontend Engineering, Backend & System Design, and Behavioral) plus custom Role, Level, Resume, and JD inputs validated with Zod. Calls `/api/interview/prep` to build the tailored topic plan and opening question, then saves via `InterviewStore`.
- **Live Audio Room**: Manages an explicit finite state machine (`initializing` → `speaking` → `listening` → `processing` → `paused` → `wrapping_up` → `error`). Handles Web Speech API auto-restart across browser timeouts, optional Groq Whisper push-to-talk clip recording (falling back cleanly to browser speech if unavailable or rate-limited), silence auto-submit timer, Spacebar barge-in/interrupt, manual text fallback input, and live filler/WPM counting.
- **Report Generator & Viewer**: On completion, posts the full transcript + delivery metrics to `/api/interview/report`, renders the multi-section report immediately (showing which model generated it in quiet unboxed metadata), saves via `InterviewStore`, and offers Copy Share Link, Copy Markdown Summary, Download JSON, and Print / Save as PDF.
- **History Archive**: Loads sessions from `InterviewStore`, supports live search + interview-type filter tabs, opens past reports, compares category scores across attempts, and allows permanent deletion with an in-page confirmation modal (no `window.alert` / `window.confirm`).
- **Quizzer Integration Panel**: Built-in copy-ready tab containing the exact **Prisma 7 schema snippet** (compatible with `@prisma/adapter-neon`), **Next.js 16 App Router `route.ts` handler wrappers**, required `.env` variables, and the **`InterviewStore` Prisma adapter** so dropping this into `Klem-Labs/Quizzer` is copy-paste straightforward (plus compatible with `npm run typecheck` and `npm run test` via `tsx --test`).

**Security & Verification Strategy**
- All API keys stay strictly server-side (`GEMINI_API_KEY`, optional `GROQ_API_KEY`, optional `OPENROUTER_API_KEY`)—never exposed to the browser or entered via UI inputs.
- Shared **Zod 4** request/response validation on every endpoint with payload bounds and safe retry/failover handling on HTTP `429` and transient upstream errors.
- Full TypeScript compile and ESLint verification covering both server and React 19 client bundles.
