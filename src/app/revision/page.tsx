import React, { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { RevisionClient } from "@/components/RevisionClient";
import { getRevisionCards } from "@/lib/content";

export default async function RevisionPage() {
  await requireUser();
  const cards = getRevisionCards();
  return (
    <Suspense
      fallback={
        <div className="page-container">
          <div className="card card-pad">Loading revision cards…</div>
        </div>
      }
    >
      <RevisionClient cards={cards} />
    </Suspense>
  );
}
