"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Lightbulb,
} from "lucide-react";
import type { DsaChallenge } from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";

interface DsaClientProps {
  challenges: DsaChallenge[];
}

function renderPromptText(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.9em",
            background: "var(--bg-subtle)",
            padding: "1.5px 5px",
            borderRadius: 5,
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function DsaClient({ challenges }: DsaClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("problem");
  const activeId = challenges.some((c) => c.id === initialParam)
    ? (initialParam as string)
    : challenges[0]?.id;
  const setActiveId = (id: string) => {
    router.replace(`/dsa?problem=${id}`, { scroll: false });
  };
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const { progress, toggleDsaSolved } = useLocalProgress();

  const active = challenges.find((c) => c.id === activeId) ?? challenges[0];
  const isSolved = progress.solvedDsa.includes(active.id);
  const hintCount = revealedHints[active.id] ?? 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily DSA Challenges</h1>
          <p className="page-subtitle">
            Two daily practice prompts paired with core CS notes · Sample prompts
            (DSA notes are not in Git yet)
          </p>
        </div>
        <span className="badge badge-blue tabular">
          {progress.solvedDsa.filter((id) => challenges.some((c) => c.id === id)).length}
          /{challenges.length} solved today
        </span>
      </div>

      {/* Selector tabs */}
      <div className="daily-grid" style={{ marginBottom: 20 }}>
        {challenges.map((c, idx) => {
          const solved = progress.solvedDsa.includes(c.id);
          const selected = c.id === active.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveId(c.id)}
              className="card card-pad"
              style={{
                textAlign: "left",
                cursor: "pointer",
                borderColor: selected ? "var(--accent)" : "var(--border)",
                background: selected ? "var(--bg-accent-soft)" : "var(--bg-surface)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span className="mono" style={{ fontSize: 12, color: "var(--text-subtle)" }}>
                  Problem {idx + 1} · {c.difficulty} · {c.estimatedMinutes} min
                </span>
                {solved ? (
                  <span className="badge badge-green">
                    <CheckCircle2 size={12} /> Solved
                  </span>
                ) : (
                  <span className="badge">Pending</span>
                )}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                }}
              >
                {c.title}
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontSize: 13.5,
                  color: "var(--text-secondary)",
                }}
              >
                {c.summary}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active problem sheet */}
      <div
        className="card"
        style={{ padding: "26px 28px", display: "flex", flexDirection: "column", gap: 22 }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
              <span className="badge badge-amber">{active.difficulty}</span>
              <span className="badge tabular">
                <Clock size={12} /> {active.estimatedMinutes} min
              </span>
              {active.patterns.map((p) => (
                <span key={p} className="badge">
                  {p}
                </span>
              ))}
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {active.title}
            </h2>
          </div>

          <button
            type="button"
            className={isSolved ? "btn btn-success" : "btn btn-primary"}
            onClick={() => toggleDsaSolved(active.id)}
          >
            {isSolved ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            <span>{isSolved ? "Marked solved" : "Mark as solved"}</span>
          </button>
        </div>

        <p
          style={{
            margin: 0,
            fontSize: 15,
            lineHeight: 1.65,
            color: "var(--text-secondary)",
            maxWidth: "74ch",
          }}
        >
          {renderPromptText(active.prompt)}
        </p>

        {/* Example block */}
        <div>
          <h3 className="section-title" style={{ marginBottom: 10 }}>
            Example
          </h3>
          {active.examples.map((ex, i) => (
            <div
              key={i}
              style={{
                background: "var(--bg-canvas)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "14px 16px",
                fontSize: 13.5,
              }}
            >
              <div className="mono" style={{ color: "var(--text-primary)", marginBottom: 6 }}>
                <strong>Input:</strong> {ex.input}
              </div>
              <div className="mono" style={{ color: "var(--success-text)", marginBottom: 6 }}>
                <strong>Output:</strong> {ex.output}
              </div>
              <div style={{ color: "var(--text-muted)" }}>{ex.explanation}</div>
            </div>
          ))}
        </div>

        {/* Constraints + Complexity side by side */}
        <div className="daily-grid">
          <div>
            <h3 className="section-title" style={{ marginBottom: 8 }}>
              Constraints
            </h3>
            <ul
              style={{
                margin: 0,
                paddingLeft: 20,
                fontSize: 14,
                color: "var(--text-secondary)",
                lineHeight: 1.7,
              }}
            >
              {active.constraints.map((con) => (
                <li key={con} className="mono" style={{ fontSize: 13 }}>
                  {con}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="section-title" style={{ marginBottom: 8 }}>
              Target Complexity
            </h3>
            <div className="md-table-wrap" style={{ margin: 0 }}>
              <table className="md-table">
                <thead>
                  <tr>
                    <th>Approach</th>
                    <th>Time</th>
                    <th>Space</th>
                  </tr>
                </thead>
                <tbody>
                  {active.complexity.map((row) => (
                    <tr key={row.approach}>
                      <td>{row.approach}</td>
                      <td className="mono">{row.time}</td>
                      <td className="mono">{row.space}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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
              <Lightbulb size={16} color="#D97706" />
              Hints ({hintCount}/{active.hints.length})
            </h3>
            <div style={{ display: "flex", gap: 8 }}>
              {hintCount > 0 ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setRevealedHints((prev) => ({ ...prev, [active.id]: 0 }))
                  }
                >
                  <ChevronUp size={14} /> Hide
                </button>
              ) : null}
              {hintCount < active.hints.length ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setRevealedHints((prev) => ({
                      ...prev,
                      [active.id]: hintCount + 1,
                    }))
                  }
                >
                  <ChevronDown size={14} /> Reveal hint {hintCount + 1}
                </button>
              ) : null}
            </div>
          </div>

          {hintCount === 0 ? (
            <div
              style={{
                fontSize: 13.5,
                color: "var(--text-subtle)",
                padding: "12px 14px",
                borderRadius: "var(--radius-md)",
                border: "1px dashed var(--border-strong)",
              }}
            >
              Try sketching the approach first. Reveal hints one at a time if stuck.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {active.hints.slice(0, hintCount).map((hint, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "11px 14px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--warning-bg)",
                    border: "1px solid var(--warning-border)",
                    color: "#78350F",
                    fontSize: 14,
                  }}
                >
                  <strong>Hint {idx + 1}:</strong> {hint}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Paired CS note link */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "14px 16px",
            borderRadius: "var(--radius-md)",
            background: "var(--bg-canvas)",
            border: "1px solid var(--border)",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BookOpen size={17} color="#2563EB" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                Paired Core CS Note: {active.pairedNoteTitle}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--text-subtle)" }}>
                {active.pairedTopicLabel}
              </div>
            </div>
          </div>
          <Link href={active.pairedNoteHref} className="btn btn-secondary btn-sm">
            <span>Read note</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
