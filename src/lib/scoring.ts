import { addDays, utcDay } from "./day";

/** Points for each correct answer in a ranked daily quiz (75 for a full 15-question quiz). */
export const POINTS_PER_CORRECT = 5;
/** Fraction of points awarded when a missed daily quiz is taken after its scheduled day ends. */
export const LATE_DAILY_POINT_FACTOR = 0.5;
/** Points for each scheduled DSA problem verified on LeetCode. */
export const POINTS_PER_DSA = 40;

/** Extracts the scheduled YYYY-MM-DD from a daily quiz id, or null for topic quizzes. */
export function dailyQuizDay(quizId: string): string | null {
  const match = quizId.match(/^daily-(\d{4}-\d{2}-\d{2})-[a-z]+$/);
  return match ? match[1] : null;
}

/** True when a daily quiz attempt was started on a later UTC day than its scheduled day. */
export function isLateDailyAttempt(quizId: string, startedAt: Date): boolean {
  const scheduledDay = dailyQuizDay(quizId);
  if (!scheduledDay) return false;
  return utcDay(startedAt) > scheduledDay;
}

/** Points awarded for a ranked daily quiz attempt. Late attempts earn 50% at most. */
export function quizAttemptPoints(params: {
  quizId: string;
  score: number;
  total: number;
  startedAt: Date;
}): number {
  const raw = Math.max(0, Math.min(params.score, params.total)) * POINTS_PER_CORRECT;
  if (isLateDailyAttempt(params.quizId, params.startedAt)) {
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
  cards: number;
  notes: number;
}): 0 | 1 | 2 | 3 | 4 {
  const { quizzes, dsa, cards, notes } = counts;
  const score =
    quizzes * 2 + dsa * 2 + notes + (cards >= 6 ? 2 : cards > 0 ? 1 : 0);
  if (score === 0) return 0;
  if (score <= 3) return 1;
  if (score <= 6) return 2;
  if (score <= 9) return 3;
  return 4;
}
