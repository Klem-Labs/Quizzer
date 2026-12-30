import React from "react";
import { QuizzesIndexClient } from "@/components/QuizzesIndexClient";
import { requireUser } from "@/lib/auth";
import {
  getDailyQuizzes,
  getPastDailyQuizzes,
  getTopicQuizSummaries,
  toQuizSummary,
} from "@/lib/content";
import { utcDay } from "@/lib/day";

export default async function QuizzesPage() {
  await requireUser();
  const today = utcDay();
  return (
    <QuizzesIndexClient
      dailyQuizzes={getDailyQuizzes(today).map(toQuizSummary)}
      pastDailyQuizzes={getPastDailyQuizzes(today).map(toQuizSummary)}
      topicQuizzes={getTopicQuizSummaries()}
    />
  );
}
