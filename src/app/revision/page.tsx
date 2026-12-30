import React, { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { RevisionClient } from "@/components/RevisionClient";
import { getRevisionCards } from "@/lib/content";
import { SUBJECT_SLUGS, isSubjectSlug } from "@/lib/subjects";

export const metadata: Metadata = {
  title: "Revision Cards",
};

const INITIAL_CARD_BATCH = 30;

export default async function RevisionPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string | string[]; topic?: string | string[] }>;
}) {
  await requireUser();
  const params = await searchParams;
  const subjectParam = typeof params.subject === "string" ? params.subject : null;
  const topicParam = typeof params.topic === "string" ? params.topic : null;
  const initialSubject = isSubjectSlug(subjectParam) ? subjectParam : "all";

  const allCards = getRevisionCards();
  const availableSubjects = SUBJECT_SLUGS.filter((s) =>
    allCards.some((c) => c.subject === s),
  );
  const matching = allCards.filter((c) => {
    if (initialSubject !== "all" && c.subject !== initialSubject) return false;
    if (topicParam && initialSubject !== "all" && c.topic !== topicParam) return false;
    return true;
  });

  return (
    <Suspense
      fallback={
        <div className="page-container">
          <div className="card card-pad">Loading revision cards…</div>
        </div>
      }
    >
      <RevisionClient
        initialCards={matching.slice(0, INITIAL_CARD_BATCH)}
        totalMatchingCount={matching.length}
        availableSubjects={availableSubjects}
      />
    </Suspense>
  );
}
