import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { dayToDate, utcDay } from "@/lib/day";
import {
  InterviewLedgerSchema,
  InterviewReportSchema,
  ShareSnapshotSchema,
  type InterviewLedger,
  type InterviewReport,
  type InterviewType,
  type ShareSnapshot,
} from "./schemas";

export function getDailyInterviewLimit(): number {
  const raw = Number(process.env.INTERVIEW_DAILY_LIMIT);
  if (Number.isInteger(raw) && raw >= 1 && raw <= 50) return raw;
  return 6;
}

export async function checkDailyInterviewLimit(userId: string): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
}> {
  const today = utcDay();
  const limit = getDailyInterviewLimit();
  const used = await prisma.interviewSession.count({
    where: {
      userId,
      day: dayToDate(today),
    },
  });
  return { allowed: used < limit, used, limit };
}

export interface InterviewListItem {
  id: string;
  roleTitle: string;
  level: string;
  interviewType: InterviewType;
  targetMinutes: number;
  persona: string;
  status: "ACTIVE" | "COMPLETED" | "ABANDONED";
  overallScore: number | null;
  technicalScore: number | null;
  communicationScore: number | null;
  providerUsed: string | null;
  turnModel: string | null;
  reportModel: string | null;
  turnCount: number;
  createdAt: string;
  completedAt: string | null;
  shareSlug: string | null;
}

function readCategoryScore(scores: unknown, key: string): number | null {
  if (!scores || typeof scores !== "object" || Array.isArray(scores)) return null;
  const val = (scores as Record<string, unknown>)[key];
  return typeof val === "number" && Number.isFinite(val) ? val : null;
}

async function fetchUserInterviews(userId: string): Promise<InterviewListItem[]> {
  const rows = await prisma.interviewSession.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      roleTitle: true,
      level: true,
      interviewType: true,
      targetMinutes: true,
      persona: true,
      status: true,
      overallScore: true,
      categoryScores: true,
      providerUsed: true,
      turnModel: true,
      reportModel: true,
      createdAt: true,
      completedAt: true,
      _count: { select: { turns: true } },
      share: { select: { slug: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    roleTitle: row.roleTitle,
    level: row.level,
    interviewType: row.interviewType,
    targetMinutes: row.targetMinutes,
    persona: row.persona,
    status: row.status,
    overallScore: row.overallScore,
    technicalScore: readCategoryScore(row.categoryScores, "technical_knowledge"),
    communicationScore: readCategoryScore(row.categoryScores, "communication_skills"),
    providerUsed: row.providerUsed,
    turnModel: row.turnModel,
    reportModel: row.reportModel,
    turnCount: row._count.turns,
    createdAt: row.createdAt.toISOString(),
    completedAt: row.completedAt?.toISOString() ?? null,
    shareSlug: row.share?.slug ?? null,
  }));
}

export const listUserInterviews = cache(async (userId: string): Promise<InterviewListItem[]> => {
  const getCached = unstable_cache(
    () => fetchUserInterviews(userId),
    ["user-interviews-v1", userId],
    { tags: ["interviews", `interviews-${userId}`], revalidate: 60 },
  );
  return getCached();
});

export interface FullInterviewSession {
  id: string;
  userId: string;
  roleTitle: string;
  level: string;
  interviewType: InterviewType;
  targetMinutes: number;
  persona: string;
  resumeSummary: string | null;
  jobDescription: string | null;
  status: "ACTIVE" | "COMPLETED" | "ABANDONED";
  ledger: InterviewLedger;
  avgWpm: number | null;
  fillerCounts: Record<string, number> | null;
  totalDurationSec: number | null;
  overallScore: number | null;
  report: InterviewReport | null;
  providerUsed: string | null;
  turnModel: string | null;
  reportModel: string | null;
  day: string;
  createdAt: string;
  completedAt: string | null;
  shareSlug: string | null;
  includeBriefInShare: boolean;
  turns: {
    index: number;
    speaker: "interviewer" | "candidate";
    text: string;
    decision: string | null;
    topic: string | null;
    durationSec: number | null;
    wpm: number | null;
    fillerCounts: Record<string, number> | null;
    createdAt: string;
  }[];
}

export const getUserInterview = cache(
  async (
    userId: string,
    sessionId: string,
  ): Promise<FullInterviewSession | null> => {
    if (!/^[0-9a-f-]{36}$/i.test(sessionId)) return null;
    const row = await prisma.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        turns: { orderBy: { index: "asc" } },
        share: { select: { slug: true, includeBrief: true } },
      },
    });
    if (!row) return null;

    const parsedLedger = InterviewLedgerSchema.safeParse(row.ledger);
    const parsedReport = row.report ? InterviewReportSchema.safeParse(row.report) : null;

    return {
      id: row.id,
      userId: row.userId,
      roleTitle: row.roleTitle,
      level: row.level,
      interviewType: row.interviewType,
      targetMinutes: row.targetMinutes,
      persona: row.persona,
      resumeSummary: row.resumeSummary,
      jobDescription: row.jobDescription,
      status: row.status,
      ledger: parsedLedger.success
        ? parsedLedger.data
        : {
            topicsPlanned: [row.roleTitle],
            topicsCovered: [],
            currentTopic: row.roleTitle,
            followUpDepth: 0,
            currentDifficulty: "medium",
            weakSpots: [],
            strongSpots: [],
            targetQuestions: 7,
            questionsAsked: 1,
          },
      avgWpm: row.avgWpm,
      fillerCounts:
        row.fillerCounts && typeof row.fillerCounts === "object" && !Array.isArray(row.fillerCounts)
          ? (row.fillerCounts as Record<string, number>)
          : null,
      totalDurationSec: row.totalDurationSec,
      overallScore: row.overallScore,
      report: parsedReport?.success ? parsedReport.data : null,
      providerUsed: row.providerUsed,
      turnModel: row.turnModel,
      reportModel: row.reportModel,
      day: row.day.toISOString().slice(0, 10),
      createdAt: row.createdAt.toISOString(),
      completedAt: row.completedAt?.toISOString() ?? null,
      shareSlug: row.share?.slug ?? null,
      includeBriefInShare: row.share?.includeBrief ?? false,
      turns: row.turns.map((t) => ({
        index: t.index,
        speaker: t.speaker,
        text: t.text,
        decision: t.decision,
        topic: t.topic,
        durationSec: t.durationSec,
        wpm: t.wpm,
        fillerCounts:
          t.fillerCounts && typeof t.fillerCounts === "object" && !Array.isArray(t.fillerCounts)
            ? (t.fillerCounts as Record<string, number>)
            : null,
        createdAt: t.createdAt.toISOString(),
      })),
    };
  },
);

export async function createOrUpdateShare(
  userId: string,
  sessionId: string,
  includeBrief: boolean,
): Promise<{ slug: string } | null> {
  const session = await getUserInterview(userId, sessionId);
  if (!session || !session.report || !session.completedAt || session.overallScore === null) {
    return null;
  }

  const snapshot: ShareSnapshot = ShareSnapshotSchema.parse({
    roleTitle: session.roleTitle,
    level: session.level,
    interviewType: session.interviewType,
    persona: session.persona,
    targetMinutes: session.targetMinutes,
    completedAt: session.completedAt,
    overallScore: session.overallScore,
    report: session.report,
    includeBrief,
    resumeSummary: includeBrief ? session.resumeSummary : null,
    jobDescription: includeBrief ? session.jobDescription : null,
  });

  const existing = await prisma.sharedInterview.findUnique({
    where: { sessionId: session.id },
    select: { slug: true },
  });
  const slug = existing?.slug ?? randomBytes(16).toString("base64url");

  await prisma.sharedInterview.upsert({
    where: { sessionId: session.id },
    create: {
      slug,
      sessionId: session.id,
      includeBrief,
      snapshot: snapshot as unknown as Prisma.InputJsonValue,
    },
    update: {
      includeBrief,
      snapshot: snapshot as unknown as Prisma.InputJsonValue,
    },
  });

  return { slug };
}

export const getSharedInterviewBySlug = cache(
  async (
    slug: string,
  ): Promise<{ slug: string; snapshot: ShareSnapshot; createdAt: string } | null> => {
    if (!slug || slug.length > 64 || !/^[A-Za-z0-9_-]+$/.test(slug)) return null;
    const row = await prisma.sharedInterview.findUnique({
      where: { slug },
      select: { slug: true, snapshot: true, createdAt: true },
    });
    if (!row) return null;
    const parsed = ShareSnapshotSchema.safeParse(row.snapshot);
    if (!parsed.success) return null;
    return {
      slug: row.slug,
      snapshot: parsed.data,
      createdAt: row.createdAt.toISOString(),
    };
  },
);
