"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import { useLocalProgress } from "@/lib/progress";

export interface PreparedQuizQuestion {
  id: string;
  topicName: string;
  type: "MCQ_SINGLE" | "MSQ_MULTI" | "NUMERICAL";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  stemNode: React.ReactNode;
  options?: { key: string; text: string; node?: React.ReactNode }[];
  correctKeys?: string[];
  numericAnswer?: number;
  numericTolerance?: number;
  explanationNode: React.ReactNode;
  sourceNoteLinks: { title: string; href: string; repoPath: string }[];
  isSample?: boolean;
}

export interface PreparedDrawerNote {
  repoPath: string;
  title: string;
  topicName: string;
  href: string;
  readingMinutes: number;
  contentNode: React.ReactNode;
}

interface QuizRunnerProps {
  quizId: string;
  title: string;
  subjectName: string;
  subjectSlug: "os" | "dbms";
  estimatedMinutes: number;
  sourceLabel: string;
  questions: PreparedQuizQuestion[];
  drawerNotes: PreparedDrawerNote[];
}

function isQuestionCorrect(
  q: PreparedQuizQuestion,
  selectedKeys: string[],
  numericValue: string,
): boolean {
  if (q.type === "NUMERICAL") {
    const num = Number(numericValue.trim());
    if (!Number.isFinite(num) || q.numericAnswer === undefined) return false;
    const tol = q.numericTolerance ?? 0.01;
    return Math.abs(num - q.numericAnswer) <= tol;
  }
  const correct = [...(q.correctKeys ?? [])].sort();
  const picked = [...selectedKeys].sort();
  return (
    correct.length === picked.length &&
    correct.every((k, idx) => k === picked[idx])
  );
}

export function QuizRunner({
  quizId,
  title,
  subjectName,
  subjectSlug,
  estimatedMinutes,
  sourceLabel,
  questions,
  drawerNotes,
}: QuizRunnerProps) {
  const { recordQuizAttempt } = useLocalProgress();

  const [mode, setMode] = useState<"practice" | "timed">("practice");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [numericAnswers, setNumericAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(estimatedMinutes * 60);

  const [notesOpen, setNotesOpen] = useState(false);
  const [activeNotePath, setActiveNotePath] = useState(
    drawerNotes[0]?.repoPath ?? "",
  );

  const current = questions[currentIdx];
  const currentSelected = answers[current.id] ?? [];
  const currentNumeric = numericAnswers[current.id] ?? "";
  const isRevealed = mode === "practice" ? Boolean(checked[current.id]) : submitted;

  // Countdown timer in Timed mode
  useEffect(() => {
    if (mode !== "timed" || submitted) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [mode, submitted]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleSelectOption = useCallback(
    (key: string) => {
      if (isRevealed) return;
      setAnswers((prev) => {
        const cur = prev[current.id] ?? [];
        if (current.type === "MSQ_MULTI") {
          const next = cur.includes(key)
            ? cur.filter((k) => k !== key)
            : [...cur, key];
          return { ...prev, [current.id]: next };
        }
        return { ...prev, [current.id]: [key] };
      });
    },
    [current, isRevealed],
  );

  const handleCheck = useCallback(() => {
    if (mode !== "practice") return;
    setChecked((prev) => ({ ...prev, [current.id]: true }));
  }, [mode, current.id]);

  const handleSubmit = useCallback(() => {
    let score = 0;
    for (const q of questions) {
      if (isQuestionCorrect(q, answers[q.id] ?? [], numericAnswers[q.id] ?? "")) {
        score++;
      }
    }
    setSubmitted(true);
    setChecked(
      Object.fromEntries(questions.map((q) => [q.id, true])),
    );
    recordQuizAttempt({
      quizId,
      score,
      total: questions.length,
      mode,
      completedAt: new Date().toISOString(),
    });
  }, [questions, answers, numericAnswers, quizId, mode, recordQuizAttempt]);

  const handleReset = () => {
    setCurrentIdx(0);
    setAnswers({});
    setNumericAnswers({});
    setChecked({});
    setFlagged({});
    setSubmitted(false);
    setSecondsLeft(estimatedMinutes * 60);
  };

  const openPairedNote = useCallback(
    (repoPath?: string) => {
      if (repoPath && drawerNotes.some((n) => n.repoPath === repoPath)) {
        setActiveNotePath(repoPath);
      } else if (current.sourceNoteLinks[0]) {
        const match = drawerNotes.find(
          (n) => n.repoPath === current.sourceNoteLinks[0].repoPath,
        );
        if (match) setActiveNotePath(match.repoPath);
      }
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
      } else if (lower === "f") {
        e.preventDefault();
        setFlagged((prev) => ({ ...prev, [current.id]: !prev[current.id] }));
      } else if (e.key === "ArrowRight" || lower === "j") {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === "ArrowLeft" || lower === "k") {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (current.options) {
        const digitIdx = ["1", "2", "3", "4"].indexOf(lower);
        const letterIdx = ["a", "b", "c", "d"].indexOf(lower);
        const optIdx = digitIdx >= 0 ? digitIdx : letterIdx;
        if (optIdx >= 0 && current.options[optIdx]) {
          e.preventDefault();
          handleSelectOption(current.options[optIdx].key);
        } else if (e.key === "Enter" && !isRevealed && mode === "practice") {
          const hasSelection = (answers[current.id] ?? []).length > 0;
          if (hasSelection) {
            e.preventDefault();
            handleCheck();
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    notesOpen,
    openPairedNote,
    current,
    questions.length,
    handleSelectOption,
    handleCheck,
    isRevealed,
    mode,
    answers,
  ]);

  const answeredCount = useMemo(
    () =>
      questions.filter(
        (q) =>
          (answers[q.id]?.length ?? 0) > 0 ||
          Boolean(numericAnswers[q.id]?.trim()),
      ).length,
    [questions, answers, numericAnswers],
  );

  const scoreSummary = useMemo(() => {
    let correct = 0;
    for (const q of questions) {
      if (isQuestionCorrect(q, answers[q.id] ?? [], numericAnswers[q.id] ?? "")) {
        correct++;
      }
    }
    return correct;
  }, [questions, answers, numericAnswers]);

  const activeDrawerNote =
    drawerNotes.find((n) => n.repoPath === activeNotePath) ?? drawerNotes[0];

  const hasCurrentAnswer =
    current.type === "NUMERICAL"
      ? Boolean(currentNumeric.trim())
      : currentSelected.length > 0;

  const currentIsCorrect = isRevealed
    ? isQuestionCorrect(current, currentSelected, currentNumeric)
    : false;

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
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <Link href="/quizzes" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Quizzes
          </Link>
          <span
            className={
              subjectSlug === "os" ? "badge badge-blue" : "badge badge-green"
            }
          >
            {subjectName}
          </span>
          <span style={{ fontSize: 12, color: "var(--text-subtle)" }}>
            {sourceLabel}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div
            role="tablist"
            aria-label="Quiz mode"
            style={{
              display: "inline-flex",
              padding: 2,
              borderRadius: "var(--radius-md)",
              background: "var(--bg-subtle)",
              border: "1px solid var(--border)",
            }}
          >
            {(["practice", "timed"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                className="btn btn-sm"
                style={{
                  height: 28,
                  background: mode === m ? "var(--bg-surface)" : "transparent",
                  color: mode === m ? "var(--text-primary)" : "var(--text-muted)",
                  boxShadow: mode === m ? "var(--shadow-card)" : "none",
                }}
                onClick={() => {
                  if (mode !== m) {
                    setMode(m);
                    handleReset();
                  }
                }}
              >
                {m === "practice" ? "Practice" : "Timed"}
              </button>
            ))}
          </div>

          {mode === "timed" ? (
            <span
              className="badge mono"
              style={{
                background:
                  secondsLeft < 120 ? "var(--danger-bg)" : "var(--bg-subtle)",
                color:
                  secondsLeft < 120 ? "var(--danger-text)" : "var(--text-primary)",
              }}
            >
              <Clock size={12} /> {formatTimer(secondsLeft)}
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
            {title}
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
          const isAns =
            (answers[q.id]?.length ?? 0) > 0 ||
            Boolean(numericAnswers[q.id]?.trim());
          const isFlag = Boolean(flagged[q.id]);
          const qRev = mode === "practice" ? Boolean(checked[q.id]) : submitted;
          const qOk = qRev
            ? isQuestionCorrect(q, answers[q.id] ?? [], numericAnswers[q.id] ?? "")
            : null;

          let bg = "var(--bg-surface)";
          let color = "var(--text-secondary)";
          let border = "var(--border-strong)";

          if (qRev && qOk) {
            bg = "var(--success-bg)";
            color = "var(--success-text)";
            border = "var(--success)";
          } else if (qRev && qOk === false) {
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
              className="mono"
              aria-current={isCur ? "step" : undefined}
              style={{
                position: "relative",
                width: 36,
                height: 34,
                borderRadius: 7,
                border: `${isCur ? 2 : 1}px solid ${border}`,
                background: bg,
                color,
                fontSize: 12.5,
                fontWeight: isCur ? 700 : 500,
                cursor: "pointer",
              }}
            >
              {idx + 1}
              {isFlag ? (
                <span
                  aria-label="Flagged"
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
      {submitted ? (
        <div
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
              Completed: {scoreSummary} / {questions.length} (
              {Math.round((scoreSummary / questions.length) * 100)}%)
            </div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>
              Progress saved locally to your dashboard and streak heatmap. Review
              each explanation or open the paired topic notes below.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
              <RotateCcw size={13} /> Retake
            </button>
            <Link href="/" className="btn btn-primary btn-sm">
              Back to dashboard
            </Link>
          </div>
        </div>
      ) : null}

      {/* Main Question Card */}
      <div className="card" style={{ padding: "26px 28px" }}>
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
            {current.isSample ? (
              <span className="badge badge-amber">Sample item</span>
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
              Numeric answer
            </label>
            <input
              id="num-input"
              type="text"
              inputMode="decimal"
              disabled={isRevealed}
              value={currentNumeric}
              onChange={(e) =>
                setNumericAnswers((prev) => ({
                  ...prev,
                  [current.id]: e.target.value,
                }))
              }
              placeholder="Enter value…"
              style={{
                width: "100%",
                height: 42,
                padding: "0 12px",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-strong)",
                fontSize: 15,
              }}
            />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {current.options?.map((opt) => {
              const selected = currentSelected.includes(opt.key);
              const isCorrectOpt = current.correctKeys?.includes(opt.key);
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
                  onClick={() => handleSelectOption(opt.key)}
                >
                  <span className="quiz-option-key">{opt.key}</span>
                  <span style={{ flex: 1 }}>{opt.node ?? opt.text}</span>
                  {isRevealed && isCorrectOpt ? (
                    <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : null}
                  {isRevealed && selected && !isCorrectOpt ? (
                    <XCircle size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: 2 }} />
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
                disabled={!hasCurrentAnswer}
                onClick={handleCheck}
              >
                Check answer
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
                className="btn btn-primary"
                onClick={handleSubmit}
              >
                Submit quiz
              </button>
            ) : null}
          </div>
        </div>

        {/* Explanation (ONLY shown when revealed in Practice mode or after Submit in Timed mode) */}
        {isRevealed ? (
          <div
            style={{
              marginTop: 20,
              padding: "16px 18px",
              borderRadius: "var(--radius-md)",
              background: currentIsCorrect
                ? "var(--success-bg)"
                : "var(--danger-bg)",
              border: `1px solid ${
                currentIsCorrect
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
                color: currentIsCorrect
                  ? "var(--success-text)"
                  : "var(--danger-text)",
                marginBottom: 8,
              }}
            >
              {currentIsCorrect ? (
                <>
                  <CheckCircle2 size={16} /> Correct
                </>
              ) : (
                <>
                  <XCircle size={16} /> Not quite — review the explanation
                </>
              )}
            </div>

            {current.explanationNode}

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

      {/* Subtle keyboard legend */}
      <div
        style={{
          marginTop: 14,
          display: "flex",
          gap: 14,
          flexWrap: "wrap",
          fontSize: 12,
          color: "var(--text-subtle)",
        }}
      >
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

      {/* Slide-over Paired Topic Notes Drawer */}
      {notesOpen && activeDrawerNote ? (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Paired topic study notes"
          onClick={() => setNotesOpen(false)}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
                  Paired Topic Notes
                </div>
                <div style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                  Your quiz progress stays saved while you read.
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Link
                  href={activeDrawerNote.href}
                  className="btn btn-secondary btn-sm"
                >
                  Full view <ExternalLink size={12} />
                </Link>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close topic notes drawer"
                  onClick={() => setNotesOpen(false)}
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {drawerNotes.length > 1 ? (
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  overflowX: "auto",
                  padding: "10px 18px",
                  borderBottom: "1px solid var(--border)",
                  background: "var(--bg-canvas)",
                  flexShrink: 0,
                }}
              >
                {drawerNotes.map((n) => (
                  <button
                    key={n.repoPath}
                    type="button"
                    className={
                      n.repoPath === activeDrawerNote.repoPath
                        ? "btn btn-primary btn-sm"
                        : "btn btn-secondary btn-sm"
                    }
                    onClick={() => setActiveNotePath(n.repoPath)}
                  >
                    {n.title}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="drawer-body">{activeDrawerNote.contentNode}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
