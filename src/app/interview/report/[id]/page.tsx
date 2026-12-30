import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { InterviewReportView } from "@/components/InterviewReportView";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { getUserInterview } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) return { title: "Interview Report" };
  const { id } = await params;
  const session = await getUserInterview(user.id, id);
  return { title: session ? `${session.roleTitle} — Report` : "Interview Report" };
}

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
