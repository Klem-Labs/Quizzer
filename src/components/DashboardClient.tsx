"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Play,
} from "lucide-react";
import type {
  CohortMember,
  DsaChallenge,
  HeatmapDay,
  QuizDefinition,
} from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";
import { Heatmap } from "./Heatmap";

interface DashboardClientProps {
  dailyQuizzes: QuizDefinition[];
  dsaChallenges: DsaChallenge[];
  heatmapDays: HeatmapDay[];
  cohort: CohortMember[];
  totalNotes: number;
  totalQuestions: number;
}

export function DashboardClient({
  dailyQuizzes,
  dsaChallenges,
  heatmapDays,
  cohort,
  totalNotes,
  totalQuestions,
}: DashboardClientProps) {
  const { progress } = useLocalProgress();

  const completedDailyCount = dailyQuizzes.filter(
    (q) => Boolean(progress.completedQuizzes[q.id]),
  ).length;
  const solvedDsaCount = dsaChallenges.filter((d) =>
    progress.solvedDsa.includes(d.id),
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Today&apos;s Prep</h1>
          <p className="page-subtitle">
            Friday, 25 Dec · {completedDailyCount}/{dailyQuizzes.length} subject
            quizzes done · {solvedDsaCount}/{dsaChallenges.length} DSA solved
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/revision" className="btn btn-secondary btn-sm">
            Review Cards
          </Link>
          <Link href="/notes" className="btn btn-secondary btn-sm">
            <BookOpen size={14} />
            Browse {totalNotes} Notes
          </Link>
        </div>
      </div>

      {/* Two daily subject quizzes (OS + DBMS) with direct paired topic note access */}
      <section aria-labelledby="daily-quizzes-heading">
        <div className="section-header">
          <h2 id="daily-quizzes-heading" className="section-title">
            Daily Subject Quizzes
          </h2>
          <span className="section-meta">
            Operating Systems &amp; DBMS · Direct note links included
          </span>
        </div>

        <div className="daily-grid">
          {dailyQuizzes.map((quiz) => {
            const attempt = progress.completedQuizzes[quiz.id];
            const isOs = quiz.subject === "os";
            return (
              <article key={quiz.id} className="task-card">
                <div>
                  <div className="task-card-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span className={isOs ? "badge badge-blue" : "badge badge-green"}>
                        {isOs ? "Operating Systems" : "DBMS"}
                      </span>
                      <span className="badge tabular">
                        <Clock size={12} />
                        {quiz.questions.length} Qs · {quiz.estimatedMinutes} min
                      </span>
                    </div>
                    {attempt ? (
                      <span className="badge badge-green tabular">
                        <CheckCircle2 size={12} />
                        {attempt.score}/{attempt.total}
                      </span>
                    ) : (
                      <span className="badge badge-amber">Due today</span>
                    )}
                  </div>

                  <h3 className="task-card-title">{quiz.title}</h3>
                  <p className="task-card-desc">{quiz.description}</p>

                  <div className="chip-row" aria-label="Paired topic notes">
                    {quiz.topics.map((topic) => (
                      <Link
                        key={topic.slug}
                        href={topic.noteHref}
                        className="note-chip"
                      >
                        <BookOpen size={12} />
                        <span>{topic.name} notes</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="task-actions">
                  <Link href={`/quiz/${quiz.id}`} className="btn btn-primary">
                    <Play size={14} />
                    <span>{attempt ? "Retake quiz" : "Start quiz"}</span>
                  </Link>
                  <Link
                    href={quiz.topics[0]?.noteHref ?? "/notes"}
                    className="btn btn-secondary"
                  >
                    <BookOpen size={14} />
                    <span>Read notes</span>
                  </Link>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: 11.5,
                      color: "var(--text-subtle)",
                    }}
                  >
                    {quiz.sourceLabel}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Two daily DSA challenges */}
      <section className="dashboard-section" aria-labelledby="daily-dsa-heading">
        <div className="section-header">
          <h2 id="daily-dsa-heading" className="section-title">
            Daily DSA Challenges
          </h2>
          <span className="section-meta">
            2 sample prompts · Paired with OS concepts
          </span>
        </div>

        <div className="daily-grid">
          {dsaChallenges.map((problem) => {
            const solved = progress.solvedDsa.includes(problem.id);
            return (
              <article key={problem.id} className="task-card">
                <div>
                  <div className="task-card-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span className="badge badge-amber">{problem.difficulty}</span>
                      <span className="badge tabular">
                        <Clock size={12} />
                        {problem.estimatedMinutes} min
                      </span>
                    </div>
                    {solved ? (
                      <span className="badge badge-green">
                        <CheckCircle2 size={12} />
                        Solved
                      </span>
                    ) : (
                      <span className="badge">Pending</span>
                    )}
                  </div>

                  <h3 className="task-card-title">{problem.title}</h3>
                  <p className="task-card-desc">{problem.summary}</p>

                  <div className="chip-row">
                    {problem.patterns.map((p) => (
                      <span key={p} className="badge">
                        {p}
                      </span>
                    ))}
                    <Link href={problem.pairedNoteHref} className="note-chip">
                      <BookOpen size={12} />
                      <span>{problem.pairedTopicLabel}</span>
                    </Link>
                  </div>
                </div>

                <div className="task-actions">
                  <Link
                    href={`/dsa?problem=${problem.id}`}
                    className={solved ? "btn btn-success" : "btn btn-secondary"}
                  >
                    <Code2 size={14} />
                    <span>{solved ? "Review solution notes" : "Open challenge"}</span>
                  </Link>
                  <Link
                    href={problem.pairedNoteHref}
                    className="btn btn-ghost btn-sm"
                  >
                    <span>{problem.pairedNoteTitle}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Streak heatmap + compact cohort leaderboard */}
      <section className="dashboard-lower">
        <Heatmap initialDays={heatmapDays} />

        <div className="card card-pad" style={{ display: "flex", flexDirection: "column" }}>
          <div className="section-header" style={{ marginBottom: 10 }}>
            <h3 className="section-title">Cohort Leaderboard</h3>
            <Link
              href="/leaderboard"
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                color: "var(--accent-text)",
              }}
            >
              View all →
            </Link>
          </div>
          <p
            style={{
              margin: "0 0 12px",
              fontSize: 12.5,
              color: "var(--text-subtle)",
            }}
          >
            Sample cohort standings for preview (no live backend scores yet).
          </p>

          <div className="table-wrap" style={{ flex: 1 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th className="num">Streak</th>
                  <th className="num">Acc.</th>
                  <th className="num">Pts</th>
                </tr>
              </thead>
              <tbody>
                {cohort.slice(0, 5).map((m, idx) => {
                  const avgAcc = Math.round((m.osAccuracy + m.dbmsAccuracy) / 2);
                  const streak =
                    m.isCurrentUser &&
                    (progress.todayExtraQuizzes > 0 ||
                      progress.todayExtraDsa > 0)
                      ? m.streak + 1
                      : m.streak;
                  return (
                    <tr key={m.id} data-me={m.isCurrentUser ? "true" : undefined}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span
                            className="mono"
                            style={{
                              width: 16,
                              fontSize: 12,
                              color: "var(--text-subtle)",
                            }}
                          >
                            {idx + 1}
                          </span>
                          <span>
                            {m.name}
                            {m.isCurrentUser ? " (you)" : ""}
                          </span>
                        </div>
                      </td>
                      <td className="num">
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 3,
                          }}
                        >
                          <Flame size={12} color="#D97706" />
                          {streak}d
                        </span>
                      </td>
                      <td className="num">{avgAcc}%</td>
                      <td className="num">{m.monthlyPoints.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Quick continue reading strip */}
      <section className="dashboard-section">
        <div
          className="card card-pad"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
              Continue reading from repository notes
            </div>
            <div style={{ fontSize: 13.5, color: "var(--text-muted)", marginTop: 2 }}>
              {totalNotes} Markdown notes across Operating Systems &amp; DBMS ·{" "}
              {totalQuestions} quiz questions indexed
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link
              href="/notes/os/virtual-memory/tlb-and-effective-access-time"
              className="btn btn-secondary btn-sm"
            >
              TLB &amp; EMAT
            </Link>
            <Link
              href="/notes/dbms/normalization/boyce-codd-normal-form"
              className="btn btn-secondary btn-sm"
            >
              Boyce–Codd Normal Form
            </Link>
            <Link
              href="/notes/dbms/concurrency-control/two-phase-locking"
              className="btn btn-secondary btn-sm"
            >
              Two-phase Locking
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
