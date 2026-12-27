"use client";

import React, { createContext, useContext, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Circle,
  Layers,
  List,
  ListChecks,
  X,
} from "lucide-react";
import type { SubjectInfo, TocHeading } from "@/lib/types";
import { useProgress } from "@/lib/progress";

const NoteSubjectContext = createContext<SubjectInfo | null>(null);

export function NoteSubjectProvider({
  subject,
  children,
}: {
  subject: SubjectInfo;
  children: React.ReactNode;
}) {
  return <NoteSubjectContext value={subject}>{children}</NoteSubjectContext>;
}

interface NoteReaderSidebarProps {
  subject?: SubjectInfo;
  activeHref?: string;
}

export function NoteReaderSidebar({
  subject: subjectProp,
  activeHref: activeHrefProp,
}: NoteReaderSidebarProps = {}) {
  const ctxSubject = useContext(NoteSubjectContext);
  const pathname = usePathname();
  const { progress } = useProgress();
  const subject = subjectProp ?? ctxSubject;
  const activeHref = activeHrefProp ?? pathname;
  if (!subject) return null;

  return (
    <nav aria-label={`${subject.name} topics`}>
      <Link
        href={`/notes?subject=${subject.slug}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12.5,
          fontWeight: 600,
          color: "var(--accent-text)",
          marginBottom: 12,
        }}
      >
        ← All {subject.name}
      </Link>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {subject.topics.map((t) => (
          <div key={t.slug}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "var(--text-primary)",
                marginBottom: 4,
                paddingLeft: 8,
              }}
            >
              {t.name}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {t.notes.map((n) => {
                const active = n.href === activeHref;
                const read = progress.readNotes.includes(n.repoPath);
                return (
                  <Link
                    key={n.repoPath}
                    href={n.href}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 6,
                      padding: "6px 8px",
                      borderRadius: "var(--radius-sm)",
                      fontSize: 13,
                      lineHeight: 1.35,
                      color: active
                        ? "var(--accent-text)"
                        : "var(--text-secondary)",
                      background: active ? "var(--bg-accent-soft)" : "transparent",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <span>{n.title}</span>
                    {read ? (
                      <CheckCircle2
                        size={12}
                        color="var(--success)"
                        style={{ flexShrink: 0 }}
                      />
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}

interface NoteReaderMobileTopicsProps {
  currentTopicName: string;
}

export function NoteReaderMobileTopics({
  currentTopicName,
}: NoteReaderMobileTopicsProps) {
  const subject = useContext(NoteSubjectContext);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (!subject) return null;

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary btn-sm mobile-only"
        onClick={() => setOpen(true)}
      >
        <List size={14} />
        <span>{currentTopicName}</span>
      </button>

      {open ? (
        <div
          className="drawer-backdrop drawer-backdrop-left"
          role="dialog"
          aria-modal="true"
          aria-label="Topic notes navigation"
          onClick={() => setOpen(false)}
        >
          <div
            className="drawer-panel drawer-panel-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <strong style={{ fontSize: 14 }}>{subject.name}</strong>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close topics drawer"
                onClick={() => setOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body" onClick={() => setOpen(false)}>
              <NoteReaderSidebar subject={subject} activeHref={pathname} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

interface NoteMarkReadButtonProps {
  repoPath: string;
}

export function NoteMarkReadButton({ repoPath }: NoteMarkReadButtonProps) {
  const { progress, markNoteRead } = useProgress();
  const isRead = progress.readNotes.includes(repoPath);

  return (
    <button
      type="button"
      className={isRead ? "btn btn-success btn-sm" : "btn btn-secondary btn-sm"}
      onClick={() => markNoteRead(repoPath)}
    >
      {isRead ? <CheckCircle2 size={14} /> : <Circle size={14} />}
      <span>{isRead ? "Read" : "Mark read"}</span>
    </button>
  );
}

interface NoteRightRailProps {
  headings: TocHeading[];
  quizHref: string | null;
  revisionHref: string;
  topicName: string;
}

export function NoteRightRail({
  headings,
  quizHref,
  revisionHref,
  topicName,
}: NoteRightRailProps) {
  return (
    <aside className="reader-toc" aria-label="Page outline and practice">
      <div
        className="card"
        style={{
          padding: 14,
          marginBottom: 18,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-primary)" }}>
          Practice {topicName}
        </div>
        {quizHref ? (
          <Link href={quizHref} className="btn btn-primary btn-sm" style={{ width: "100%" }}>
            <ListChecks size={14} />
            <span>Take topic quiz</span>
          </Link>
        ) : null}
        <Link
          href={revisionHref}
          className="btn btn-secondary btn-sm"
          style={{ width: "100%" }}
        >
          <Layers size={14} />
          <span>Revision cards</span>
        </Link>
      </div>

      {headings.length > 0 ? (
        <div>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: "var(--text-subtle)",
              marginBottom: 8,
            }}
          >
            On this page
          </div>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 12.5,
                    lineHeight: 1.4,
                    paddingLeft: h.depth === 3 ? 12 : 0,
                    color: "var(--text-muted)",
                  }}
                >
                  <ChevronRight size={11} style={{ flexShrink: 0, opacity: 0.6 }} />
                  <span>{h.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}
