import React from "react";
import type { Metadata } from "next";
import { ScheduleClient, type ScheduleDayView } from "@/components/ScheduleClient";
import { requireUser } from "@/lib/auth";
import { dailyQuizId, getTopicLinks } from "@/lib/content";
import { addDays, formatDay, startOfWeek, utcDay } from "@/lib/day";
import { getProblemsBySlug } from "@/lib/dsa";
import { getScheduleDays } from "@/lib/schedule";

export const metadata: Metadata = {
  title: "Schedule",
};

let _cachedScheduleViews: ScheduleDayView[] | null = null;

function getScheduleViews(): ScheduleDayView[] {
  if (_cachedScheduleViews) return _cachedScheduleViews;
  _cachedScheduleViews = getScheduleDays().map((day) => ({
    date: day.date,
    label: formatDay(day.date),
    weekday: formatDay(day.date, true).split(/[ ,]/)[0],
    quizzes: day.quizzes.map((quiz) => ({
      id: dailyQuizId(day.date, quiz.subject),
      subject: quiz.subject,
      questionCount: quiz.questionIds.length,
      topics: getTopicLinks(quiz.subject, quiz.topics),
    })),
    dsa: getProblemsBySlug(day.dsa).map((p) => ({
      slug: p.slug,
      title: p.title,
      url: p.url,
      difficulty: p.difficulty,
      concept: p.concept,
    })),
  }));
  return _cachedScheduleViews;
}

export default async function SchedulePage() {
  await requireUser();
  const today = utcDay();
  const weekStart = startOfWeek(today);
  const weekEnd = addDays(weekStart, 6);
  const thisWeekDays = getScheduleViews().filter(
    (day) => day.date >= weekStart && day.date <= weekEnd,
  );
  const weekRangeLabel = `${formatDay(weekStart)} – ${formatDay(weekEnd)}`;
  return (
    <ScheduleClient
      days={thisWeekDays}
      today={today}
      weekRangeLabel={weekRangeLabel}
    />
  );
}
