"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  checkAnswer,
  startAttempt,
  submitAttempt,
  type QuestionResult,
  type StartedAttempt,
} from "@/app/actions/quiz";
import type { AnswerInput } from "@/lib/grading";
import { useProgress } from "@/lib/progress";
import { POINTS_PER_CORRECT } from "@/lib/scoring";
import { SUBJECT_META } from "@/lib/subjects";
import type { QuizSummary } from "@/lib/types";
import { NotesDrawer, type DrawerNoteSummary } from "./NotesDrawer";

type Mode = "practice" | "timed";

interface QuizRunnerProps {
  quiz: QuizSummary;
  drawerNotes: DrawerNoteSummary[];
}

const CONNECTION_ERROR = "Could not reach the server. Check your connection and try again.";

export function QuizRunner({ quiz, drawerNotes }: QuizRunnerProps) {
  const [session, setSession] = useState<{ attempt: StartedAttempt; mode: Mode } | null>(null);

  return session ? (
    <QuizSession
      key={session.attempt.attemptId}
      quiz={quiz}
      drawerNotes={drawerNotes}
      attempt={session.attempt}
      mode={session.mode}
      onExit={() => setSession(null)}
    />
  ) : (
    <QuizStart
      quiz={quiz}
      drawerNotes={drawerNotes}
      onStart={(attempt, mode) => setSession({ attempt, mode })}
    />
  );
}

function QuizStart({
  quiz,
  drawerNotes,
  onStart,
}: QuizRunnerProps & { onStart: (attempt: StartedAttempt, mode: Mode) => void }) {
  const { progress } = useProgress();
  const [error, setError] = useState<string | null>(null);
  const [pendingMode, setPendingMode] = useState<Mode | null>(null);
  const [isPending, startTransition] = useTransition();

  const last = progress.quizzes[quiz.id];
  const isToday = quiz.kind === "daily" && quiz.day === progress.today;
  const isPastDaily = quiz.kind === "daily" && Boolean(quiz.day && quiz.day < progress.today);
  const canRank = (isToday || isPastDaily) && !last;

  const begin = (mode: Mode) => {
    setPendingMode(mode);
    setError(null);
    startTransition(async () => {
      try {
        const started = await startAttempt(quiz.id, mode);
        if (started.ok) onStart(started, mode);
        else setError(started.error);
      } catch {
        setError(CONNECTION_ERROR);
      }
    });
  };

  return (
    <div className="page-container" style={{ maxWidth: 940 }}>
      <Link href="/quizzes" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={14} /> Quizzes
      </Link>
      <div className="card quiz-card">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          <span className={SUBJECT_META[quiz.subject].badgeClass}>
            {SUBJECT_META[quiz.subject].name}
          </span>
          <span className="badge tabular">
            <Clock size={12} /> {quiz.questionCount} questions · {quiz.estimatedMinutes} min
          </span>
          {isPastDaily && !last ? (
            <span className="badge badge-amber">Expired · 50% max marks</span>
          ) : null}
          {last ? (
            <span className="badge badge-green tabular">
              <CheckCircle2 size={12} /> Last score {last.score}/{last.total}
            </span>
          ) : null}
        </div>
        <h1 className="page-title">{quiz.title}</h1>
        <p style={{ margin: "6px 0 20px", fontSize: 14.5, color: "var(--text-secondary)" }}>
          {quiz.description}
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {(quiz.kind === "daily" && canRank
            ? (["timed", "practice"] as const)
            : (["practice", "timed"] as const)
          ).map((mode, idx) => (
            <button
              key={mode}
              type="button"
              className={idx === 0 ? "btn btn-primary" : "btn btn-secondary"}
              disabled={isPending}
              onClick={() => begin(mode)}
            >
              {isPending && pendingMode === mode
                ? "Starting…"
                : mode === "timed"
                  ? "Start timed quiz"
                  : "Start practice"}
            </button>
          ))}
        </div>
        {error ? (
          <p role="alert" className="form-message" data-tone="error" style={{ marginTop: 14 }}>
            {error}
          </p>
        ) : null}

        <ul className="plain-list" style={{ marginTop: 18 }}>
          {canRank ? (
            <li>
              {isPastDaily
                ? `This daily quiz has expired. Your first timed attempt still counts for the leaderboard at 50% marks max (half of ${POINTS_PER_CORRECT} points per correct answer). Starting with practice gives up those points.`
                : `Your first timed attempt today counts for the leaderboard, at ${POINTS_PER_CORRECT} points per correct answer. Starting with practice gives up those points.`}
            </li>
          ) : null}
          <li>Timed mode shows answers after you submit, and submits itself when time runs out.</li>
          <li>Practice mode explains each question as soon as you check it.</li>
        </ul>
      </div>

      <section className="dashboard-section">
        <h2 className="section-title" style={{ marginBottom: 10 }}>
          Notes for this quiz
        </h2>
        <div className="chip-row" style={{ marginTop: 0 }}>
          {drawerNotes.map((n) => (
            <Link key={n.repoPath} href={n.href} className="note-chip">
              <BookOpen size={12} />
              <span>{n.title}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

type Answers = Record<string, AnswerInput>;

function hasAnswer(answer: AnswerInput | undefined): boolean {
  return (answer?.keys?.length ?? 0) > 0 || Boolean(answer?.value?.trim());
}

/** Unsent answers survive a reload, because the server resumes the running attempt. */
function readDraft(key: string): Answers {
  try {
    return JSON.parse(window.sessionStorage.getItem(key) ?? "{}") as Answers;
  } catch {
    return {};
  }
}

function QuizSession({
  quiz,
  drawerNotes,
  attempt,
  mode,
  onExit,
}: QuizRunnerProps & { attempt: StartedAttempt; mode: Mode; onExit: () => void }) {
  const { questions, attemptId } = attempt;
  const draftKey = `quizzer-draft-${attemptId}`;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Answers>(() => readDraft(draftKey));
  const [results, setResults] = useState<Record<string, QuestionResult>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    isRanked: boolean;
    isLateDaily: boolean;
    pointsEarned: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [deadline] = useState(() =>
    attempt.remainingMs === null ? null : Date.now() + attempt.remainingMs,
  );
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil((attempt.remainingMs ?? 0) / 1000));
  const [notesOpen, setNotesOpen] = useState(false);
  const [activeNotePath, setActiveNotePath] = useState(drawerNotes[0]?.repoPath ?? "");

  const current = questions[currentIdx];
  const currentAnswer = answers[current.id];
  const currentResult = results[current.id];
  const isRevealed = Boolean(currentResult);
  const submitted = summary !== null;

  const setAnswer = useCallback(
    (questionId: string, answer: AnswerInput) => {
      const next = { ...answers, [questionId]: answer };
      setAnswers(next);
      try {
        window.sessionStorage.setItem(draftKey, JSON.stringify(next));
      } catch {
        // Drafts are a convenience. The quiz works without storage.
      }
    },
    [answers, draftKey],
  );

  const handleSelectOption = useCallback(
    (key: string) => {
      if (isRevealed || submitted || isPending) return;
      const keys = answers[current.id]?.keys ?? [];
      const next =
        current.type !== "MSQ_MULTI"
          ? [key]
          : keys.includes(key)
            ? keys.filter((k) => k !== key)
            : [...keys, key];
      setAnswer(current.id, { keys: next });
    },
    [answers, current, isRevealed, submitted, isPending, setAnswer],
  );

  const handleCheck = useCallback(() => {
    if (mode !== "practice" || isPending) return;
    setError(null);
    startTransition(async () => {
      try {
        const checked = await checkAnswer(attemptId, current.id, answers[current.id] ?? {});
        if (checked.ok) setResults((prev) => ({ ...prev, [current.id]: checked.result }));
        else setError(checked.error);
      } catch {
        setError(CONNECTION_ERROR);
      }
    });
  }, [mode, isPending, attemptId, current.id, answers]);

  const handleSubmit = useCallback(() => {
    setError(null);
    startTransition(async () => {
      try {
        const outcome = await submitAttempt(attemptId, answers);
        if (!outcome.ok) {
          setError(outcome.error);
          return;
        }
        setResults(outcome.results);
        setSummary(outcome);
        window.sessionStorage.removeItem(draftKey);
      } catch {
        setError(CONNECTION_ERROR);
      }
    });
  }, [attemptId, answers, draftKey]);

  // The countdown submits the quiz once, with whatever has been answered.
  const autoSubmitted = useRef(false);
  useEffect(() => {
    if (deadline === null || submitted) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0 && !autoSubmitted.current) {
        autoSubmitted.current = true;
        handleSubmit();
      }
    };
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [deadline, submitted, handleSubmit]);

  const openPairedNote = useCallback(
    (repoPath?: string) => {
      const target = repoPath ?? current.sourceNoteLinks[0]?.repoPath;
      if (target && drawerNotes.some((n) => n.repoPath === target)) setActiveNotePath(target);
      setNotesOpen(true);
    },
    [drawerNotes, current],
  );

  // Full keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const lower = e.key.toLowerCase();
      if (lower === "n") {
        e.preventDefault();
        if (notesOpen) setNotesOpen(false);
        else openPairedNote();
        return;
      }
      if (notesOpen) {
        if (e.key === "Escape") setNotesOpen(false);
        return;
      }
      if (lower === "f") {
        e.preventDefault();
        setFlagged((prev) => ({ ...prev, [current.id]: !prev[current.id] }));
      } else if (e.key === "ArrowRight" || lower === "j") {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === "ArrowLeft" || lower === "k") {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (current.options) {
        const optIdx = Math.max("12345".indexOf(lower), "abcde".indexOf(lower));
        if (lower.length === 1 && optIdx >= 0 && current.options[optIdx]) {
          e.preventDefault();
          handleSelectOption(current.options[optIdx].key);
        } else if (
          e.key === "Enter" &&
          tag !== "BUTTON" &&
          tag !== "A" &&
          !isRevealed &&
          hasAnswer(currentAnswer)
        ) {
          e.preventDefault();
          handleCheck();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    notesOpen,
    openPairedNote,
    current,
    currentAnswer,
    questions.length,
    handleSelectOption,
    handleCheck,
    isRevealed,
  ]);

  const answeredCount = useMemo(
    () => questions.filter((q) => hasAnswer(answers[q.id])).length,
    [questions, answers],
  );
  const timer = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return (
    <div className="page-container" style={{ maxWidth: 940 }}>
      {/* Top breadcrumb + controls */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Link href="/quizzes" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Quizzes
          </Link>
          <span className={SUBJECT_META[quiz.subject].badgeClass}>
            {SUBJECT_META[quiz.subject].short}
          </span>
          <span className="badge">{mode === "timed" ? "Timed" : "Practice"}</span>
          {attempt.isRanked ? (
            <span className="badge badge-amber">
              <Trophy size={12} />{" "}
              {attempt.isLateDaily
                ? "Counts for leaderboard (50% max)"
                : "Counts for the leaderboard"}
            </span>
          ) : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {mode === "timed" && !submitted ? (
            <span
              className={secondsLeft < 120 ? "badge badge-red mono" : "badge mono"}
              role="timer"
              aria-label="Time left"
            >
              <Clock size={12} /> {timer}
            </span>
          ) : null}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => openPairedNote()}
          >
            <BookOpen size={14} />
            <span>Topic notes</span>
            <span className="kbd-chip" style={{ fontSize: 10 }}>
              N
            </span>
          </button>
        </div>
      </div>

      {/* Title & progress bar */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            gap: 12,
            marginBottom: 8,
            flexWrap: "wrap",
          }}
        >
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em" }}>
            {quiz.title}
          </h1>
          <span className="tabular" style={{ fontSize: 13, color: "var(--text-muted)" }}>
            {answeredCount}/{questions.length} answered
          </span>
        </div>

        <div
          style={{
            height: 6,
            borderRadius: 999,
            background: "var(--bg-subtle)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${((currentIdx + 1) / questions.length) * 100}%`,
              height: "100%",
              background: "var(--accent)",
              transition: "width 180ms ease",
            }}
          />
        </div>
      </div>

      {/* Question navigator strip */}
      <div
        role="navigation"
        aria-label="Question navigator"
        style={{
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        {questions.map((q, idx) => {
          const isCur = idx === currentIdx;
          const isAns = hasAnswer(answers[q.id]);
          const isFlag = Boolean(flagged[q.id]);
          const qRev = Boolean(results[q.id]);
          const qOk = results[q.id]?.correct;

          let bg = "var(--bg-surface)";
          let color = "var(--text-secondary)";
          let border = "var(--border-strong)";

          if (qRev && qOk) {
            bg = "var(--success-bg)";
            color = "var(--success-text)";
            border = "var(--success)";
          } else if (qRev) {
            bg = "var(--danger-bg)";
            color = "var(--danger-text)";
            border = "var(--danger)";
          } else if (isAns) {
            bg = "var(--bg-accent-soft)";
            color = "var(--accent-text)";
            border = "var(--accent-border)";
          }
          if (isCur) {
            border = "var(--accent)";
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className="mono quiz-nav-btn"
              aria-current={isCur ? "step" : undefined}
              aria-label={`Question ${idx + 1}${qRev ? (qOk ? ", correct" : ", incorrect") : isAns ? ", answered" : ""}${isFlag ? ", flagged" : ""}`}
              style={{
                border: `${isCur ? 2 : 1}px solid ${border}`,
                background: bg,
                color,
                fontWeight: isCur ? 700 : 500,
              }}
            >
              {idx + 1}
              {isFlag ? (
                <span
                  style={{
                    position: "absolute",
                    top: 3,
                    right: 3,
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--warning)",
                  }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Submitted summary banner */}
      {summary ? (
        <div
          role="status"
          className="card card-pad"
          style={{
            marginBottom: 18,
            background: "var(--bg-accent-soft)",
            borderColor: "var(--accent-border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: "var(--text-primary)" }}>
              {summary.score} of {summary.total} correct (
              {Math.round((summary.score / summary.total) * 100)}%)
            </div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>
              {summary.isRanked
                ? `${summary.pointsEarned} point${summary.pointsEarned === 1 ? "" : "s"} added to the leaderboard${summary.isLateDaily ? " (expired daily quiz · 50% max)" : ""}. `
                : ""}
              Saved to your streak. Step through the questions to read each explanation.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onExit}>
              <RotateCcw size={13} /> New attempt
            </button>
            <Link href="/" className="btn btn-primary btn-sm">
              Back to dashboard
            </Link>
          </div>
        </div>
      ) : null}

      {/* Main Question Card */}
      <div className="card quiz-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            marginBottom: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="mono" style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-subtle)" }}>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className="badge">{current.topicName}</span>
            {current.type === "MSQ_MULTI" ? (
              <span className="badge badge-blue">Select all that apply</span>
            ) : null}
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{
              color: flagged[current.id]
                ? "var(--warning-text)"
                : "var(--text-muted)",
            }}
            onClick={() =>
              setFlagged((prev) => ({
                ...prev,
                [current.id]: !prev[current.id],
              }))
            }
          >
            <Flag
              size={14}
              fill={flagged[current.id] ? "currentColor" : "none"}
            />
            <span>{flagged[current.id] ? "Flagged" : "Flag"}</span>
          </button>
        </div>

        <div style={{ marginBottom: 22 }}>{current.stemNode}</div>

        {/* Options or numerical input */}
        {current.type === "NUMERICAL" ? (
          <div style={{ maxWidth: 280, marginBottom: 18 }}>
            <label
              htmlFor="num-input"
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Numeric answer{current.numericUnit ? ` (${current.numericUnit})` : ""}
            </label>
            <input
              id="num-input"
              type="text"
              inputMode="decimal"
              className="form-input"
              disabled={isRevealed || submitted}
              autoComplete="off"
              value={currentAnswer?.value ?? ""}
              onChange={(e) => setAnswer(current.id, { value: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && hasAnswer(currentAnswer)) handleCheck();
              }}
            />
            {currentResult ? (
              <p style={{ margin: "8px 0 0", fontSize: 13.5, color: "var(--text-secondary)" }}>
                Correct answer: <strong>{currentResult.numericAnswer}</strong>
              </p>
            ) : null}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {current.options?.map((opt) => {
              const selected = currentAnswer?.keys?.includes(opt.key) ?? false;
              const isCorrectOpt = currentResult?.correctKeys?.includes(opt.key);
              let state: "idle" | "selected" | "correct" | "wrong" = "idle";
              if (isRevealed) {
                if (isCorrectOpt) state = "correct";
                else if (selected) state = "wrong";
              } else if (selected) {
                state = "selected";
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={isRevealed}
                  className="quiz-option"
                  data-state={state}
                  aria-pressed={selected}
                  onClick={() => handleSelectOption(opt.key)}
                >
                  <span className="quiz-option-key">{opt.key}</span>
                  <span style={{ flex: 1 }}>{opt.node}</span>
                  {isRevealed && isCorrectOpt ? (
                    <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : null}
                  {isRevealed && selected && !isCorrectOpt ? (
                    <XCircle size={18} color="var(--danger)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : null}
                </button>
              );
            })}
          </div>
        )}

        {/* Action row */}
        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: "1px solid var(--bg-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={14} /> Previous
          </button>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {mode === "practice" && !isRevealed ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!hasAnswer(currentAnswer) || isPending}
                onClick={handleCheck}
              >
                {isPending ? "Checking…" : "Check answer"}
              </button>
            ) : null}

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                className={
                  mode === "practice" && !isRevealed
                    ? "btn btn-secondary"
                    : "btn btn-primary"
                }
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
              >
                Next <ArrowRight size={14} />
              </button>
            ) : !submitted ? (
              <button
                type="button"
                className={isRevealed || mode === "timed" ? "btn btn-primary" : "btn btn-secondary"}
                disabled={isPending || answeredCount === 0}
                onClick={handleSubmit}
              >
                {isPending ? "Submitting…" : "Submit quiz"}
              </button>
            ) : null}
          </div>
        </div>

        {error ? (
          <p role="alert" className="form-message" data-tone="error" style={{ marginTop: 14 }}>
            {error}
          </p>
        ) : null}

        {/* The server sends the explanation only after the question has been answered */}
        {currentResult ? (
          <div
            style={{
              marginTop: 20,
              padding: "16px 18px",
              borderRadius: "var(--radius-md)",
              background: currentResult.correct
                ? "var(--success-bg)"
                : "var(--danger-bg)",
              border: `1px solid ${
                currentResult.correct
                  ? "var(--success-border)"
                  : "var(--danger-border)"
              }`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontSize: 14,
                fontWeight: 700,
                color: currentResult.correct
                  ? "var(--success-text)"
                  : "var(--danger-text)",
                marginBottom: 8,
              }}
            >
              {currentResult.correct ? (
                <>
                  <CheckCircle2 size={16} /> Correct
                </>
              ) : (
                <>
                  <XCircle size={16} /> Not quite. Review the explanation.
                </>
              )}
            </div>

            {currentResult.explanationNode}

            {current.sourceNoteLinks.length > 0 ? (
              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                {current.sourceNoteLinks.map((lnk) => (
                  <button
                    key={lnk.repoPath}
                    type="button"
                    className="note-chip"
                    style={{ cursor: "pointer", background: "var(--bg-surface)" }}
                    onClick={() => openPairedNote(lnk.repoPath)}
                  >
                    <BookOpen size={12} />
                    <span>Open note: {lnk.title}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Subtle keyboard legend (hidden on touch/small screens) */}
      <div className="quiz-shortcuts">
        <span>
          <span className="kbd-chip">1-4</span> / <span className="kbd-chip">A-D</span>{" "}
          Choose option
        </span>
        <span>
          <span className="kbd-chip">←</span> <span className="kbd-chip">→</span>{" "}
          Navigate
        </span>
        <span>
          <span className="kbd-chip">F</span> Flag
        </span>
        <span>
          <span className="kbd-chip">N</span> Topic notes drawer
        </span>
      </div>

      {notesOpen ? (
        <NotesDrawer
          notes={drawerNotes}
          activePath={activeNotePath}
          onSelect={setActiveNotePath}
          onClose={() => setNotesOpen(false)}
        />
      ) : null}
    </div>
  );
}
