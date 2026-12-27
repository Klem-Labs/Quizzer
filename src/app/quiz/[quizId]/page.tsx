import React from "react";
import { notFound } from "next/navigation";
import { QuizRunner } from "@/components/QuizRunner";
import { requireUser } from "@/lib/auth";
import { getPairedNoteSummaries, getQuizById, toQuizSummary } from "@/lib/content";

interface QuizDetailPageProps {
  params: Promise<{ quizId: string }>;
}

export default async function QuizDetailPage({ params }: QuizDetailPageProps) {
  await requireUser();
  const { quizId } = await params;
  const quiz = getQuizById(quizId);
  if (!quiz) notFound();

  const drawerNotes = getPairedNoteSummaries(quiz.pairedNotes.map((n) => n.repoPath));

  // Questions are sent by the startAttempt action, without the answer key.
  // Paired note content is loaded lazily when the user opens the Notes drawer.
  return <QuizRunner key={quiz.id} quiz={toQuizSummary(quiz)} drawerNotes={drawerNotes} />;
}
