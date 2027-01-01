"use server";

import type { ReactNode } from "react";
import { revalidatePath, revalidateTag } from "next/cache";
import { InlineMarkdown, MarkdownRenderer } from "@/components/MarkdownRenderer";
import type { QuizAttempt } from "@/generated/prisma/client";
import { requireUser, requireVerifiedUser } from "@/lib/auth";
import { TOPIC_QUIZ_SIZE, getDailyQuizzes, getNoteDocument, getQuestionsByIds, getQuizById } from "@/lib/content";
import { dayToDate, utcDay } from "@/lib/day";
import { prisma } from "@/lib/db";
import { isAnswerCorrect, type AnswerInput } from "@/lib/grading";
import { isLateDailyAttempt, quizAttemptPoints } from "@/lib/scoring";
import type { NoteLink, QuestionType, Quiz, QuizQuestion } from "@/lib/types";

/** A question as the browser sees it during an attempt. Has no answer key. */
export interface AttemptQuestion {
  id: string;
  topicName: string;
  type: QuestionType;
  difficulty: QuizQuestion["difficulty"];
  stemNode: ReactNode;
  options?: { key: string; node: ReactNode }[];
  numericUnit?: string;
  sourceNoteLinks: NoteLink[];
}

export interface StartedAttempt {
  attemptId: string;
  isRanked: boolean;
  /** True when a ranked daily quiz was started after its scheduled UTC day ended (50% max marks). */
  isLateDaily: boolean;
  /** Milliseconds left, for timed attempts. Relative, so a wrong device clock does not matter. */
  remainingMs: number | null;
  questions: AttemptQuestion[];
}

/** The answer key for one question, sent only after it has been answered. */
export interface QuestionResult {
  correct: boolean;
  answer: AnswerInput;
  correctKeys?: string[];
  numericAnswer?: number;
  explanationNode: ReactNode;
}

export type ActionResult<T> = ({ ok: true } & T) | { ok: false; error: string };

type StoredResponses = Record<string, AnswerInput & { correct: boolean }>;

/** Allows for a slow connection when the countdown submits the quiz. */
const LATE_GRACE_MS = 20_000;
const NOT_FOUND = { ok: false, error: "This attempt is no longer open. Start the quiz again." } as const;

function toAttemptQuestion(q: QuizQuestion): AttemptQuestion {
  return {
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
        plainLinks
      />
    ),
    options: q.options?.map((o) => ({
      key: o.key,
      node: <InlineMarkdown text={o.text} subject={q.subject} topic={q.topic} plainLinks />,
    })),
    numericUnit: q.numericUnit,
    sourceNoteLinks: q.sourceNoteLinks,
  };
}

function toResult(q: QuizQuestion, answer: AnswerInput): QuestionResult {
  const rationales = (answer.keys ?? [])
    .filter((key) => !q.correctKeys?.includes(key) && q.distractorRationales[key])
    .map((key) => `**Why not ${key}:** ${q.distractorRationales[key]}`);
  return {
    correct: isAnswerCorrect(q, answer),
    answer,
    correctKeys: q.correctKeys,
    numericAnswer: q.numericAnswer,
    explanationNode: (
      <MarkdownRenderer
        markdown={[q.explanationMarkdown, ...rationales].join("\n\n")}
        subject={q.subject}
        topic={q.topic}
        compact
        plainLinks
      />
    ),
  };
}

/** Client input is untrusted, so keep only what an answer can contain. */
function cleanAnswer(input: unknown): AnswerInput {
  const { keys, value } = (input ?? {}) as Record<string, unknown>;
  return {
    ...(Array.isArray(keys)
      ? { keys: [...new Set(keys.filter((k): k is string => typeof k === "string" && /^[A-E]$/.test(k)))] }
      : {}),
    ...(typeof value === "string" ? { value: value.slice(0, 40) } : {}),
  };
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Topic quizzes prefer questions the member has seen least, and skip today's daily questions. */
async function pickQuestionIds(userId: string, quiz: Quiz): Promise<string[]> {
  if (quiz.kind === "daily") return quiz.questions.map((q) => q.id);
  const past = await prisma.quizAttempt.findMany({
    where: { userId, subjectSlug: quiz.subject },
    select: { questionIds: true },
  });
  const seen = new Map<string, number>();
  for (const id of past.flatMap((a) => a.questionIds)) seen.set(id, (seen.get(id) ?? 0) + 1);
  const todays = new Set(getDailyQuizzes(utcDay()).flatMap((q) => q.questions.map((x) => x.id)));
  const weight = (id: string) => (todays.has(id) ? 1_000_000 : 0) + (seen.get(id) ?? 0);
  return shuffle(quiz.questions.map((q) => q.id))
    .sort((a, b) => weight(a) - weight(b))
    .slice(0, TOPIC_QUIZ_SIZE);
}

/** True while another timed attempt that contains one of the questions is running. */
async function isLockedByTimedAttempt(userId: string, attemptId: string, questionIds: string[]) {
  const running = await prisma.quizAttempt.findFirst({
    where: {
      userId,
      mode: "TIMED",
      submittedAt: null,
      expiresAt: { gt: new Date() },
      questionIds: { hasSome: questionIds },
      NOT: { id: attemptId },
    },
    select: { id: true },
  });
  return running !== null;
}

const LOCKED = {
  ok: false,
  error: "A timed quiz with this question is still running. Submit it first.",
} as const;

export async function startAttempt(
  quizId: string,
  mode: "practice" | "timed",
): Promise<ActionResult<StartedAttempt>> {
  const user = await requireVerifiedUser();
  const quiz = getQuizById(String(quizId));
  if (!quiz) return { ok: false, error: "This quiz does not exist." };
  const isTimed = mode === "timed";
  const now = new Date();

  const describe = (a: QuizAttempt): ActionResult<StartedAttempt> => ({
    ok: true,
    attemptId: a.id,
    isRanked: a.isRanked,
    isLateDaily: isLateDailyAttempt(a.quizId, a.startedAt),
    remainingMs: a.expiresAt ? Math.max(0, a.expiresAt.getTime() - Date.now()) : null,
    questions: getQuestionsByIds(a.questionIds).map(toAttemptQuestion),
  });

  if (isTimed) {
    // Reloading the page resumes the running attempt instead of resetting the clock.
    const running = await prisma.quizAttempt.findFirst({
      where: { userId: user.id, quizId: quiz.id, mode: "TIMED", submittedAt: null, expiresAt: { gt: now } },
      orderBy: { startedAt: "desc" },
    });
    if (running) return describe(running);
  }

  const canRank =
    isTimed &&
    quiz.kind === "daily" &&
    Boolean(quiz.day && quiz.day <= utcDay(now)) &&
    (await prisma.quizAttempt.count({ where: { userId: user.id, quizId: quiz.id } })) === 0;
  const questionIds = await pickQuestionIds(user.id, quiz);
  const data = {
    userId: user.id,
    quizId: quiz.id,
    subjectSlug: quiz.subject,
    mode: isTimed ? ("TIMED" as const) : ("PRACTICE" as const),
    questionIds,
    total: questionIds.length,
    startedAt: now,
    expiresAt: isTimed ? new Date(now.getTime() + quiz.estimatedMinutes * 60_000) : null,
  };
  if (canRank) {
    try {
      return describe(await prisma.quizAttempt.create({ data: { ...data, isRanked: true } }));
    } catch (error) {
      // Another tab started the ranked attempt first (partial unique index).
      if ((error as { code?: string }).code !== "P2002") throw error;
      return startAttempt(quizId, mode);
    }
  }
  return describe(await prisma.quizAttempt.create({ data }));
}

/** Practice mode: grades one question, locks the answer and returns the explanation. */
export async function checkAnswer(
  attemptId: string,
  questionId: string,
  input: AnswerInput,
): Promise<ActionResult<{ result: QuestionResult }>> {
  const user = await requireVerifiedUser();
  if (!isUuid(attemptId)) return NOT_FOUND;
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: attemptId, userId: user.id, mode: "PRACTICE", submittedAt: null },
  });
  const question = attempt?.questionIds.includes(questionId)
    ? getQuestionsByIds([questionId])[0]
    : undefined;
  if (!attempt || !question) return NOT_FOUND;
  if (await isLockedByTimedAttempt(user.id, attempt.id, [questionId])) return LOCKED;

  const responses = (attempt.responses ?? {}) as unknown as StoredResponses;
  const answer = responses[questionId] ?? cleanAnswer(input);
  const result = toResult(question, answer);
  if (!responses[questionId]) {
    await prisma.quizAttempt.update({
      where: { id: attempt.id },
      data: { responses: { ...responses, [questionId]: { ...answer, correct: result.correct } } as object },
    });
  }
  return { ok: true, result };
}

export async function submitAttempt(
  attemptId: string,
  input: Record<string, AnswerInput>,
): Promise<
  ActionResult<{
    score: number;
    total: number;
    isRanked: boolean;
    isLateDaily: boolean;
    pointsEarned: number;
    results: Record<string, QuestionResult>;
  }>
> {
  const user = await requireVerifiedUser();
  if (!isUuid(attemptId)) return NOT_FOUND;
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: attemptId, userId: user.id, submittedAt: null },
  });
  if (!attempt) return NOT_FOUND;
  if (await isLockedByTimedAttempt(user.id, attempt.id, attempt.questionIds)) return LOCKED;

  const locked = (attempt.responses ?? {}) as unknown as StoredResponses;
  const results: Record<string, QuestionResult> = {};
  const responses: StoredResponses = {};
  for (const question of getQuestionsByIds(attempt.questionIds)) {
    const answer = cleanAnswer(locked[question.id] ?? input?.[question.id]);
    const result = toResult(question, answer);
    results[question.id] = result;
    responses[question.id] = { ...answer, correct: result.correct };
  }
  const score = Object.values(results).filter((r) => r.correct).length;
  const now = new Date();
  const isLate = attempt.expiresAt !== null && now.getTime() > attempt.expiresAt.getTime() + LATE_GRACE_MS;
  const isRanked = attempt.isRanked && !isLate;
  const isLateDaily = isLateDailyAttempt(attempt.quizId, attempt.startedAt);
  const pointsEarned = isRanked
    ? quizAttemptPoints({
        quizId: attempt.quizId,
        score,
        total: attempt.total,
        startedAt: attempt.startedAt,
      })
    : 0;

  // The submittedAt filter makes a double submit harmless.
  const { count } = await prisma.quizAttempt.updateMany({
    where: { id: attempt.id, submittedAt: null },
    data: {
      responses: responses as object,
      score,
      isRanked,
      submittedAt: now,
      day: dayToDate(utcDay(now)),
    },
  });
  if (count === 0) return NOT_FOUND;
  revalidateTag(`progress-${user.id}`, { expire: 0 });
  revalidateTag("cohort", { expire: 0 });
  revalidatePath("/", "layout");
  return { ok: true, score, total: attempt.total, isRanked, isLateDaily, pointsEarned, results };
}

/** Loads a single paired topic note on demand when the quiz Notes drawer is opened. */
export async function loadDrawerNote(
  repoPath: string,
): Promise<ActionResult<{ contentNode: ReactNode }>> {
  await requireUser();
  const match =
    typeof repoPath === "string"
      ? repoPath.match(/^notes\/([^/]+)\/([^/]+)\/([^/]+)\.md$/)
      : null;
  if (!match) return { ok: false, error: "This note could not be found." };
  const doc = getNoteDocument(match[1], match[2], match[3]);
  if (!doc) return { ok: false, error: "This note could not be found." };
  return {
    ok: true,
    contentNode: (
      <MarkdownRenderer
        markdown={doc.markdown}
        subject={doc.subject}
        topic={doc.topic}
        plainLinks
      />
    ),
  };
}
