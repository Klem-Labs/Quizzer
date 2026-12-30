import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { InterviewRoom } from "@/components/InterviewRoom";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { getAvailableProviders } from "@/lib/interview/providers";
import { getUserInterview } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const user = await getCurrentUser();
  if (!user) return { title: "Interview" };
  const { id } = await params;
  const session = await getUserInterview(user.id, id);
  return { title: session?.roleTitle ?? "Interview" };
}

export default async function InterviewSessionByIdPage({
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
  if (session.status === "COMPLETED" && session.report) {
    redirect(`/interview/report/${session.id}`);
  }

  const { whisperAvailable } = getAvailableProviders();
  return <InterviewRoom initialSession={session} whisperAvailable={whisperAvailable} />;
}
