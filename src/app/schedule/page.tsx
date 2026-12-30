import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, ExternalLink } from "lucide-react";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { requireUser } from "@/lib/auth";
import { dailyQuizId, getTopicLinks } from "@/lib/content";
import { formatDay, utcDay } from "@/lib/day";
import { getProblemsBySlug } from "@/lib/dsa";
import { getScheduleDays, type ScheduleDay } from "@/lib/schedule";
import { getMemberProgress } from "@/lib/stats";
import { SUBJECT_META } from "@/lib/subjects";
import type { MemberProgress } from "@/lib/types";

export const metadata: Metadata = {
  title: "Schedule",
};

export default async function SchedulePage() {
  const user = await requireUser();
  const progress = await getMemberProgress(user.id);
  const days = getScheduleDays();
  const today = utcDay();
  const hasToday = days.some((d) => d.date === today);
  const solvedSet = new Set(progress.solvedDsa);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="page-subtitle">
            Two quizzes and two DSA problems a day. Each day starts at 5:30 AM IST (00:00 GMT).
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
          Nothing is scheduled yet.
        </p>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          {days.map((day) => (
            <DayRow
              key={day.date}
              day={day}
              today={today}
              progress={progress}
              solvedSet={solvedSet}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DayRow({
  day,
  today,
  progress,
  solvedSet,
}: {
  day: ScheduleDay;
  today: string;
  progress: MemberProgress;
  solvedSet: Set<string>;
}) {
  const isToday = day.date === today;
  const isOpen = day.date <= today;

  return (
    <section
      id={isToday ? "today" : undefined}
      className="schedule-day"
      data-today={isToday || undefined}
      aria-label={formatDay(day.date, true)}
    >
      <div>
        <div style={{ fontSize: 15, fontWeight: 700 }} className="tabular">
          {formatDay(day.date)}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
          {formatDay(day.date, true).split(/[ ,]/)[0]}
        </div>
        {isToday ? (
          <span className="badge badge-blue" style={{ marginTop: 6, background: "var(--bg-surface)" }}>
            Today
          </span>
        ) : null}
      </div>

      <div className="schedule-items">
        {day.quizzes.map((quiz) => {
          const id = dailyQuizId(day.date, quiz.subject);
          const topics = getTopicLinks(quiz.subject, quiz.topics);
          return (
            <div key={id}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className={SUBJECT_META[quiz.subject].badgeClass}>
                  {SUBJECT_META[quiz.subject].short}
                </span>
                {isOpen ? (
                  <Link href={`/quiz/${id}`} className="text-link" style={{ fontSize: 14, fontWeight: 600 }}>
                    {quiz.questionIds.length} questions
                  </Link>
                ) : (
                  <span style={{ fontSize: 14, fontWeight: 600 }}>
                    {quiz.questionIds.length} questions
                  </span>
                )}
                <Status
                  isPast={day.date < today}
                  done={progress.quizzes[id] ? `${progress.quizzes[id].score}/${progress.quizzes[id].total}` : null}
                />
              </div>
              <div className="chip-row" style={{ marginTop: 8 }}>
                {topics.map((t) => (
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
        {getProblemsBySlug(day.dsa).map((p) => (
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
                isPast={day.date < today}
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
