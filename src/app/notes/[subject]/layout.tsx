import React from "react";
import { notFound } from "next/navigation";
import { NoteReaderSidebar, NoteSubjectProvider } from "@/components/NoteReaderChrome";
import { requireUser } from "@/lib/auth";
import { getSubjects } from "@/lib/content";

export default async function SubjectNotesLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ subject: string }>;
}) {
  await requireUser();
  const { subject } = await params;
  const subjectInfo = getSubjects().find((s) => s.slug === subject);
  if (!subjectInfo) notFound();

  return (
    <NoteSubjectProvider subject={subjectInfo}>
      <div className="page-container page-container-wide">
        <div className="reader-layout">
          {/* Persists across Prev/Next and sidebar transitions within a subject */}
          <aside className="reader-sidebar">
            <NoteReaderSidebar />
          </aside>
          {children}
        </div>
      </div>
    </NoteSubjectProvider>
  );
}
