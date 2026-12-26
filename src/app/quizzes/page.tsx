import React from "react";
import { QuizzesIndexClient } from "@/components/QuizzesIndexClient";
import { requireUser } from "@/lib/auth";
import { getDailyQuizzes, getTopicQuizSummaries, toQuizSummary } from "@/lib/content";
import { utcDay } from "@/lib/day";

export default async function QuizzesPage() {
  await requireUser();
  return (
    <QuizzesIndexClient
      dailyQuizzes={getDailyQuizzes(utcDay()).map(toQuizSummary)}
      topicQuizzes={getTopicQuizSummaries()}
    />
  );
}
