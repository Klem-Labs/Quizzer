"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ListChecks,
  Search,
} from "lucide-react";
import type { SubjectInfo, SubjectSlug } from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";

interface NotesIndexClientProps {
  subjects: SubjectInfo[];
}

export function NotesIndexClient({ subjects }: NotesIndexClientProps) {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject");
  const [activeSubject, setActiveSubject] = useState<"all" | SubjectSlug>(
    initialSubject === "os" || initialSubject === "dbms" ? initialSubject : "all",
  );
  const [query, setQuery] = useState("");
  const { progress } = useLocalProgress();

  const visibleSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects
      .filter((s) => activeSubject === "all" || s.slug === activeSubject)
      .map((s) => ({
        ...s,
        topics: s.topics
          .map((t) => ({
            ...t,
            notes: q
              ? t.notes.filter(
                  (n) =>
                    n.title.toLowerCase().includes(q) ||
                    t.name.toLowerCase().includes(q),
                )
              : t.notes,
          }))
          .filter((t) => t.notes.length > 0),
      }))
      .filter((s) => s.topics.length > 0);
  }, [subjects, activeSubject, query]);

  const totalNotes = subjects.reduce((sum, s) => sum + s.totalNotes, 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Study Notes</h1>
          <p className="page-subtitle">
            {totalNotes} structured Markdown notes from <code>notes/</code>, paired
            directly with topic quizzes and revision cards
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              height: 36,
              padding: "0 12px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-strong)",
              background: "var(--bg-surface)",
            }}
          >
            <Search size={15} color="#64748B" />
            <input
              type="search"
              placeholder="Filter topics or notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 13.5,
                width: 190,
              }}
            />
          </div>
        </div>
      </div>

      {/* Subject filter tabs */}
      <div
        role="tablist"
        aria-label="Filter by subject"
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 22,
          flexWrap: "wrap",
        }}
      >
        {(
          [
            ["all", `All subjects (${totalNotes})`],
            [
              "os",
              `Operating Systems (${subjects.find((s) => s.slug === "os")?.totalNotes ?? 0})`,
            ],
            [
              "dbms",
              `DBMS (${subjects.find((s) => s.slug === "dbms")?.totalNotes ?? 0})`,
            ],
          ] as ["all" | SubjectSlug, string][]
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            role="tab"
            aria-selected={activeSubject === val}
            className={
              activeSubject === val
                ? "btn btn-primary btn-sm"
                : "btn btn-secondary btn-sm"
            }
            onClick={() => setActiveSubject(val)}
          >
            {label}
          </button>
        ))}
      </div>

      {visibleSubjects.length === 0 ? (
        <div className="card card-pad" style={{ textAlign: "center", padding: 36 }}>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            No notes match &ldquo;{query}&rdquo;. Clear the search to browse all
            Operating Systems and DBMS topics.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {visibleSubjects.map((subject) => (
            <section key={subject.slug}>
              <div className="section-header" style={{ marginBottom: 14 }}>
                <h2 className="section-title" style={{ fontSize: 18 }}>
                  {subject.name}
                </h2>
                <span className="section-meta tabular">
                  {subject.topics.length} topics · {subject.totalNotes} notes
                </span>
              </div>

              <div className="daily-grid">
                {subject.topics.map((topic) => {
                  const firstNote = topic.notes[0];
                  const readCount = topic.notes.filter((n) =>
                    progress.readNotes.includes(n.repoPath),
                  ).length;
                  const quizHref =
                    topic.questionCount > 0
                      ? `/quiz/${subject.slug}-${topic.slug}`
                      : null;

                  return (
                    <article key={topic.slug} className="card card-pad">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 10,
                          marginBottom: 12,
                        }}
                      >
                        <div>
                          <h3
                            style={{
                              margin: 0,
                              fontSize: 16,
                              fontWeight: 700,
                              color: "var(--text-primary)",
                            }}
                          >
                            {topic.name}
                          </h3>
                          <div
                            className="tabular"
                            style={{
                              fontSize: 12.5,
                              color: "var(--text-subtle)",
                              marginTop: 2,
                            }}
                          >
                            {topic.notes.length} note
                            {topic.notes.length === 1 ? "" : "s"}
                            {readCount > 0 ? ` · ${readCount} read` : ""}
                            {topic.questionCount > 0
                              ? ` · ${topic.questionCount} quiz Qs`
                              : ""}
                          </div>
                        </div>

                        {quizHref ? (
                          <Link href={quizHref} className="btn btn-secondary btn-sm">
                            <ListChecks size={13} />
                            Quiz
                          </Link>
                        ) : null}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          borderTop: "1px solid var(--bg-subtle)",
                        }}
                      >
                        {topic.notes.slice(0, 5).map((note) => {
                          const isRead = progress.readNotes.includes(note.repoPath);
                          return (
                            <Link
                              key={note.repoPath}
                              href={note.href}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 10,
                                padding: "8px 4px",
                                borderBottom: "1px solid var(--bg-subtle)",
                                fontSize: 13.5,
                                color: "var(--text-secondary)",
                              }}
                            >
                              <span
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 7,
                                  minWidth: 0,
                                }}
                              >
                                {isRead ? (
                                  <CheckCircle2
                                    size={14}
                                    color="#059669"
                                    style={{ flexShrink: 0 }}
                                  />
                                ) : (
                                  <BookOpen
                                    size={14}
                                    color="#64748B"
                                    style={{ flexShrink: 0 }}
                                  />
                                )}
                                <span
                                  style={{
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {note.title}
                                </span>
                              </span>
                              <span
                                className="mono"
                                style={{
                                  fontSize: 11.5,
                                  color: "var(--text-subtle)",
                                  flexShrink: 0,
                                }}
                              >
                                {note.readingMinutes}m
                              </span>
                            </Link>
                          );
                        })}
                      </div>

                      {topic.notes.length > 5 && firstNote ? (
                        <div style={{ marginTop: 10 }}>
                          <Link
                            href={firstNote.href}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: "var(--accent-text)",
                            }}
                          >
                            View all {topic.notes.length} notes
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
