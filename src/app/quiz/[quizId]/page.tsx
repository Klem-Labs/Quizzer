import React from "react";
import { notFound } from "next/navigation";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { QuizRunner } from "@/components/QuizRunner";
import { requireUser } from "@/lib/auth";
import { getQuizById, resolveNotesForDrawer, toQuizSummary } from "@/lib/content";

interface QuizDetailPageProps {
  params: Promise<{ quizId: string }>;
}

export default async function QuizDetailPage({ params }: QuizDetailPageProps) {
  await requireUser();
  const { quizId } = await params;
  const quiz = getQuizById(quizId);
  if (!quiz) notFound();

  const drawerNotes = resolveNotesForDrawer(quiz.pairedNotes.map((n) => n.repoPath)).map(
    ({ markdown, subject, ...note }) => ({
      ...note,
      contentNode: (
        <MarkdownRenderer
          markdown={markdown}
          subject={subject}
          topic={note.repoPath.split("/")[2]}
        />
      ),
    }),
  );

  // Questions are sent by the startAttempt action, without the answer key.
  return <QuizRunner key={quiz.id} quiz={toQuizSummary(quiz)} drawerNotes={drawerNotes} />;
}
