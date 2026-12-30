import React from "react";
import type { Metadata } from "next";
import { QuizzesIndexClient } from "@/components/QuizzesIndexClient";
import { requireUser } from "@/lib/auth";
import {
  getDailyQuizzes,
  getPastDailyQuizzes,
  getTopicQuizSummaries,
  toQuizSummary,
} from "@/lib/content";
import { utcDay } from "@/lib/day";

export const metadata: Metadata = {
  title: "Quizzes",
};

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
