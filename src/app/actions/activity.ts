"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getAllNoteSummaries, getRevisionCards } from "@/lib/content";
import { dayToDate, utcDay } from "@/lib/day";
import { prisma } from "@/lib/db";
import { getOpenDsaSlugs } from "@/lib/dsa-sync";
import { fetchRecentAcceptedSubmissions, matchSolvedSlugs } from "@/lib/leetcode";
import { POINTS_PER_DSA } from "@/lib/scoring";

async function record(kind: "NOTE_READ" | "CARD_REVIEWED", refId: string) {
  const user = await requireUser();
  const day = dayToDate(utcDay());
  // Single-statement INSERT ... ON CONFLICT DO NOTHING (Prisma's no-op upsert
  // opens a transaction, which PrismaNeonHttp does not support).
  await prisma.studyActivity.createMany({
    data: [{ userId: user.id, kind, refId, day }],
    skipDuplicates: true,
  });
  // ProgressProvider keeps optimistic and confirmed client state, so skipping
  // revalidatePath("/", "layout") preserves the Router Cache on every read/flip.
  revalidateTag(`progress-${user.id}`, { expire: 0 });
  revalidateTag("cohort", { expire: 0 });
}

export async function markNoteRead(repoPath: string): Promise<void> {
  if (!getAllNoteSummaries().some((n) => n.repoPath === repoPath)) return;
  await record("NOTE_READ", repoPath);
}

export async function markCardReviewed(cardId: string): Promise<void> {
  if (!getRevisionCards().some((c) => c.id === cardId)) return;
  await record("CARD_REVIEWED", cardId);
}

export type DsaVerifyCode =
  | "VERIFIED"
  | "ALREADY_SOLVED"
  | "NOT_FOUND"
  | "NO_USERNAME"
  | "USER_NOT_FOUND"
  | "NOT_OPEN"
  | "ERROR";

export interface DsaVerifyResult {
  ok: boolean;
  code: DsaVerifyCode;
  verifiedSlugs: string[];
  message: string;
}

/**
 * Verifies one open scheduled DSA problem (or all unsolved open problems when slug is omitted)
 * against the member's 20 most recent accepted LeetCode submissions.
 */
export async function verifyDsaOnLeetcode(slug?: string): Promise<DsaVerifyResult> {
  const user = await requireUser();
  if (!user.leetcodeUsername) {
    return {
      ok: false,
      code: "NO_USERNAME",
      verifiedSlugs: [],
      message: "Add your LeetCode username in Profile before verifying submissions.",
    };
  }

  const today = utcDay();
  const openSlugs = getOpenDsaSlugs(today);

  if (slug !== undefined && !openSlugs.includes(slug)) {
    return {
      ok: false,
      code: "NOT_OPEN",
      verifiedSlugs: [],
      message: "This problem is not open for verification yet.",
    };
  }

  const existing = await prisma.studyActivity.findMany({
    where: { userId: user.id, kind: "DSA_SOLVED" },
    select: { refId: true },
  });
  const alreadySolved = new Set(existing.map((a) => a.refId));

  const candidates =
    slug !== undefined
      ? alreadySolved.has(slug)
        ? []
        : [slug]
      : openSlugs.filter((s) => !alreadySolved.has(s));

  if (candidates.length === 0) {
    return {
      ok: true,
      code: "ALREADY_SOLVED",
      verifiedSlugs: [],
      message:
        slug !== undefined
          ? "Already verified on LeetCode."
          : "All open DSA problems are already verified.",
    };
  }

  const lookup = await fetchRecentAcceptedSubmissions(user.leetcodeUsername);
  if (lookup.status === "user_not_found") {
    return {
      ok: false,
      code: "USER_NOT_FOUND",
      verifiedSlugs: [],
      message: `LeetCode user "${user.leetcodeUsername}" was not found. Check your username in Profile.`,
    };
  }
  if (lookup.status === "error") {
    return {
      ok: false,
      code: "ERROR",
      verifiedSlugs: [],
      message: lookup.message,
    };
  }

  const matched = matchSolvedSlugs(candidates, lookup.submissions, today);
  if (matched.length === 0) {
    return {
      ok: false,
      code: "NOT_FOUND",
      verifiedSlugs: [],
      message:
        slug !== undefined
          ? "No accepted submission found in your 20 most recent LeetCode solves. If you solved it earlier, re-submit once on LeetCode and verify again."
          : "No new accepted submissions found in your 20 most recent LeetCode solves.",
    };
  }

  await prisma.studyActivity.createMany({
    data: matched.map((m) => ({
      userId: user.id,
      kind: "DSA_SOLVED" as const,
      refId: m.slug,
      day: dayToDate(m.day),
    })),
    skipDuplicates: true,
  });

  revalidateTag(`progress-${user.id}`, { expire: 0 });
  revalidateTag("cohort", { expire: 0 });
  revalidatePath("/", "layout");

  const verifiedSlugs = matched.map((m) => m.slug);
  return {
    ok: true,
    code: "VERIFIED",
    verifiedSlugs,
    message:
      verifiedSlugs.length === 1
        ? `Verified on LeetCode! +${POINTS_PER_DSA} points.`
        : `Verified ${verifiedSlugs.length} problems on LeetCode! +${verifiedSlugs.length * POINTS_PER_DSA} points.`,
  };
}
