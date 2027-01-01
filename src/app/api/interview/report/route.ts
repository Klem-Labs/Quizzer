import { revalidatePath, revalidateTag } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getVerifiedUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { runReport } from "@/lib/interview/engine";
import { ReportRequestSchema } from "@/lib/interview/schemas";
import { getUserInterview } from "@/lib/interview/store";
import { interviewPoints } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid report request." }, { status: 400 });
  }

  const session = await getUserInterview(user.id, parsed.data.sessionId);
  if (!session) {
    return Response.json({ error: "Interview session not found." }, { status: 404 });
  }

  if (session.status === "COMPLETED" && session.report) {
    return Response.json({
      sessionId: session.id,
      report: session.report,
      pointsEarned: interviewPoints(session.overallScore),
      alreadyCompleted: true,
    });
  }

  const hasCandidateAnswer = session.turns.some((t) => t.speaker === "candidate");
  if (!hasCandidateAnswer) {
    return Response.json(
      { error: "Answer at least one question before generating a report." },
      { status: 400 },
    );
  }

  try {
    const result = await runReport({
      session: {
        roleTitle: session.roleTitle,
        level: session.level,
        interviewType: session.interviewType,
        persona: session.persona,
        targetMinutes: session.targetMinutes,
        resumeSummary: session.resumeSummary,
        jobDescription: session.jobDescription,
        turnModel: session.turnModel,
      },
      ledger: session.ledger,
      transcript: session.turns.map((t) => ({
        index: t.index,
        speaker: t.speaker,
        text: t.text,
        decision: t.decision,
        topic: t.topic,
        durationSec: t.durationSec,
        wpm: t.wpm,
        fillerCounts: t.fillerCounts,
      })),
      preferredProvider: parsed.data.preferredProvider,
    });

    const categoryScores: Record<string, number> = {};
    for (const c of result.report.criteria) {
      categoryScores[c.key] = c.score;
    }

    await prisma.interviewSession.update({
      where: { id: session.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        avgWpm: result.avgWpm,
        fillerCounts: result.fillerCounts as unknown as Prisma.InputJsonValue,
        totalDurationSec: result.totalDurationSec,
        overallScore: result.report.overallScore,
        categoryScores: categoryScores as unknown as Prisma.InputJsonValue,
        report: result.report as unknown as Prisma.InputJsonValue,
        providerUsed: result.provider,
        reportModel: result.model,
      },
    });

    const pointsEarned = interviewPoints(result.report.overallScore);

    revalidateTag(`interviews-${user.id}`, { expire: 0 });
    revalidateTag(`progress-${user.id}`, { expire: 0 });
    revalidateTag("cohort", { expire: 0 });
    revalidatePath("/", "layout");

    return Response.json({
      sessionId: session.id,
      report: result.report,
      pointsEarned,
      provider: result.provider,
      model: result.model,
    });
  } catch (err) {
    console.error("Interview report generation failed", err);
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not generate the report right now. Please try again.",
      },
      { status: 503 },
    );
  }
}
