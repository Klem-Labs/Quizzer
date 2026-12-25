import React, { Suspense } from "react";
import { RevisionClient } from "@/components/RevisionClient";
import { getRevisionCards } from "@/lib/content";

export default function RevisionPage() {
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
