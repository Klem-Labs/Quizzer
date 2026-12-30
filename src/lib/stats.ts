import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { addDays, dayToDate, formatDay, startOfMonth, startOfWeek, utcDay } from "./day";
import { prisma } from "./db";
import {
  POINTS_PER_DSA,
  activityLevel,
  computeStreaks,
  quizAttemptPoints,
} from "./scoring";
import { SUBJECT_SLUGS } from "./subjects";
import type { CohortMember, HeatmapDay, MemberProgress, SubjectSlug } from "./types";

const HEATMAP_WEEKS = 26;

const loadHistory = cache(async (userId: string) => {
  const [attempts, activities] = await Promise.all([
    prisma.quizAttempt.findMany({
      where: { userId, submittedAt: { not: null } },
      select: { quizId: true, score: true, total: true, isRanked: true, day: true },
      orderBy: { submittedAt: "asc" },
    }),
    prisma.studyActivity.findMany({
      where: { userId },
      select: { kind: true, refId: true, day: true },
    }),
  ]);
  return { attempts, activities };
});

function activeDays(
  attempts: { day: Date | null }[],
  activities: { kind: string; day: Date }[],
): Set<string> {
  return new Set([
    ...attempts.flatMap((a) => (a.day ? [utcDay(a.day)] : [])),
    ...activities.filter((a) => a.kind === "DSA_SOLVED").map((a) => utcDay(a.day)),
  ]);
}

export async function getMemberProgress(userId: string): Promise<MemberProgress> {
  const today = utcDay();
  const { attempts, activities } = await loadHistory(userId);
  const refs = (kind: string) => [
    ...new Set(activities.filter((a) => a.kind === kind).map((a) => a.refId)),
  ];

  const quizzes: MemberProgress["quizzes"] = {};
  for (const a of attempts) {
    if (quizzes[a.quizId]?.ranked && !a.isRanked) continue;
    quizzes[a.quizId] = { score: a.score ?? 0, total: a.total, ranked: a.isRanked };
  }

  const days = activeDays(attempts, activities);
  const streaks = computeStreaks(days, today);
  return {
    today,
    readNotes: refs("NOTE_READ"),
    reviewedCardIds: refs("CARD_REVIEWED"),
    solvedDsa: refs("DSA_SOLVED"),
    quizzes,
    streak: streaks.current,
    longestStreak: streaks.longest,
    activeToday: days.has(today),
  };
}

/** Whole weeks starting on Sunday, ending with today. */
export async function getHeatmap(userId: string): Promise<HeatmapDay[]> {
  const today = utcDay();
  const { attempts, activities } = await loadHistory(userId);
  const counts = new Map<string, { quizzes: number; dsa: number; cards: number; notes: number }>();
  const at = (day: string) => {
    const entry = counts.get(day) ?? { quizzes: 0, dsa: 0, cards: 0, notes: 0 };
    counts.set(day, entry);
    return entry;
  };
  for (const a of attempts) if (a.day) at(utcDay(a.day)).quizzes++;
  for (const a of activities) {
    const entry = at(utcDay(a.day));
    if (a.kind === "DSA_SOLVED") entry.dsa++;
    else if (a.kind === "CARD_REVIEWED") entry.cards++;
    else entry.notes++;
  }

  const weekStart = addDays(today, -dayToDate(today).getUTCDay());
  const days: HeatmapDay[] = [];
  for (let d = addDays(weekStart, -7 * (HEATMAP_WEEKS - 1)); d <= today; d = addDays(d, 1)) {
    const c = counts.get(d) ?? { quizzes: 0, dsa: 0, cards: 0, notes: 0 };
    days.push({ date: d, label: formatDay(d), ...c, level: activityLevel(c) });
  }
  return days;
}

export function toInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2)).toUpperCase();
}

const getCachedCohort = unstable_cache(
  async (today: string): Promise<CohortMember[]> => {
    const week = startOfWeek(today);
    const month = startOfMonth(today);
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        leetcodeUsername: true,
        quizAttempts: {
          where: { submittedAt: { not: null } },
          select: {
            quizId: true,
            subjectSlug: true,
            score: true,
            total: true,
            isRanked: true,
            startedAt: true,
            day: true,
          },
        },
        activities: {
          where: { kind: "DSA_SOLVED" },
          select: { kind: true, refId: true, day: true },
        },
      },
    });

    return users
      .map((u) => {
        const name = u.name ?? u.email.split("@")[0];
        const points = { weekly: 0, monthly: 0, allTime: 0 };
        const award = (day: string, amount: number) => {
          points.allTime += amount;
          if (day >= month) points.monthly += amount;
          if (day >= week) points.weekly += amount;
        };
        const tally = new Map<string, { score: number; total: number }>();
        for (const a of u.quizAttempts) {
          if (a.isRanked && a.day) {
            award(
              utcDay(a.day),
              quizAttemptPoints({
                quizId: a.quizId,
                score: a.score ?? 0,
                total: a.total,
                startedAt: a.startedAt,
              }),
            );
          }
          for (const key of [a.subjectSlug, "all"]) {
            const t = tally.get(key) ?? { score: 0, total: 0 };
            tally.set(key, { score: t.score + (a.score ?? 0), total: t.total + a.total });
          }
        }
        for (const a of u.activities) award(utcDay(a.day), POINTS_PER_DSA);
        const percent = (key: string) => {
          const t = tally.get(key);
          return t ? Math.round((t.score / t.total) * 100) : null;
        };
        const streaks = computeStreaks(activeDays(u.quizAttempts, u.activities), today);

        return {
          id: u.id,
          name,
          initials: toInitials(name),
          leetcodeUsername: u.leetcodeUsername,
          isCurrentUser: false,
          streak: streaks.current,
          longestStreak: streaks.longest,
          quizzesCompleted: u.quizAttempts.length,
          dsaSolved: u.activities.length,
          accuracy: Object.fromEntries(
            SUBJECT_SLUGS.map((s) => [s, percent(s)]),
          ) as Record<SubjectSlug, number | null>,
          overallAccuracy: percent("all"),
          points,
        };
      })
      .sort((a, b) => b.points.monthly - a.points.monthly || a.name.localeCompare(b.name));
  },
  ["cohort-standings-v2"],
  { tags: ["cohort"], revalidate: 60 },
);

/** Every member, ordered by points this month. Shared cache across all cohort members. */
export async function getCohort(currentUserId: string): Promise<CohortMember[]> {
  const rows = await getCachedCohort(utcDay());
  return rows.map((m) =>
    m.id === currentUserId ? { ...m, isCurrentUser: true } : m,
  );
}
