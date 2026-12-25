"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, Play } from "lucide-react";
import type { QuizDefinition, SubjectSlug } from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";

interface QuizzesIndexClientProps {
  dailyQuizzes: QuizDefinition[];
  topicQuizzes: QuizDefinition[];
}

export function QuizzesIndexClient({
  dailyQuizzes,
  topicQuizzes,
}: QuizzesIndexClientProps) {
  const [filter, setFilter] = useState<"all" | SubjectSlug>("all");
  const { progress } = useLocalProgress();

  const visibleTopicQuizzes = topicQuizzes.filter(
    (q) => filter === "all" || q.subject === filter,
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quizzes</h1>
          <p className="page-subtitle">
            Every quiz pairs directly with its source notes — open topic notes
            before starting or anytime inside the quiz drawer.
          </p>
        </div>
      </div>

      {/* Daily Subject Quizzes */}
      <section style={{ marginBottom: 30 }}>
        <div className="section-header">
          <h2 className="section-title">Today&apos;s Daily Subject Quizzes</h2>
          <span className="section-meta">2 active daily sets</span>
        </div>

        <div className="daily-grid">
          {dailyQuizzes.map((quiz) => {
            const attempt = progress.completedQuizzes[quiz.id];
            return (
              <article key={quiz.id} className="task-card">
                <div>
                  <div className="task-card-top">
                    <span
                      className={
                        quiz.subject === "os"
                          ? "badge badge-blue"
                          : "badge badge-green"
                      }
                    >
                      {quiz.subjectName}
                    </span>
                    {attempt ? (
                      <span className="badge badge-green tabular">
                        <CheckCircle2 size={12} /> {attempt.score}/{attempt.total}
                      </span>
                    ) : (
                      <span className="badge badge-amber tabular">
                        <Clock size={12} /> {quiz.questions.length} Qs ·{" "}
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
                    <span>{attempt ? "Retake quiz" : "Start quiz"}</span>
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

      {/* Topic-wise Quizzes */}
      <section>
        <div className="section-header" style={{ marginBottom: 14 }}>
          <h2 className="section-title">Topic-wise Practice</h2>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(
              [
                ["all", `All (${topicQuizzes.length})`],
                [
                  "os",
                  `Operating Systems (${topicQuizzes.filter((q) => q.subject === "os").length})`,
                ],
                [
                  "dbms",
                  `DBMS (${topicQuizzes.filter((q) => q.subject === "dbms").length})`,
                ],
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

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
            gap: 14,
          }}
        >
          {visibleTopicQuizzes.map((quiz) => {
            const attempt = progress.completedQuizzes[quiz.id];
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
                    <span
                      className={
                        quiz.subject === "os"
                          ? "badge badge-blue"
                          : "badge badge-green"
                      }
                    >
                      {quiz.subject === "os" ? "OS" : "DBMS"}
                    </span>
                    {attempt ? (
                      <span className="badge badge-green tabular">
                        <CheckCircle2 size={12} /> {attempt.score}/{attempt.total}
                      </span>
                    ) : (
                      <span className="tabular" style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                        {quiz.questions.length} Qs · {quiz.estimatedMinutes} min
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
