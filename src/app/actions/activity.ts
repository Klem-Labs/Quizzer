"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireVerifiedUser } from "@/lib/auth";
import { getAllNoteSummaries, getRevisionCards } from "@/lib/content";
import { dayToDate, utcDay } from "@/lib/day";
import { prisma } from "@/lib/db";
import { getProblemsBySlug } from "@/lib/dsa";
import { getScheduleDays } from "@/lib/schedule";

async function record(kind: "NOTE_READ" | "CARD_REVIEWED", refId: string) {
  const user = await requireVerifiedUser();
  const day = dayToDate(utcDay());
  await prisma.studyActivity.upsert({
    where: { userId_kind_refId_day: { userId: user.id, kind, refId, day } },
    create: { userId: user.id, kind, refId, day },
    update: {},
  });
  // Intentionally skip revalidatePath("/", "layout") here: ProgressProvider
  // updates client state immediately, avoiding full-cache invalidations on
  // high-frequency note reads and flashcard reviews.
}

export async function markNoteRead(repoPath: string): Promise<void> {
  if (!getAllNoteSummaries().some((n) => n.repoPath === repoPath)) return;
  await record("NOTE_READ", repoPath);
}

export async function markCardReviewed(cardId: string): Promise<void> {
  if (!getRevisionCards().some((c) => c.id === cardId)) return;
  await record("CARD_REVIEWED", cardId);
}

/** Only problems whose scheduled day has come can be marked as solved. */
export async function setDsaSolved(slug: string, solved: boolean): Promise<void> {
  const user = await requireVerifiedUser();
  const today = utcDay();
  const isOpen = getScheduleDays().some(
    (d) => d.date <= today && d.dsa.includes(slug),
  );
  if (!isOpen || getProblemsBySlug([slug]).length === 0) return;

  const where = { userId: user.id, kind: "DSA_SOLVED" as const, refId: slug };
  if (!solved) {
    await prisma.studyActivity.deleteMany({ where });
  } else if (!(await prisma.studyActivity.findFirst({ where, select: { id: true } }))) {
    await prisma.studyActivity.createMany({
      data: [{ ...where, day: dayToDate(today) }],
      skipDuplicates: true,
    });
  }
  revalidateTag("cohort", { expire: 0 });
  revalidatePath("/", "layout");
}
