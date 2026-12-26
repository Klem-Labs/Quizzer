import React from "react";
import { LeaderboardClient } from "@/components/LeaderboardClient";
import { requireUser } from "@/lib/auth";
import { getSubjects } from "@/lib/content";
import { getCohort } from "@/lib/stats";

export default async function LeaderboardPage() {
  const user = await requireUser();
  return (
    <LeaderboardClient
      members={await getCohort(user.id)}
      subjects={getSubjects().map((s) => s.slug)}
    />
  );
}
