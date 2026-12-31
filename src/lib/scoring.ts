import { addDays, utcDay } from "./day";

/** Points for each correct answer in a ranked daily quiz (75 for a full 15-question quiz). */
export const POINTS_PER_CORRECT = 5;
/** Fraction of points awarded when a missed daily quiz is taken after its scheduled day ends. */
export const LATE_DAILY_POINT_FACTOR = 0.5;
/** Points for each scheduled DSA problem verified on LeetCode. */
export const POINTS_PER_DSA = 40;
/** Standard single quiz max marks (15 questions × 5 points). */
export const QUIZ_POINTS_REFERENCE = 15 * POINTS_PER_CORRECT;
/** Maximum points awarded for a completed mock interview (equivalent to 2 quizzes). */
export const POINTS_PER_INTERVIEW_MAX = QUIZ_POINTS_REFERENCE * 2;

/** Points awarded for a completed mock interview based on its 0–10 overall score. */
export function interviewPoints(overallScore: number | null | undefined): number {
  if (overallScore === null || overallScore === undefined || !Number.isFinite(overallScore)) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(10, overallScore));
  return Math.round((clamped / 10) * POINTS_PER_INTERVIEW_MAX);
}

/** Extracts the scheduled YYYY-MM-DD from a daily quiz id, or null for topic quizzes. */
export function dailyQuizDay(quizId: string): string | null {
  const match = quizId.match(/^daily-(\d{4}-\d{2}-\d{2})-[a-z]+$/);
  return match ? match[1] : null;
}

/** True when a replaced daily quiz attempt is preserved only for 50% compensation credit. */
export function isCompensatedDailyAttempt(quizId: string): boolean {
  return /^daily-\d{4}-\d{2}-\d{2}-[a-z]+-compensated$/.test(quizId);
}

/** True when a daily quiz attempt was started on a later UTC day than its scheduled day. */
export function isLateDailyAttempt(quizId: string, startedAt: Date): boolean {
  const scheduledDay = dailyQuizDay(quizId);
  if (!scheduledDay) return false;
  return utcDay(startedAt) > scheduledDay;
}

/** Points awarded for a ranked daily quiz attempt. Late or compensated attempts earn 50% at most. */
export function quizAttemptPoints(params: {
  quizId: string;
  score: number;
  total: number;
  startedAt: Date;
}): number {
  const raw = Math.max(0, Math.min(params.score, params.total)) * POINTS_PER_CORRECT;
  if (
    isCompensatedDailyAttempt(params.quizId) ||
    isLateDailyAttempt(params.quizId, params.startedAt)
  ) {
    return Math.floor(raw * LATE_DAILY_POINT_FACTOR);
  }
  return raw;
}

/**
 * Streaks count consecutive days with a submitted quiz or a solved DSA problem.
 * The current streak survives until the day ends, so today may still be empty.
 */
export function computeStreaks(
  activeDays: Iterable<string>,
  today: string,
): { current: number; longest: number } {
  const days = new Set(activeDays);

  let current = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  for (const day of days) {
    if (days.has(addDays(day, -1))) continue;
    let length = 1;
    while (days.has(addDays(day, length))) length++;
    longest = Math.max(longest, length);
  }
  return { current, longest };
}

export function activityLevel(counts: {
  quizzes: number;
  dsa: number;
  interviews?: number;
  cards: number;
  notes: number;
}): 0 | 1 | 2 | 3 | 4 {
  const { quizzes, dsa, interviews = 0, cards, notes } = counts;
  const score =
    quizzes * 2 + dsa * 2 + interviews * 4 + notes + (cards >= 6 ? 2 : cards > 0 ? 1 : 0);
  if (score === 0) return 0;
  if (score <= 3) return 1;
  if (score <= 6) return 2;
  if (score <= 9) return 3;
  return 4;
}
