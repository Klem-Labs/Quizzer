"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCw,
} from "lucide-react";
import type { RevisionCard, SubjectSlug } from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";

interface RevisionClientProps {
  cards: RevisionCard[];
}

export function RevisionClient({ cards }: RevisionClientProps) {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject");
  const initialTopic = searchParams.get("topic");

  const [subjectFilter, setSubjectFilter] = useState<"all" | SubjectSlug>(
    initialSubject === "os" || initialSubject === "dbms" ? initialSubject : "all",
  );
  const [kindFilter, setKindFilter] = useState<"all" | RevisionCard["kind"]>("all");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const { progress, markCardReviewed } = useLocalProgress();

  const deck = useMemo(() => {
    return cards.filter((c) => {
      if (subjectFilter !== "all" && c.subject !== subjectFilter) return false;
      if (kindFilter !== "all" && c.kind !== kindFilter) return false;
      if (
        initialTopic &&
        subjectFilter === initialSubject &&
        c.topic === initialTopic
      ) {
        return true;
      }
      if (initialTopic && subjectFilter === initialSubject) return false;
      return true;
    });
  }, [cards, subjectFilter, kindFilter, initialTopic, initialSubject]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const active = deck[safeIndex];

  const handleNext = useCallback(() => {
    setFlipped(false);
    setIndex((i) => (deck.length > 0 ? (i + 1) % deck.length : 0));
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    setFlipped(false);
    setIndex((i) => (deck.length > 0 ? (i - 1 + deck.length) % deck.length : 0));
  }, [deck.length]);

  const handleRate = useCallback(() => {
    if (!active) return;
    markCardReviewed(active.id);
    handleNext();
  }, [active, markCardReviewed, handleNext]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        handleRate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, handleNext, handlePrev, handleRate]);

  const reviewedCount = deck.filter((c) =>
    progress.reviewedCardIds.includes(c.id),
  ).length;

  const kindLabel = (k: RevisionCard["kind"]) =>
    k === "commonly-confused"
      ? "Commonly confused"
      : k === "oral-prompt"
        ? "Interview oral"
        : "Key fact";

  return (
    <div className="page-container" style={{ maxWidth: 880 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Revision Cards</h1>
          <p className="page-subtitle">
            Extracted directly from <code>Key facts</code>,{" "}
            <code>Commonly confused</code>, and oral prompts inside your notes
          </p>
        </div>
        <span className="badge badge-green tabular">
          <CheckCircle2 size={12} />
          {reviewedCount}/{deck.length} reviewed
        </span>
      </div>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {(
            [
              ["all", "All subjects"],
              ["os", "Operating Systems"],
              ["dbms", "DBMS"],
            ] as ["all" | SubjectSlug, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={
                subjectFilter === val
                  ? "btn btn-primary btn-sm"
                  : "btn btn-secondary btn-sm"
              }
              onClick={() => {
                setSubjectFilter(val);
                setIndex(0);
                setFlipped(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter card type"
          value={kindFilter}
          onChange={(e) => {
            setKindFilter(e.target.value as "all" | RevisionCard["kind"]);
            setIndex(0);
            setFlipped(false);
          }}
          style={{
            height: 32,
            borderRadius: 7,
            border: "1px solid var(--border-strong)",
            background: "var(--bg-surface)",
            padding: "0 10px",
            fontSize: 13,
          }}
        >
          <option value="all">All card types</option>
          <option value="key-fact">Key facts</option>
          <option value="commonly-confused">Commonly confused</option>
          <option value="oral-prompt">Interview oral</option>
        </select>
      </div>

      {!active ? (
        <div className="card card-pad" style={{ textAlign: "center", padding: 36 }}>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            No flashcards match the current filter.
          </p>
        </div>
      ) : (
        <>
          <div
            role="button"
            tabIndex={0}
            aria-label={flipped ? "Show front of card" : "Reveal answer"}
            className="card"
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setFlipped((f) => !f);
            }}
            style={{
              minHeight: 300,
              padding: "28px 32px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              cursor: "pointer",
              borderColor: flipped ? "var(--accent-border)" : "var(--border)",
              background: flipped ? "var(--bg-accent-soft)" : "var(--bg-surface)",
              transition: "background-color 160ms ease, border-color 160ms ease",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span
                  className={
                    active.subject === "os"
                      ? "badge badge-blue"
                      : "badge badge-green"
                  }
                >
                  {active.subject === "os" ? "OS" : "DBMS"} · {active.topicName}
                </span>
                <span className="badge">{kindLabel(active.kind)}</span>
              </div>
              <span className="mono" style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                {safeIndex + 1} / {deck.length}
              </span>
            </div>

            <div style={{ margin: "28px 0" }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: flipped ? "var(--accent-text)" : "var(--text-subtle)",
                  marginBottom: 8,
                }}
              >
                {flipped ? "Answer" : "Prompt"}
              </div>
              <div
                style={{
                  fontSize: flipped ? 16 : 20,
                  fontWeight: flipped ? 500 : 600,
                  lineHeight: 1.55,
                  color: "var(--text-primary)",
                }}
              >
                {flipped ? active.back : active.front}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Link href={active.sourceHref} className="note-chip">
                <BookOpen size={12} />
                <span>Source: {active.sourceTitle}</span>
              </Link>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setFlipped((f) => !f)}
              >
                <RotateCw size={13} />
                <span>{flipped ? "Show prompt" : "Flip card (Space)"}</span>
              </button>
            </div>
          </div>

          {/* Rating & navigation controls */}
          <div
            style={{
              marginTop: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <button type="button" className="btn btn-secondary btn-sm" onClick={handlePrev}>
              <ArrowLeft size={14} /> Previous
            </button>

            {flipped ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {(
                  [
                    ["1", "Again"],
                    ["2", "Hard"],
                    ["3", "Good"],
                    ["4", "Easy"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    className={
                      k === "3"
                        ? "btn btn-primary btn-sm"
                        : "btn btn-secondary btn-sm"
                    }
                    onClick={handleRate}
                  >
                    <span className="kbd-chip" style={{ fontSize: 10 }}>
                      {k}
                    </span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setFlipped(true)}
              >
                Reveal answer
              </button>
            )}

            <button type="button" className="btn btn-secondary btn-sm" onClick={handleNext}>
              Next <ArrowRight size={14} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
