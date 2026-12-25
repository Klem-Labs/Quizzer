import React from "react";
import { DashboardClient } from "@/components/DashboardClient";
import { getAllQuizzes, getSubjects } from "@/lib/content";
import {
  DAILY_DSA_CHALLENGES,
  SAMPLE_COHORT_MEMBERS,
  buildSampleHeatmap,
} from "@/lib/prototype-data";

export default function HomePage() {
  const subjects = getSubjects();
  const dailyQuizzes = getAllQuizzes().filter((q) => q.kind === "daily");
  const totalNotes = subjects.reduce((sum, s) => sum + s.totalNotes, 0);
  const totalQuestions = subjects.reduce((sum, s) => sum + s.totalQuestions, 0);
  const heatmapDays = buildSampleHeatmap();

  return (
    <DashboardClient
      dailyQuizzes={dailyQuizzes}
      dsaChallenges={DAILY_DSA_CHALLENGES}
      heatmapDays={heatmapDays}
      cohort={SAMPLE_COHORT_MEMBERS}
      totalNotes={totalNotes}
      totalQuestions={totalQuestions}
    />
  );
}
