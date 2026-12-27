import "server-only";
import { dayToDate, utcDay } from "./day";
import { prisma } from "./db";
import { getProblemsBySlug } from "./dsa";
import { fetchRecentAcceptedSubmissions, matchSolvedSlugs } from "./leetcode";
import { getScheduleDays } from "./schedule";

export interface CohortDsaSyncResult {
  checkedUsers: number;
  verifiedCount: number;
  skippedUsers: number;
  failedUsers: number;
}

const SYNC_CONCURRENCY = 3;

export function getOpenDsaSlugs(today: string = utcDay()): string[] {
  const slugs = new Set<string>();
  for (const day of getScheduleDays()) {
    if (day.date > today) continue;
    for (const slug of day.dsa) {
      slugs.add(slug);
    }
  }
  const valid = new Set(getProblemsBySlug([...slugs]).map((p) => p.slug));
  return [...valid];
}

/**
 * Checks all members with a configured LeetCode username against open scheduled DSA problems
 * and inserts StudyActivity rows for newly verified accepted submissions.
 */
export async function syncCohortDsaFromLeetcode(): Promise<CohortDsaSyncResult> {
  const today = utcDay();
  const openSlugs = getOpenDsaSlugs(today);
  if (openSlugs.length === 0) {
    return { checkedUsers: 0, verifiedCount: 0, skippedUsers: 0, failedUsers: 0 };
  }

  const users = await prisma.user.findMany({
    where: { leetcodeUsername: { not: null } },
    select: {
      id: true,
      leetcodeUsername: true,
      activities: {
        where: { kind: "DSA_SOLVED" },
        select: { refId: true },
      },
    },
  });

  const queue = users.map((u) => {
    const solved = new Set(u.activities.map((a) => a.refId));
    return {
      userId: u.id,
      username: u.leetcodeUsername!,
      pendingSlugs: openSlugs.filter((slug) => !solved.has(slug)),
    };
  });

  let checkedUsers = 0;
  let verifiedCount = 0;
  let skippedUsers = 0;
  let failedUsers = 0;

  await Promise.all(
    Array.from({ length: Math.min(SYNC_CONCURRENCY, queue.length) }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        if (item.pendingSlugs.length === 0) {
          skippedUsers += 1;
          continue;
        }
        checkedUsers += 1;
        const result = await fetchRecentAcceptedSubmissions(item.username);
        if (result.status !== "ok") {
          failedUsers += 1;
          continue;
        }
        const matched = matchSolvedSlugs(item.pendingSlugs, result.submissions, today);
        if (matched.length === 0) continue;

        const created = await prisma.studyActivity.createMany({
          data: matched.map((m) => ({
            userId: item.userId,
            kind: "DSA_SOLVED" as const,
            refId: m.slug,
            day: dayToDate(m.day),
          })),
          skipDuplicates: true,
        });
        verifiedCount += created.count;
      }
    }),
  );

  return { checkedUsers, verifiedCount, skippedUsers, failedUsers };
}
