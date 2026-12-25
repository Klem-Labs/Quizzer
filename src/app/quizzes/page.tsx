import React from "react";
import { QuizzesIndexClient } from "@/components/QuizzesIndexClient";
import { getAllQuizzes } from "@/lib/content";

export default function QuizzesPage() {
  const all = getAllQuizzes();
  return (
    <QuizzesIndexClient
      dailyQuizzes={all.filter((q) => q.kind === "daily")}
      topicQuizzes={all.filter((q) => q.kind === "topic")}
    />
  );
}
