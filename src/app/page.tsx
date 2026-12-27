import React from "react";
import { DashboardClient } from "@/components/DashboardClient";
import { requireUser } from "@/lib/auth";
import { getDailyQuizzes, getSubjects, toQuizSummary } from "@/lib/content";
import { utcDay } from "@/lib/day";
import { getProblemsBySlug } from "@/lib/dsa";
import { getScheduleDay } from "@/lib/schedule";
import { getCohort, getHeatmap, getMemberProgress } from "@/lib/stats";

export default async function HomePage() {
  const user = await requireUser();
  const today = utcDay();
  const quizzes = getDailyQuizzes(today);
  const [heatmapDays, cohort, progress] = await Promise.all([
    getHeatmap(user.id),
    getCohort(user.id),
    getMemberProgress(user.id),
  ]);

  return (
    <DashboardClient
      dailyQuizzes={quizzes.map(toQuizSummary)}
      dsaProblems={getProblemsBySlug(getScheduleDay(today)?.dsa ?? [])}
      heatmapDays={heatmapDays}
      cohort={cohort.slice(0, 5)}
      totalNotes={getSubjects().reduce((sum, s) => sum + s.totalNotes, 0)}
      nextNotes={quizzes
        .flatMap((q) => q.pairedNotes)
        .filter((n) => !progress.readNotes.includes(n.repoPath))
        .slice(0, 8)
        .map(({ title, href }) => ({ title, href }))}
    />
  );
}
