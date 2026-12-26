import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Layers, ListChecks } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getNoteDocument, getSubjects } from "@/lib/content";
import { SUBJECT_META } from "@/lib/subjects";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import {
  NoteMarkReadButton,
  NoteReaderMobileTopics,
  NoteReaderSidebar,
  NoteRightRail,
} from "@/components/NoteReaderChrome";

interface NotePageProps {
  params: Promise<{ subject: string; topic: string; slug: string }>;
}

function formatStatusLabel(status: string): string {
  if (status === "PUBLISHED") return "Published";
  if (status === "DRAFT") return "Draft";
  if (status === "ARCHIVED") return "Archived";
  return "In review";
}

export default async function NoteDetailPage({ params }: NotePageProps) {
  await requireUser();
  const { subject, topic, slug } = await params;
  const note = getNoteDocument(subject, topic, slug);
  if (!note) notFound();

  const subjectInfo = getSubjects().find((s) => s.slug === subject);
  if (!subjectInfo) notFound();

  const topicInfo = subjectInfo.topics.find((t) => t.slug === topic);
  const quizHref = topicInfo?.questionCount ? `/quiz/${subject}-${topic}` : null;
  const revisionHref = `/revision?subject=${subject}&topic=${topic}`;

  return (
    <div className="page-container page-container-wide">
      <div className="reader-layout">
        {/* Left topic tree (desktop) */}
        <aside className="reader-sidebar">
          <NoteReaderSidebar subject={subjectInfo} activeHref={note.href} />
        </aside>

        {/* Center reading column */}
        <div style={{ minWidth: 0 }}>
          {/* Clean minimal header row with status indicator */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 14,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                color: "var(--text-subtle)",
                flexWrap: "wrap",
              }}
            >
              <NoteReaderMobileTopics
                subject={subjectInfo}
                activeHref={note.href}
                currentTopicName={note.topicName}
              />
              <Link
                href={`/notes?subject=${note.subject}`}
                style={{ color: "var(--text-muted)" }}
              >
                {SUBJECT_META[note.subject].short}
              </Link>
              <span>/</span>
              <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                {note.topicName}
              </span>
              <span
                className="badge"
                style={{ height: 21, fontSize: 11, fontWeight: 500 }}
                title="Note review status from frontmatter"
              >
                {formatStatusLabel(note.status)}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                className="tabular"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 12.5,
                  color: "var(--text-subtle)",
                }}
              >
                <Clock size={13} />
                {note.readingMinutes} min
              </span>
              <NoteMarkReadButton repoPath={note.repoPath} />
            </div>
          </div>

          <article className="reader-article-card">
            <MarkdownRenderer
              markdown={note.markdown}
              subject={note.subject}
              topic={note.topic}
            />

            {/* Paired quiz & revision CTA bar for mobile + end-of-note flow */}
            <div
              style={{
                maxWidth: "72ch",
                margin: "32px auto 0",
                paddingTop: 20,
                borderTop: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
                  Test yourself on {note.topicName}
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  Paired questions and flashcards stay linked to this note.
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {quizHref ? (
                  <Link href={quizHref} className="btn btn-primary btn-sm">
                    <ListChecks size={14} />
                    <span>Topic quiz</span>
                  </Link>
                ) : null}
                <Link href={revisionHref} className="btn btn-secondary btn-sm">
                  <Layers size={14} />
                  <span>Revision cards</span>
                </Link>
              </div>
            </div>
          </article>

          {/* Previous / Next note */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 12,
              marginTop: 16,
            }}
          >
            {note.prevNote ? (
              <Link
                href={note.prevNote.href}
                className="card"
                style={{
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 12,
                    color: "var(--text-subtle)",
                  }}
                >
                  <ArrowLeft size={12} /> Previous
                </span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text-primary)",
                  }}
                >
                  {note.prevNote.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {note.nextNote ? (
              <Link
                href={note.nextNote.href}
                className="card"
                style={{
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  textAlign: "right",
                  gap: 3,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 12,
                    color: "var(--text-subtle)",
                  }}
                >
                  Next <ArrowRight size={12} />
                </span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text-primary)",
                  }}
                >
                  {note.nextNote.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </div>

        {/* Right outline + practice rail */}
        <NoteRightRail
          headings={note.headings}
          quizHref={quizHref}
          revisionHref={revisionHref}
          topicName={note.topicName}
        />
      </div>
    </div>
  );
}
