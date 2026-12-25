import React from "react";
import { LeaderboardClient } from "@/components/LeaderboardClient";
import { SAMPLE_COHORT_MEMBERS } from "@/lib/prototype-data";

export default function LeaderboardPage() {
  return <LeaderboardClient members={SAMPLE_COHORT_MEMBERS} />;
}
