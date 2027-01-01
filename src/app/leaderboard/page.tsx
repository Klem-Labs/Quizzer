import React from "react";
import type { Metadata } from "next";
import { LeaderboardClient } from "@/components/LeaderboardClient";
import { requireUser } from "@/lib/auth";
import { getSubjects } from "@/lib/content";
import { getCohort } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Leaderboard",
};

export default async function LeaderboardPage() {
  const user = await requireUser();
  return (
    <LeaderboardClient
      members={await getCohort(user.id)}
      subjects={getSubjects()
        .filter((s) => s.totalQuestions > 0)
        .map((s) => s.slug)}
    />
  );
}
