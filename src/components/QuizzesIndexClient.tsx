"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, Play } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { SUBJECT_META, SUBJECT_SLUGS } from "@/lib/subjects";
import type { QuizSummary, SubjectSlug } from "@/lib/types";

interface QuizzesIndexClientProps {
  dailyQuizzes: QuizSummary[];
  pastDailyQuizzes: QuizSummary[];
  topicQuizzes: QuizSummary[];
}

export function QuizzesIndexClient({
  dailyQuizzes,
  pastDailyQuizzes,
  topicQuizzes,
}: QuizzesIndexClientProps) {
  const [filter, setFilter] = useState<"all" | SubjectSlug>("all");
  const [pastFilter, setPastFilter] = useState<"all" | "missed">("all");
  const { progress } = useProgress();

  const missedPastCount = pastDailyQuizzes.filter((q) => !progress.quizzes[q.id]).length;
  const visiblePastDailyQuizzes = pastDailyQuizzes.filter(
    (q) => pastFilter === "all" || !progress.quizzes[q.id],
  );
  const visibleTopicQuizzes = topicQuizzes.filter(
    (q) => filter === "all" || q.subject === filter,
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quizzes</h1>
          <p className="page-subtitle">
            Every quiz links to its notes, before you start and while you answer.
          </p>
        </div>
      </div>

      {/* Daily Subject Quizzes */}
      <section style={{ marginBottom: 30 }}>
        <div className="section-header">
          <h2 className="section-title">Today&apos;s quizzes</h2>
          <span className="section-meta">New set at 5:30 AM IST</span>
        </div>

        <div className="daily-grid">
          {dailyQuizzes.map((quiz) => {
            const attempt = progress.quizzes[quiz.id];
            return (
              <article key={quiz.id} className="task-card">
                <div>
                  <div className="task-card-top">
                    <span className={SUBJECT_META[quiz.subject].badgeClass}>
                      {SUBJECT_META[quiz.subject].short}
                    </span>
                    {attempt ? (
                      <span className="badge badge-green tabular">
                        <CheckCircle2 size={12} /> {attempt.score}/{attempt.total}
                      </span>
                    ) : (
                      <span className="badge badge-amber tabular">
                        <Clock size={12} /> {quiz.questionCount} Qs ·{" "}
                        {quiz.estimatedMinutes} min
                      </span>
                    )}
                  </div>
                  <h3 className="task-card-title">{quiz.title}</h3>
                  <p className="task-card-desc">{quiz.description}</p>
                  <div className="chip-row">
                    {quiz.topics.map((t) => (
                      <Link key={t.slug} href={t.noteHref} className="note-chip">
                        <BookOpen size={12} />
                        <span>{t.name}</span>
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

      {/* Past Daily Quizzes */}
      {pastDailyQuizzes.length > 0 ? (
        <section style={{ marginBottom: 30 }}>
          <div className="section-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="section-title">Past daily quizzes</h2>
              <span className="section-meta">
                Missed quizzes stay open — first timed attempt earns 50% marks max
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className={
                  pastFilter === "all"
                    ? "btn btn-primary btn-sm"
                    : "btn btn-secondary btn-sm"
                }
                onClick={() => setPastFilter("all")}
              >
                All ({pastDailyQuizzes.length})
              </button>
              <button
                type="button"
                className={
                  pastFilter === "missed"
                    ? "btn btn-primary btn-sm"
                    : "btn btn-secondary btn-sm"
                }
                onClick={() => setPastFilter("missed")}
              >
                Missed ({missedPastCount})
              </button>
            </div>
          </div>

          {visiblePastDailyQuizzes.length === 0 ? (
            <p className="card card-pad" style={{ margin: 0, color: "var(--text-muted)" }}>
              You haven&apos;t missed any past daily quizzes.
            </p>
          ) : (
            <div className="daily-grid">
              {visiblePastDailyQuizzes.map((quiz) => {
                const attempt = progress.quizzes[quiz.id];
                return (
                  <article key={quiz.id} className="task-card">
                    <div>
                      <div className="task-card-top">
                        <span className={SUBJECT_META[quiz.subject].badgeClass}>
                          {SUBJECT_META[quiz.subject].short}
                        </span>
                        {attempt ? (
                          <span className="badge badge-green tabular">
                            <CheckCircle2 size={12} /> {attempt.score}/{attempt.total}
                          </span>
                        ) : (
                          <span className="badge badge-amber tabular">
                            <Clock size={12} /> Missed · 50% max
                          </span>
                        )}
                      </div>
                      <h3 className="task-card-title">{quiz.title}</h3>
                      <p className="task-card-desc">
                        {quiz.description}
                        {!attempt ? ` · ${quiz.estimatedMinutes} min` : ""}
                      </p>
                      <div className="chip-row">
                        {quiz.topics.map((t) => (
                          <Link key={t.slug} href={t.noteHref} className="note-chip">
                            <BookOpen size={12} />
                            <span>{t.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div className="task-actions">
                      <Link href={`/quiz/${quiz.id}`} className="btn btn-primary">
                        <Play size={14} />
                        <span>{attempt ? "Practise again" : "Attempt late"}</span>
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
          )}
        </section>
      ) : null}

      {/* Topic-wise Quizzes */}
      <section>
        <div className="section-header" style={{ marginBottom: 14 }}>
          <h2 className="section-title">Topic-wise Practice</h2>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(
              [
                ["all", `All (${topicQuizzes.length})`],
                ...SUBJECT_SLUGS.filter((s) => topicQuizzes.some((q) => q.subject === s)).map((s) => [
                  s,
                  `${SUBJECT_META[s].short} (${topicQuizzes.filter((q) => q.subject === s).length})`,
                ]),
              ] as ["all" | SubjectSlug, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={
                  filter === val
                    ? "btn btn-primary btn-sm"
                    : "btn btn-secondary btn-sm"
                }
                onClick={() => setFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="quiz-topic-grid">
          {visibleTopicQuizzes.map((quiz) => {
            const attempt = progress.quizzes[quiz.id];
            return (
              <article
                key={quiz.id}
                className="card card-pad"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span className={SUBJECT_META[quiz.subject].badgeClass}>
                      {SUBJECT_META[quiz.subject].short}
                    </span>
                    {attempt ? (
                      <span className="badge badge-green tabular">
                        <CheckCircle2 size={12} /> {attempt.score}/{attempt.total}
                      </span>
                    ) : (
                      <span className="tabular" style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                        {quiz.questionCount} Qs · {quiz.estimatedMinutes} min
                      </span>
                    )}
                  </div>
                  <h3
                    style={{
                      margin: "10px 0 4px",
                      fontSize: 16,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                    }}
                  >
                    {quiz.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: "var(--text-muted)",
                      lineHeight: 1.5,
                    }}
                  >
                    {quiz.description}
                  </p>
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <Link href={`/quiz/${quiz.id}`} className="btn btn-primary btn-sm">
                    <Play size={13} />
                    <span>{attempt ? "Retake" : "Start"}</span>
                  </Link>
                  <Link
                    href={quiz.topics[0]?.noteHref ?? "/notes"}
                    className="btn btn-secondary btn-sm"
                  >
                    <BookOpen size={13} />
                    <span>Notes</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
