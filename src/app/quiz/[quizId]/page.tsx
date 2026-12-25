import React from "react";
import { notFound } from "next/navigation";
import { getQuizById, resolveNotesForDrawer } from "@/lib/content";
import { InlineMarkdown, MarkdownRenderer } from "@/components/MarkdownRenderer";
import {
  QuizRunner,
  type PreparedDrawerNote,
  type PreparedQuizQuestion,
} from "@/components/QuizRunner";

interface QuizDetailPageProps {
  params: Promise<{ quizId: string }>;
}

export default async function QuizDetailPage({ params }: QuizDetailPageProps) {
  const { quizId } = await params;
  const quiz = getQuizById(quizId);
  if (!quiz) notFound();

  const sourcePaths = quiz.pairedNotes.map((n) => n.repoPath);
  const rawDrawerNotes = resolveNotesForDrawer(sourcePaths);

  const questions: PreparedQuizQuestion[] = quiz.questions.map((q) => ({
    id: q.id,
    topicName: q.topicName,
    type: q.type,
    difficulty: q.difficulty,
    stemNode: (
      <MarkdownRenderer
        markdown={q.stemMarkdown}
        subject={q.subject}
        topic={q.topic}
        compact
      />
    ),
    options: q.options?.map((opt) => ({
      ...opt,
      node: <InlineMarkdown text={opt.text} subject={q.subject} topic={q.topic} />,
    })),
    correctKeys: q.correctKeys,
    numericAnswer: q.numericAnswer,
    numericTolerance: q.numericTolerance,
    explanationNode: (
      <MarkdownRenderer
        markdown={q.explanationMarkdown}
        subject={q.subject}
        topic={q.topic}
        compact
      />
    ),
    sourceNoteLinks: q.sourceNoteLinks,
    isSample: q.isSample,
  }));

  const drawerNotes: PreparedDrawerNote[] = rawDrawerNotes.map((n) => ({
    repoPath: n.repoPath,
    title: n.title,
    topicName: n.topicName,
    href: n.href,
    readingMinutes: n.readingMinutes,
    contentNode: (
      <MarkdownRenderer
        markdown={n.markdown}
        subject={n.subject}
        topic={n.repoPath.split("/")[2]}
      />
    ),
  }));

  return (
    <QuizRunner
      quizId={quiz.id}
      title={quiz.title}
      subjectName={quiz.subjectName}
      subjectSlug={quiz.subject}
      estimatedMinutes={quiz.estimatedMinutes}
      sourceLabel={quiz.sourceLabel}
      questions={questions}
      drawerNotes={drawerNotes}
    />
  );
}
