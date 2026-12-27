import { addDays } from "./day";

/** Points for each correct answer in a ranked daily quiz (75 for a full 15-question quiz). */
export const POINTS_PER_CORRECT = 5;
/** Points for each scheduled DSA problem verified on LeetCode. */
export const POINTS_PER_DSA = 40;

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
