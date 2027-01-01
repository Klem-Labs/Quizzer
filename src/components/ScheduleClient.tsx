"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, ExternalLink } from "lucide-react";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { useProgress } from "@/lib/progress";
import { SUBJECT_META } from "@/lib/subjects";
import type { DsaProblem, SubjectSlug } from "@/lib/types";

export interface ScheduleQuizItem {
  id: string;
  subject: SubjectSlug;
  questionCount: number;
  topics: { slug: string; name: string; noteHref: string }[];
}

export interface ScheduleDsaItem {
  slug: string;
  title: string;
  url: string;
  difficulty: DsaProblem["difficulty"];
  concept: string;
}

export interface ScheduleDayView {
  date: string;
  label: string;
  weekday: string;
  quizzes: ScheduleQuizItem[];
  dsa: ScheduleDsaItem[];
}

export function ScheduleClient({
  days,
  today,
  weekRangeLabel,
}: {
  days: ScheduleDayView[];
  today: string;
  weekRangeLabel: string;
}) {
  const { progress } = useProgress();
  const solvedSet = new Set(progress.solvedDsa);
  const hasToday = days.some((d) => d.date === today);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">This Week&apos;s Schedule</h1>
          <p className="page-subtitle">
            {weekRangeLabel} · Two quizzes and two DSA problems a day. Each day starts at 5:30 AM IST (00:00 GMT).
          </p>
        </div>
        {hasToday ? (
          <a href="#today" className="btn btn-secondary btn-sm">
            Go to today
          </a>
        ) : null}
      </div>

      {days.length === 0 ? (
        <p className="card card-pad" style={{ margin: 0, color: "var(--text-muted)" }}>
          Nothing is scheduled for this week.
        </p>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          {days.map((day) => {
            const isToday = day.date === today;
            const isOpen = day.date <= today;
            const isPast = day.date < today;

            return (
              <section
                key={day.date}
                id={isToday ? "today" : undefined}
                className="schedule-day"
                data-today={isToday || undefined}
                aria-label={`${day.weekday}, ${day.label}`}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }} className="tabular">
                    {day.label}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                    {day.weekday}
                  </div>
                  {isToday ? (
                    <span
                      className="badge badge-blue"
                      style={{ marginTop: 6, background: "var(--bg-surface)" }}
                    >
                      Today
                    </span>
                  ) : null}
                </div>

                <div className="schedule-items">
                  {day.quizzes.map((quiz) => {
                    const attempt = progress.quizzes[quiz.id];
                    return (
                      <div key={quiz.id}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span className={SUBJECT_META[quiz.subject].badgeClass}>
                            {SUBJECT_META[quiz.subject].short}
                          </span>
                          {isOpen ? (
                            <Link
                              href={`/quiz/${quiz.id}`}
                              className="text-link"
                              style={{ fontSize: 14, fontWeight: 600 }}
                            >
                              {quiz.questionCount} questions
                            </Link>
                          ) : (
                            <span style={{ fontSize: 14, fontWeight: 600 }}>
                              {quiz.questionCount} questions
                            </span>
                          )}
                          <Status
                            isPast={isPast}
                            done={attempt ? `${attempt.score}/${attempt.total}` : null}
                          />
                        </div>
                        <div className="chip-row" style={{ marginTop: 8 }}>
                          {quiz.topics.map((t) => (
                            <Link key={t.slug} href={t.noteHref} className="note-chip">
                              <BookOpen size={12} />
                              <span>{t.name}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="schedule-items">
                  {day.dsa.map((p) => (
                    <div key={p.slug}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <DifficultyBadge difficulty={p.difficulty} />
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link"
                          style={{ fontSize: 14, fontWeight: 600 }}
                        >
                          {p.title} <ExternalLink size={12} aria-label="(opens LeetCode)" />
                        </a>
                        <Status
                          isPast={isPast}
                          done={solvedSet.has(p.slug) ? "Solved" : null}
                        />
                      </div>
                      <div style={{ marginTop: 4, fontSize: 13, color: "var(--text-muted)" }}>
                        {p.concept}
                        {isOpen ? (
                          <>
                            {" · "}
                            <Link href={`/dsa?problem=${p.slug}`} className="text-link">
                              Hints
                            </Link>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Status({ isPast, done }: { isPast: boolean; done: string | null }) {
  if (done) {
    return (
      <span className="badge badge-green tabular">
        <CheckCircle2 size={12} /> {done}
      </span>
    );
  }
  return isPast ? <span className="badge">Missed</span> : null;
}
