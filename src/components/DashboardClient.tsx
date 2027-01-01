"use client";

import React, { useState } from "react";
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
import { formatDay } from "@/lib/day";
import { useProgress } from "@/lib/progress";
import { SUBJECT_META } from "@/lib/subjects";
import type {
  CohortMember,
  DsaProblem,
  HeatmapDay,
  NoteSummary,
  QuizSummary,
} from "@/lib/types";
import { DifficultyBadge } from "./DifficultyBadge";
import { Heatmap } from "./Heatmap";
import { MemberProfileModal } from "./MemberProfileModal";

interface DashboardClientProps {
  dailyQuizzes: QuizSummary[];
  dsaProblems: DsaProblem[];
  heatmapDays: HeatmapDay[];
  cohort: CohortMember[];
  totalNotes: number;
  /** Unread notes for today's quiz topics. */
  nextNotes: Pick<NoteSummary, "title" | "href">[];
}

export function DashboardClient({
  dailyQuizzes,
  dsaProblems,
  heatmapDays,
  cohort,
  totalNotes,
  nextNotes,
}: DashboardClientProps) {
  const { progress } = useProgress();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const selectedMember = cohort.find((m) => m.id === selectedMemberId) ?? null;
  const rankOf = (m: CohortMember) =>
    1 + cohort.filter((other) => other.points.monthly > m.points.monthly).length;

  const completedDailyCount = dailyQuizzes.filter(
    (q) => Boolean(progress.quizzes[q.id]),
  ).length;
  const solvedDsaCount = dsaProblems.filter((d) =>
    progress.solvedDsa.includes(d.slug),
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Today&apos;s Prep</h1>
          <p className="page-subtitle">
            {formatDay(progress.today, true)} · {completedDailyCount}/{dailyQuizzes.length} subject
            quizzes done · {solvedDsaCount}/{dsaProblems.length} DSA solved
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/schedule" className="btn btn-secondary btn-sm">
            This week&apos;s schedule
          </Link>
          <Link href="/revision" className="btn btn-secondary btn-sm">
            Review cards
          </Link>
          <Link href="/notes" className="btn btn-secondary btn-sm">
            <BookOpen size={14} />
            Browse {totalNotes} notes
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
            New set at 5:30 AM IST
          </span>
        </div>

        {dailyQuizzes.length === 0 ? (
          <NothingScheduled what="quizzes" />
        ) : null}
        <div className="daily-grid">
          {dailyQuizzes.map((quiz) => {
            const attempt = progress.quizzes[quiz.id];
            return (
              <article key={quiz.id} className="task-card">
                <div>
                  <div className="task-card-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span className={SUBJECT_META[quiz.subject].badgeClass}>
                        {SUBJECT_META[quiz.subject].short}
                      </span>
                      <span className="badge tabular">
                        <Clock size={12} />
                        {quiz.questionCount} Qs · {quiz.estimatedMinutes} min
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
                    <span>{attempt ? "Practise again" : "Start quiz"}</span>
                  </Link>
                  <Link
                    href={quiz.topics[0]?.noteHref ?? "/notes"}
                    className="btn btn-secondary"
                  >
                    <BookOpen size={14} />
                    <span>Read notes</span>
                  </Link>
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
            Daily DSA Problems
          </h2>
          <span className="section-meta">
            Solve on LeetCode, then verify submission
          </span>
        </div>

        {dsaProblems.length === 0 ? (
          <NothingScheduled what="DSA problems" />
        ) : null}
        <div className="daily-grid">
          {dsaProblems.map((problem) => {
            const solved = progress.solvedDsa.includes(problem.slug);
            return (
              <article key={problem.slug} className="task-card">
                <div>
                  <div className="task-card-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <DifficultyBadge difficulty={problem.difficulty} />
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
                  <p className="task-card-desc">{problem.why}</p>

                  <div className="chip-row">
                    <span className="badge">{problem.concept}</span>
                    {problem.note ? (
                      <Link href={problem.note.href} className="note-chip">
                        <BookOpen size={12} />
                        <span>{problem.note.label}</span>
                      </Link>
                    ) : null}
                  </div>
                </div>

                <div className="task-actions">
                  <Link
                    href={`/dsa?problem=${problem.slug}`}
                    className={solved ? "btn btn-success" : "btn btn-secondary"}
                  >
                    <Code2 size={14} />
                    <span>{solved ? "Review problem" : "Open problem"}</span>
                  </Link>
                  {problem.note ? (
                    <Link href={problem.note.href} className="btn btn-ghost btn-sm">
                      <span>{problem.note.title}</span>
                      <ArrowRight size={13} />
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Streak heatmap + compact cohort leaderboard */}
      <section className="dashboard-lower">
        <Heatmap
          days={heatmapDays}
          streak={progress.streak}
          longestStreak={progress.longestStreak}
        />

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
            Points this month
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
                  return (
                    <tr key={m.id} data-me={m.isCurrentUser || undefined}>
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
                          <button
                            type="button"
                            className="member-name-trigger"
                            onClick={() => setSelectedMemberId(m.id)}
                            aria-label={`View profile card for ${m.name}`}
                          >
                            {m.name}
                            {m.isCurrentUser ? " (you)" : ""}
                          </button>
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
                          <Flame size={12} color="var(--warning)" />
                          {m.streak}d
                        </span>
                      </td>
                      <td className="num">{m.overallAccuracy === null ? "–" : `${m.overallAccuracy}%`}</td>
                      <td className="num">{m.points.monthly.toLocaleString("en-IN")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {nextNotes.length > 0 ? (
        <section className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Read before today&apos;s quizzes</h2>
          </div>
          <div className="chip-row" style={{ marginTop: 0 }}>
            {nextNotes.map((n) => (
              <Link key={n.href} href={n.href} className="note-chip">
                <BookOpen size={12} />
                <span>{n.title}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <MemberProfileModal
        member={selectedMember}
        rank={selectedMember ? rankOf(selectedMember) : null}
        initialTimeframe="monthly"
        onClose={() => setSelectedMemberId(null)}
      />
    </div>
  );
}

function NothingScheduled({ what }: { what: string }) {
  return (
    <p className="card card-pad" style={{ margin: 0, fontSize: 14, color: "var(--text-muted)" }}>
      No {what} are scheduled for today. Try a <Link href="/quizzes" className="text-link">topic quiz</Link>{" "}
      in the meantime.
    </p>
  );
}
