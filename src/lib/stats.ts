import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { addDays, dayToDate, formatDay, startOfMonth, startOfWeek, utcDay } from "./day";
import { prisma } from "./db";
import {
  POINTS_PER_DSA,
  activityLevel,
  computeStreaks,
  interviewPoints,
  quizAttemptPoints,
} from "./scoring";
import { SUBJECT_SLUGS } from "./subjects";
import type {
  CohortInterviewSummary,
  CohortMember,
  CohortPointsBreakdown,
  HeatmapDay,
  MemberProgress,
  SubjectSlug,
} from "./types";

const HEATMAP_WEEKS = 26;

interface CachedHistory {
  attempts: {
    quizId: string;
    score: number | null;
    total: number;
    isRanked: boolean;
    day: string | null;
  }[];
  activities: {
    kind: string;
    refId: string;
    day: string;
  }[];
  interviews: {
    status: string;
    completedDay: string | null;
  }[];
}

const fetchHistory = async (userId: string): Promise<CachedHistory> => {
  const [attempts, activities, interviews] = await Promise.all([
    prisma.quizAttempt.findMany({
      where: { userId, submittedAt: { not: null } },
      select: { quizId: true, score: true, total: true, isRanked: true, day: true },
      orderBy: { submittedAt: "asc" },
    }),
    prisma.studyActivity.findMany({
      where: { userId },
      select: { kind: true, refId: true, day: true },
    }),
    prisma.interviewSession.findMany({
      where: { userId, status: "COMPLETED", completedAt: { not: null } },
      select: { status: true, completedAt: true },
    }),
  ]);
  return {
    attempts: attempts.map((a) => ({
      quizId: a.quizId,
      score: a.score,
      total: a.total,
      isRanked: a.isRanked,
      day: a.day ? utcDay(a.day) : null,
    })),
    activities: activities.map((a) => ({
      kind: a.kind,
      refId: a.refId,
      day: utcDay(a.day),
    })),
    interviews: interviews.map((s) => ({
      status: s.status,
      completedDay: s.completedAt ? utcDay(s.completedAt) : null,
    })),
  };
};

// Cross-request cache keyed & tagged per user; invalidated by progress-${userId}.
// Strings are stored instead of Date objects so JSON deserialization is lossless.
const loadHistory = cache(async (userId: string): Promise<CachedHistory> => {
  const getCached = unstable_cache(
    () => fetchHistory(userId),
    ["member-history-v1", userId],
    { tags: ["progress", `progress-${userId}`], revalidate: 60 },
  );
  return getCached();
});

function toDayString(value: Date | string): string {
  return typeof value === "string" ? value : utcDay(value);
}

function activeDays(
  attempts: { day: Date | string | null }[],
  activities: { kind: string; day: Date | string }[],
  interviews: { status: string; completedAt?: Date | null; completedDay?: string | null }[] = [],
): Set<string> {
  return new Set([
    ...attempts.flatMap((a) => (a.day ? [toDayString(a.day)] : [])),
    ...activities.filter((a) => a.kind === "DSA_SOLVED").map((a) => toDayString(a.day)),
    ...interviews.flatMap((s) => {
      if (s.status !== "COMPLETED") return [];
      if (s.completedDay) return [s.completedDay];
      return s.completedAt ? [utcDay(s.completedAt)] : [];
    }),
  ]);
}

export async function getMemberProgress(userId: string): Promise<MemberProgress> {
  const today = utcDay();
  const { attempts, activities, interviews } = await loadHistory(userId);
  const refs = (kind: string) => [
    ...new Set(activities.filter((a) => a.kind === kind).map((a) => a.refId)),
  ];

  const quizzes: MemberProgress["quizzes"] = {};
  for (const a of attempts) {
    if (quizzes[a.quizId]?.ranked && !a.isRanked) continue;
    quizzes[a.quizId] = { score: a.score ?? 0, total: a.total, ranked: a.isRanked };
  }

  const days = activeDays(attempts, activities, interviews);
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
  const { attempts, activities, interviews } = await loadHistory(userId);
  const counts = new Map<
    string,
    { quizzes: number; dsa: number; interviews: number; cards: number; notes: number }
  >();
  const at = (day: string) => {
    const entry = counts.get(day) ?? { quizzes: 0, dsa: 0, interviews: 0, cards: 0, notes: 0 };
    counts.set(day, entry);
    return entry;
  };
  for (const a of attempts) if (a.day) at(a.day).quizzes++;
  for (const a of activities) {
    const entry = at(a.day);
    if (a.kind === "DSA_SOLVED") entry.dsa++;
    else if (a.kind === "CARD_REVIEWED") entry.cards++;
    else entry.notes++;
  }
  for (const s of interviews) {
    if (s.completedDay) at(s.completedDay).interviews++;
  }

  const weekStart = addDays(today, -dayToDate(today).getUTCDay());
  const days: HeatmapDay[] = [];
  for (let d = addDays(weekStart, -7 * (HEATMAP_WEEKS - 1)); d <= today; d = addDays(d, 1)) {
    const c = counts.get(d) ?? { quizzes: 0, dsa: 0, interviews: 0, cards: 0, notes: 0 };
    days.push({ date: d, label: formatDay(d), ...c, level: activityLevel(c) });
  }
  return days;
}

export function toInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2)).toUpperCase();
}

function groupByUserId<T extends { userId: string }>(rows: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const list = map.get(row.userId);
    if (list) list.push(row);
    else map.set(row.userId, [row]);
  }
  return map;
}

const getCachedCohort = unstable_cache(
  async (today: string): Promise<CohortMember[]> => {
    const week = startOfWeek(today);
    const month = startOfMonth(today);
    // Four flat parallel queries execute in ~1 HTTP RTT instead of Prisma's nested sequential waterfall.
    const [users, allAttempts, allActivities, allInterviews] = await Promise.all([
      prisma.user.findMany({
        select: { id: true, name: true, email: true, leetcodeUsername: true },
      }),
      prisma.quizAttempt.findMany({
        where: { submittedAt: { not: null } },
        select: {
          userId: true,
          quizId: true,
          subjectSlug: true,
          score: true,
          total: true,
          isRanked: true,
          startedAt: true,
          day: true,
        },
      }),
      prisma.studyActivity.findMany({
        select: { userId: true, kind: true, refId: true, day: true },
        orderBy: { day: "asc" },
      }),
      prisma.interviewSession.findMany({
        select: {
          userId: true,
          id: true,
          roleTitle: true,
          interviewType: true,
          status: true,
          overallScore: true,
          completedAt: true,
        },
      }),
    ]);

    const attemptsByUser = groupByUserId(allAttempts);
    const activitiesByUser = groupByUserId(allActivities);
    const interviewsByUser = groupByUserId(allInterviews);

    return users
      .map((u) => {
        const quizAttempts = attemptsByUser.get(u.id) ?? [];
        const activities = activitiesByUser.get(u.id) ?? [];
        const interviewSessions = interviewsByUser.get(u.id) ?? [];
        const name = u.name ?? u.email.split("@")[0];
        const points = { weekly: 0, monthly: 0, allTime: 0 };
        const emptyBreakdown = (): CohortPointsBreakdown => ({
          quizzes: 0,
          dsa: 0,
          interviews: 0,
        });
        const pointsBreakdown = {
          weekly: emptyBreakdown(),
          monthly: emptyBreakdown(),
          allTime: emptyBreakdown(),
        };
        const award = (
          day: string,
          amount: number,
          source: keyof CohortPointsBreakdown,
        ) => {
          points.allTime += amount;
          pointsBreakdown.allTime[source] += amount;
          if (day >= month) {
            points.monthly += amount;
            pointsBreakdown.monthly[source] += amount;
          }
          if (day >= week) {
            points.weekly += amount;
            pointsBreakdown.weekly[source] += amount;
          }
        };

        const tally = new Map<string, { score: number; total: number }>();
        for (const a of quizAttempts) {
          if (a.isRanked && a.day) {
            award(
              utcDay(a.day),
              quizAttemptPoints({
                quizId: a.quizId,
                score: a.score ?? 0,
                total: a.total,
                startedAt: a.startedAt,
              }),
              "quizzes",
            );
          }
          for (const key of [a.subjectSlug, "all"]) {
            const t = tally.get(key) ?? { score: 0, total: 0 };
            tally.set(key, { score: t.score + (a.score ?? 0), total: t.total + a.total });
          }
        }

        const solvedSlugs = new Set<string>();
        const readNotesSet = new Set<string>();
        const reviewedCardsSet = new Set<string>();
        for (const a of activities) {
          if (a.kind === "DSA_SOLVED") {
            if (!solvedSlugs.has(a.refId)) {
              solvedSlugs.add(a.refId);
              award(utcDay(a.day), POINTS_PER_DSA, "dsa");
            }
          } else if (a.kind === "NOTE_READ") {
            readNotesSet.add(a.refId);
          } else if (a.kind === "CARD_REVIEWED") {
            reviewedCardsSet.add(a.refId);
          }
        }

        let interviewsInProgress = 0;
        let interviewsAbandoned = 0;
        const completedInterviews: CohortInterviewSummary[] = [];
        let scoreSum = 0;
        let scoreCount = 0;
        let bestScore: number | null = null;

        for (const s of interviewSessions) {
          if (s.status === "ACTIVE") {
            interviewsInProgress++;
          } else if (s.status === "ABANDONED") {
            interviewsAbandoned++;
          } else if (s.status === "COMPLETED") {
            const rawScore = s.overallScore;
            const pts = interviewPoints(rawScore);
            if (rawScore !== null && s.completedAt) {
              award(utcDay(s.completedAt), pts, "interviews");
            }
            if (rawScore !== null && Number.isFinite(rawScore)) {
              scoreSum += rawScore;
              scoreCount++;
              bestScore = bestScore === null ? rawScore : Math.max(bestScore, rawScore);
              completedInterviews.push({
                id: s.id,
                roleTitle: s.roleTitle,
                interviewType: s.interviewType,
                overallScore: Math.round(rawScore * 10) / 10,
                points: pts,
              });
            }
          }
        }

        completedInterviews.sort(
          (a, b) => b.overallScore - a.overallScore || a.roleTitle.localeCompare(b.roleTitle),
        );

        const allTally = tally.get("all") ?? { score: 0, total: 0 };
        const percent = (key: string) => {
          const t = tally.get(key);
          return t ? Math.round((t.score / t.total) * 100) : null;
        };
        const streaks = computeStreaks(
          activeDays(quizAttempts, activities, interviewSessions),
          today,
        );

        return {
          id: u.id,
          name,
          initials: toInitials(name),
          leetcodeUsername: u.leetcodeUsername,
          isCurrentUser: false,
          streak: streaks.current,
          longestStreak: streaks.longest,
          quizzesCompleted: quizAttempts.length,
          questionsCorrect: allTally.score,
          questionsTotal: allTally.total,
          dsaSolved: solvedSlugs.size,
          notesRead: readNotesSet.size,
          cardsReviewed: reviewedCardsSet.size,
          interviewsStarted: interviewSessions.length,
          interviewsCompleted: completedInterviews.length,
          interviewsInProgress,
          interviewsAbandoned,
          interviewAvgScore:
            scoreCount > 0 ? Math.round((scoreSum / scoreCount) * 10) / 10 : null,
          interviewBestScore:
            bestScore !== null ? Math.round(bestScore * 10) / 10 : null,
          completedInterviews,
          accuracy: Object.fromEntries(
            SUBJECT_SLUGS.map((s) => [s, percent(s)]),
          ) as Record<SubjectSlug, number | null>,
          overallAccuracy: percent("all"),
          points,
          pointsBreakdown,
        };
      })
      .sort((a, b) => b.points.monthly - a.points.monthly || a.name.localeCompare(b.name));
  },
  ["cohort-standings-v6"],
  { tags: ["cohort"], revalidate: 60 },
);

/** Every member, ordered by points this month. Shared cache across all cohort members. */
export async function getCohort(currentUserId: string): Promise<CohortMember[]> {
  const rows = await getCachedCohort(utcDay());
  return rows.map((m) =>
    m.id === currentUserId ? { ...m, isCurrentUser: true } : m,
  );
}
