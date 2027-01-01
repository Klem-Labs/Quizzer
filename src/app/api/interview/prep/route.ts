import { revalidatePath, revalidateTag } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getVerifiedUser } from "@/lib/auth";
import { getPrismaTx } from "@/lib/db";
import { dayToDate, utcDay } from "@/lib/day";
import { runPrep } from "@/lib/interview/engine";
import { extractResumeFileText } from "@/lib/interview/resume";
import { PrepInputSchema } from "@/lib/interview/schemas";
import { checkDailyInterviewLimit } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  const quota = await checkDailyInterviewLimit(user.id);
  if (!quota.allowed) {
    return Response.json(
      {
        error: `Daily interview limit reached (${quota.used}/${quota.limit} today). Resets at 5:30 AM IST.`,
      },
      { status: 429 },
    );
  }

  let rawBody: Record<string, unknown>;
  let uploadWarning: string | undefined;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      let resumeText = String(form.get("resumeText") ?? "");
      const file = form.get("resumeFile");
      let resumeFileName: string | undefined;
      if (file instanceof File && file.size > 0) {
        resumeFileName = file.name;
        const extracted = await extractResumeFileText(file);
        if (extracted.warning) uploadWarning = extracted.warning;
        if (extracted.text) {
          resumeText = resumeText.trim()
            ? `${resumeText.trim()}\n\n${extracted.text}`
            : extracted.text;
        }
      }
      rawBody = {
        roleTitle: String(form.get("roleTitle") ?? ""),
        level: String(form.get("level") ?? "Intern / New Grad"),
        interviewType: String(form.get("interviewType") ?? "technical"),
        targetMinutes: Number(form.get("targetMinutes") ?? 20),
        persona: String(form.get("persona") ?? "Crisp & Analytical"),
        preferredProvider: String(form.get("preferredProvider") ?? "auto"),
        resumeText,
        jobDescription: String(form.get("jobDescription") ?? ""),
        resumeFileName,
      };
    } else {
      rawBody = (await request.json()) as Record<string, unknown>;
    }
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Invalid request payload." },
      { status: 400 },
    );
  }

  const parsed = PrepInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your interview setup details." },
      { status: 400 },
    );
  }

  try {
    const prep = await runPrep(parsed.data);
    const today = utcDay();

    const session = await getPrismaTx().$transaction(async (tx) => {
      const created = await tx.interviewSession.create({
        data: {
          userId: user.id,
          roleTitle: parsed.data.roleTitle,
          level: parsed.data.level,
          interviewType: parsed.data.interviewType,
          targetMinutes: parsed.data.targetMinutes,
          persona: parsed.data.persona,
          resumeSummary: prep.resumeSummary,
          jobDescription: prep.jobDescription,
          status: "ACTIVE",
          ledger: prep.ledger as unknown as Prisma.InputJsonValue,
          providerUsed: prep.provider,
          turnModel: prep.model,
          day: dayToDate(today),
        },
      });
      await tx.interviewTurn.create({
        data: {
          sessionId: created.id,
          index: 0,
          speaker: "interviewer",
          text: prep.openingQuestion,
          decision: null,
          topic: prep.ledger.currentTopic,
        },
      });
      return created;
    });

    revalidateTag(`interviews-${user.id}`, { expire: 0 });
    revalidateTag("cohort", { expire: 0 });
    revalidatePath("/interview");

    return Response.json({
      sessionId: session.id,
      openingQuestion: prep.openingQuestion,
      ledger: prep.ledger,
      provider: prep.provider,
      model: prep.model,
      warning: uploadWarning,
    });
  } catch (err) {
    console.error("Interview prep failed", err);
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not start the interview right now. Please try again.",
      },
      { status: 503 },
    );
  }
}
