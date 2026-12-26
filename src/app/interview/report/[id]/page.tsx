import React from "react";
import { notFound, redirect } from "next/navigation";
import { InterviewReportView } from "@/components/InterviewReportView";
import { requireUser } from "@/lib/auth";
import { getUserInterview } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export default async function InterviewReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const session = await getUserInterview(user.id, id);
  if (!session) {
    notFound();
  }
  if (!session.report || !session.completedAt) {
    redirect(`/interview/session/${session.id}`);
  }

  return (
    <InterviewReportView
      sessionId={session.id}
      roleTitle={session.roleTitle}
      level={session.level}
      interviewType={session.interviewType}
      persona={session.persona}
      targetMinutes={session.targetMinutes}
      completedAt={session.completedAt}
      report={session.report}
      initialShareSlug={session.shareSlug}
      includeBrief={session.includeBriefInShare}
      resumeSummary={session.resumeSummary}
      jobDescription={session.jobDescription}
    />
  );
}
