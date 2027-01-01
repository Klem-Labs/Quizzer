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
  // Send only the fields NotesIndexClient renders to cut the serialized RSC payload.
  const subjects = getSubjects().map((s) => ({
    slug: s.slug,
    name: s.name,
    totalNotes: s.totalNotes,
    topics: s.topics.map((t) => ({
      slug: t.slug,
      name: t.name,
      questionCount: t.questionCount,
      notes: t.notes.map((n) => ({
        repoPath: n.repoPath,
        href: n.href,
        title: n.title,
        readingMinutes: n.readingMinutes,
      })),
    })),
  }));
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
