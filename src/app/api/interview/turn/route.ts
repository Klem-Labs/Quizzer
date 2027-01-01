import { Prisma } from "@/generated/prisma/client";
import { getVerifiedUser } from "@/lib/auth";
import { getPrismaTx } from "@/lib/db";
import { runTurn } from "@/lib/interview/engine";
import { TurnRequestSchema } from "@/lib/interview/schemas";
import { getUserInterview } from "@/lib/interview/store";
import { computeDeliveryMetrics } from "@/lib/interview/telemetry";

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

  const parsed = TurnRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid answer payload." },
      { status: 400 },
    );
  }

  const session = await getUserInterview(user.id, parsed.data.sessionId);
  if (!session) {
    return Response.json({ error: "Interview session not found." }, { status: 404 });
  }
  if (session.status !== "ACTIVE") {
    return Response.json(
      { error: "This interview session is already finished." },
      { status: 409 },
    );
  }

  const metrics =
    parsed.data.metrics ?? computeDeliveryMetrics(parsed.data.answerText, 0);
  const nextIndex = session.turns.length;

  const fullTranscript = [
    ...session.turns.map((t) => ({
      index: t.index,
      speaker: t.speaker,
      text: t.text,
      decision: t.decision,
      topic: t.topic,
      durationSec: t.durationSec,
      wpm: t.wpm,
      fillerCounts: t.fillerCounts,
    })),
    {
      index: nextIndex,
      speaker: "candidate" as const,
      text: parsed.data.answerText,
      topic: session.ledger.currentTopic,
      durationSec: metrics.durationSec,
      wpm: metrics.wpm,
      fillerCounts: metrics.fillerCounts,
    },
  ];

  try {
    const turnResult = await runTurn({
      session: {
        roleTitle: session.roleTitle,
        level: session.level,
        interviewType: session.interviewType,
        persona: session.persona,
        targetMinutes: session.targetMinutes,
        resumeSummary: session.resumeSummary,
        jobDescription: session.jobDescription,
      },
      ledger: session.ledger,
      transcript: fullTranscript,
      elapsedSec: parsed.data.elapsedSec,
      preferredProvider: parsed.data.preferredProvider,
    });

    const txClient = getPrismaTx();
    await txClient.$transaction([
      txClient.interviewTurn.create({
        data: {
          sessionId: session.id,
          index: nextIndex,
          speaker: "candidate",
          text: parsed.data.answerText,
          topic: session.ledger.currentTopic,
          durationSec: metrics.durationSec,
          wpm: metrics.wpm,
          fillerCounts: metrics.fillerCounts as unknown as Prisma.InputJsonValue,
        },
      }),
      txClient.interviewTurn.create({
        data: {
          sessionId: session.id,
          index: nextIndex + 1,
          speaker: "interviewer",
          text: turnResult.spokenPrompt,
          decision: turnResult.decision,
          topic: turnResult.topic,
        },
      }),
      txClient.interviewSession.update({
        where: { id: session.id },
        data: {
          ledger: turnResult.ledger as unknown as Prisma.InputJsonValue,
          providerUsed: turnResult.provider,
          turnModel: turnResult.model,
        },
      }),
    ]);

    return Response.json({
      spokenPrompt: turnResult.spokenPrompt,
      decision: turnResult.decision,
      topic: turnResult.topic,
      ledger: turnResult.ledger,
      provider: turnResult.provider,
      model: turnResult.model,
      candidateTurnIndex: nextIndex,
      interviewerTurnIndex: nextIndex + 1,
    });
  } catch (err) {
    console.error("Interview turn failed", err);
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not reach the interviewer right now. Please try sending again.",
      },
      { status: 503 },
    );
  }
}
