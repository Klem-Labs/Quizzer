import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InterviewReportView } from "@/components/InterviewReportView";
import { getSharedInterviewBySlug } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shared = await getSharedInterviewBySlug(slug);
  return {
    title: shared ? `${shared.snapshot.roleTitle} — Report` : "Shared Interview Report",
  };
}

export default async function SharedInterviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shared = await getSharedInterviewBySlug(slug);
  if (!shared) {
    notFound();
  }

  const { snapshot } = shared;
  return (
    <InterviewReportView
      roleTitle={snapshot.roleTitle}
      level={snapshot.level}
      interviewType={snapshot.interviewType}
      persona={snapshot.persona}
      targetMinutes={snapshot.targetMinutes}
      completedAt={snapshot.completedAt}
      report={snapshot.report}
      readOnly
      includeBrief={snapshot.includeBrief}
      resumeSummary={snapshot.resumeSummary ?? null}
      jobDescription={snapshot.jobDescription ?? null}
    />
  );
}
