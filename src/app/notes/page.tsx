import React, { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { NotesIndexClient } from "@/components/NotesIndexClient";
import { getSubjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Study Notes",
};

export default async function NotesPage() {
  await requireUser();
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
