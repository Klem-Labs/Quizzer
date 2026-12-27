"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Lightbulb,
} from "lucide-react";
import { formatDay } from "@/lib/day";
import { useProgress } from "@/lib/progress";
import type { DsaProblem } from "@/lib/types";
import { DifficultyBadge } from "./DifficultyBadge";

interface DsaClientProps {
  day: string;
  problems: DsaProblem[];
  activeSlug?: string;
}

export function DsaClient({ day, problems, activeSlug }: DsaClientProps) {
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const { progress, toggleDsaSolved } = useProgress();
  const active = problems.find((p) => p.slug === activeSlug) ?? problems[0];
  const isToday = day === progress.today;

  if (!active) {
    return (
      <div className="page-container">
        <h1 className="page-title">Daily DSA Problems</h1>
        <p className="page-subtitle">
          No problems are scheduled for today. See the{" "}
          <Link href="/schedule" className="text-link">
            schedule
          </Link>{" "}
          for earlier ones.
        </p>
      </div>
    );
  }

  const isSolved = progress.solvedDsa.includes(active.slug);
  const hintCount = revealedHints[active.slug] ?? 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily DSA Problems</h1>
          <p className="page-subtitle">
            {isToday ? "Today" : "Scheduled for"} {formatDay(day)} · Solve on LeetCode, then
            mark as solved here
          </p>
        </div>
        <span className="badge badge-blue tabular">
          {problems.filter((p) => progress.solvedDsa.includes(p.slug)).length}/{problems.length}{" "}
          solved
        </span>
      </div>

      {/* Selector */}
      <div className="daily-grid" style={{ marginBottom: 20 }}>
        {problems.map((p) => {
          const selected = p.slug === active.slug;
          return (
            <Link
              key={p.slug}
              href={`/dsa?problem=${p.slug}`}
              replace
              scroll={false}
              aria-current={selected ? "true" : undefined}
              className="card card-pad"
              style={{
                borderColor: selected ? "var(--accent)" : "var(--border)",
                background: selected ? "var(--bg-accent-soft)" : "var(--bg-surface)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <DifficultyBadge difficulty={p.difficulty} />
                {progress.solvedDsa.includes(p.slug) ? (
                  <span className="badge badge-green">
                    <CheckCircle2 size={12} /> Solved
                  </span>
                ) : (
                  <span className="badge">Pending</span>
                )}
              </div>
              <div style={{ marginTop: 10, fontSize: 17, fontWeight: 700 }}>{p.title}</div>
              <div style={{ marginTop: 2, fontSize: 13.5, color: "var(--text-secondary)" }}>
                {p.concept}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Active problem */}
      <div
        className="card detail-card"
        style={{ display: "flex", flexDirection: "column", gap: 22 }}
      >
        <div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
            <DifficultyBadge difficulty={active.difficulty} />
            <span className="badge tabular">
              <Clock size={12} /> {active.estimatedMinutes} min
            </span>
            <span className="badge">{active.concept}</span>
          </div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
            {active.number}. {active.title}
          </h2>
          <p
            style={{
              margin: "8px 0 0",
              fontSize: 15,
              lineHeight: 1.65,
              color: "var(--text-secondary)",
              maxWidth: "74ch",
            }}
          >
            {active.why}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href={active.url} target="_blank" rel="noreferrer" className="btn btn-primary">
            Open on LeetCode <ExternalLink size={14} />
          </a>
          <button
            type="button"
            className={isSolved ? "btn btn-success" : "btn btn-secondary"}
            aria-pressed={isSolved}
            onClick={() => toggleDsaSolved(active.slug)}
          >
            {isSolved ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            <span>{isSolved ? "Solved" : "Mark as solved"}</span>
          </button>
        </div>

        {/* Progressive hints */}
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 10,
            }}
          >
            <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Lightbulb size={16} color="var(--warning)" />
              Hints ({hintCount}/{active.hints.length})
            </h3>
            {hintCount < active.hints.length ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setRevealedHints((prev) => ({ ...prev, [active.slug]: hintCount + 1 }))
                }
              >
                Reveal hint {hintCount + 1}
              </button>
            ) : null}
          </div>
          {hintCount === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-subtle)" }}>
              Sketch an approach first, then reveal hints one at a time.
            </p>
          ) : (
            <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.65 }}>
              {active.hints.slice(0, hintCount).map((hint) => (
                <li key={hint} style={{ marginBottom: 4 }}>
                  {hint}
                </li>
              ))}
            </ol>
          )}
        </div>

        {active.note ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingTop: 18,
              borderTop: "1px solid var(--border)",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <BookOpen size={17} color="var(--accent)" />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                  Related note: {active.note.title}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--text-subtle)" }}>
                  {active.note.label}
                </div>
              </div>
            </div>
            <Link href={active.note.href} className="btn btn-secondary btn-sm">
              <span>Read note</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
