import React, { Suspense } from "react";
import { NotesIndexClient } from "@/components/NotesIndexClient";
import { getSubjects } from "@/lib/content";

export default function NotesPage() {
  const subjects = getSubjects();
  return (
    <Suspense
      fallback={
        <div className="page-container">
          <div className="card card-pad">Loading study notes…</div>
        </div>
      }
    >
      <NotesIndexClient subjects={subjects} />
    </Suspense>
  );
}
