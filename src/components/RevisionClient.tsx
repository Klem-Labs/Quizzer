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
import { SUBJECT_META, isSubjectSlug } from "@/lib/subjects";
import type { RevisionCard, SubjectSlug } from "@/lib/types";
import { useProgress } from "@/lib/progress";

interface RevisionClientProps {
  initialCards: RevisionCard[];
  totalMatchingCount: number;
  availableSubjects: SubjectSlug[];
}

let cachedAllCards: RevisionCard[] | null = null;
let inFlightCards: Promise<RevisionCard[]> | null = null;

async function fetchAllRevisionCards(): Promise<RevisionCard[]> {
  if (cachedAllCards) return cachedAllCards;
  if (!inFlightCards) {
    inFlightCards = fetch("/api/revision-cards")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load revision cards");
        return res.json() as Promise<{ cards: RevisionCard[] }>;
      })
      .then((data) => {
        cachedAllCards = data.cards;
        return data.cards;
      })
      .finally(() => {
        inFlightCards = null;
      });
  }
  return inFlightCards;
}

export function RevisionClient({
  initialCards,
  totalMatchingCount,
  availableSubjects,
}: RevisionClientProps) {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject");
  const initialTopic = searchParams.get("topic");

  const [subjectFilter, setSubjectFilter] = useState<"all" | SubjectSlug>(
    isSubjectSlug(initialSubject) ? initialSubject : "all",
  );
  const [kindFilter, setKindFilter] = useState<"all" | RevisionCard["kind"]>("all");
  const [allCards, setAllCards] = useState<RevisionCard[] | null>(cachedAllCards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const { progress, markCardReviewed } = useProgress();

  const ensureFullDeck = useCallback(() => {
    if (allCards) return;
    fetchAllRevisionCards()
      .then((cards) => setAllCards(cards))
      .catch(() => {
        // Keep displaying the initial server batch if background load fails.
      });
  }, [allCards]);

  // Fetch the remaining deck after mount using the browser's HTTP cache.
  useEffect(() => {
    if (cachedAllCards) return;
    if (initialCards.length >= totalMatchingCount && subjectFilter === "all" && kindFilter === "all") {
      return;
    }
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      fetchAllRevisionCards()
        .then((cards) => {
          if (!cancelled) setAllCards(cards);
        })
        .catch(() => {
          // Will retry on filter change.
        });
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warm, { timeout: 2000 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = window.setTimeout(warm, 600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [initialCards.length, totalMatchingCount, subjectFilter, kindFilter]);

  const deck = useMemo(() => {
    const source = allCards ?? initialCards;
    return source.filter((c) => {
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
  }, [allCards, initialCards, subjectFilter, kindFilter, initialTopic, initialSubject]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const active = deck[safeIndex];
  const displayDeckTotal = allCards ? deck.length : Math.max(deck.length, totalMatchingCount);

  const handleNext = useCallback(() => {
    setFlipped(false);
    if (!allCards && index + 5 >= deck.length) ensureFullDeck();
    setIndex((i) => (deck.length > 0 ? (i + 1) % deck.length : 0));
  }, [deck.length, allCards, index, ensureFullDeck]);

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
            Key facts, commonly confused pairs and oral prompts from the notes
          </p>
        </div>
        <span className="badge badge-green tabular">
          <CheckCircle2 size={12} />
          {reviewedCount}/{displayDeckTotal} reviewed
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
              ...availableSubjects.map((s) => [s, SUBJECT_META[s].short]),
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
                ensureFullDeck();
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
          className="revision-filter-select"
          value={kindFilter}
          onChange={(e) => {
            ensureFullDeck();
            setKindFilter(e.target.value as "all" | RevisionCard["kind"]);
            setIndex(0);
            setFlipped(false);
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
            {allCards
              ? "No flashcards match the current filter."
              : "Loading matching flashcards…"}
          </p>
        </div>
      ) : (
        <>
          <div
            role="button"
            tabIndex={0}
            aria-label={flipped ? "Show front of card" : "Reveal answer"}
            className="card revision-card"
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setFlipped((f) => !f);
            }}
            style={{
              borderColor: flipped ? "var(--accent-border)" : "var(--border)",
              background: flipped ? "var(--bg-accent-soft)" : "var(--bg-surface)",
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
                <span className={SUBJECT_META[active.subject].badgeClass}>
                  {SUBJECT_META[active.subject].short} · {active.topicName}
                </span>
                <span className="badge">{kindLabel(active.kind)}</span>
              </div>
              <span className="mono" style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                {safeIndex + 1} / {displayDeckTotal}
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
              <div className="revision-rating-row">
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
