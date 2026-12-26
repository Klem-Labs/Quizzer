import type { QuizQuestion } from "./types";

export interface AnswerInput {
  keys?: string[];
  value?: string;
}

/** Deterministic grading. Multi-select answers need exactly the correct set. */
export function isAnswerCorrect(
  question: Pick<
    QuizQuestion,
    "type" | "correctKeys" | "numericAnswer" | "numericTolerance"
  >,
  answer: AnswerInput | undefined,
): boolean {
  if (question.type === "NUMERICAL") {
    const text = answer?.value?.trim();
    if (!text || question.numericAnswer === undefined) return false;
    const value = Number(text);
    // The epsilon keeps 0.1 + 0.2 style rounding from failing an exact match.
    const tolerance = (question.numericTolerance ?? 0) + 1e-9;
    return (
      Number.isFinite(value) &&
      Math.abs(value - question.numericAnswer) <= tolerance
    );
  }
  const correct = new Set(question.correctKeys ?? []);
  const picked = new Set(answer?.keys ?? []);
  return (
    correct.size > 0 &&
    correct.size === picked.size &&
    [...correct].every((key) => picked.has(key))
  );
}
