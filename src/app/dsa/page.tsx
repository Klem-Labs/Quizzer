import React from "react";
import type { Metadata } from "next";
import { DsaClient } from "@/components/DsaClient";
import { requireUser } from "@/lib/auth";
import { utcDay } from "@/lib/day";
import { getProblemsBySlug } from "@/lib/dsa";
import { getScheduleDay, getScheduleDays } from "@/lib/schedule";

export const metadata: Metadata = {
  title: "DSA",
};

interface DsaPageProps {
  searchParams: Promise<{ problem?: string | string[] }>;
}

/** Shows today's problems, or the pair from the day of an earlier problem. */
export default async function DsaPage({ searchParams }: DsaPageProps) {
  const user = await requireUser();
  const { problem } = await searchParams;
  const today = utcDay();
  const linkedDay =
    typeof problem === "string"
      ? getScheduleDays().findLast((d) => d.date <= today && d.dsa.includes(problem))
      : undefined;
  const day = linkedDay ?? getScheduleDay(today);
  const problems = getProblemsBySlug(day?.dsa ?? []);

  return (
    <DsaClient
      key={day?.date}
      day={day?.date ?? today}
      problems={problems}
      activeSlug={typeof problem === "string" ? problem : problems[0]?.slug}
      leetcodeUsername={user.leetcodeUsername}
    />
  );
}
