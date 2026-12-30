"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Printer,
  Share2,
} from "lucide-react";
import {
  decisionLabel,
  interviewTypeLabel,
  type InterviewReport,
  type InterviewType,
} from "@/lib/interview/schemas";
import { formatDuration, formatReportMarkdown } from "@/lib/interview/telemetry";
import { POINTS_PER_INTERVIEW_MAX, interviewPoints } from "@/lib/scoring";

interface InterviewReportViewProps {
  sessionId?: string;
  roleTitle: string;
  level: string;
  interviewType: InterviewType;
  persona: string;
  targetMinutes: number;
  completedAt: string;
  report: InterviewReport;
  initialShareSlug?: string | null;
  readOnly?: boolean;
  includeBrief?: boolean;
  resumeSummary?: string | null;
  jobDescription?: string | null;
}

function tierForScore(score: number): "strong" | "good" | "mid" | "low" {
  if (score >= 7.5) return "strong";
  if (score >= 6) return "good";
  if (score >= 4.5) return "mid";
  return "low";
}

function badgeClassForReadiness(readiness: InterviewReport["hireReadiness"]): string {
  switch (readiness) {
    case "Strong Hire":
    case "Hire":
      return "badge badge-green";
    case "Borderline":
      return "badge badge-amber";
    case "Needs Practice":
      return "badge badge-red";
  }
}

export function InterviewReportView({
  sessionId,
  roleTitle,
  level,
  interviewType,
  persona,
  targetMinutes,
  completedAt,
  report,
  initialShareSlug = null,
  readOnly = false,
  includeBrief = false,
  resumeSummary = null,
  jobDescription = null,
}: InterviewReportViewProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(
    report.questionReviews.length > 0 ? 0 : null,
  );
  const [shareSlug, setShareSlug] = useState<string | null>(initialShareSlug);
  const [shareIncludeBrief, setShareIncludeBrief] = useState(includeBrief);
  const [sharing, setSharing] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(completedAt));

  const copyShareLink = async () => {
    if (!sessionId) return;
    setSharing(true);
    try {
      const res = await fetch("/api/interview/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, includeBrief: shareIncludeBrief }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        slug?: string;
        path?: string;
        error?: string;
      };
      if (!res.ok || !data.path) {
        showToast(data.error ?? "Could not create share link.");
        return;
      }
      setShareSlug(data.slug ?? null);
      const url = `${window.location.origin}${data.path}`;
      await navigator.clipboard.writeText(url).catch(() => undefined);
      showToast(
        shareIncludeBrief
          ? "Share link copied (includes brief summary)."
          : "Sanitized share link copied (resume/JD omitted).",
      );
    } catch {
      showToast("Network error while creating share link.");
    } finally {
      setSharing(false);
    }
  };

  const copyMarkdown = async () => {
    const md = formatReportMarkdown({
      roleTitle,
      level,
      interviewType,
      persona,
      completedAt: formattedDate,
      report,
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      showToast("Markdown summary copied to clipboard.");
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      showToast("Could not access clipboard. Try Download JSON instead.");
    }
  };

  const downloadJson = () => {
    const payload = {
      roleTitle,
      level,
      interviewType,
      persona,
      targetMinutes,
      completedAt,
      report,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = roleTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    a.download = `quizzer-interview-${safeName || "report"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded JSON report.");
  };

  const fillerEntries = Object.entries(report.deliverySummary.fillerCounts).sort(
    (a, b) => b[1] - a[1],
  );

  return (
    <div className="page-container">
      {!readOnly ? (
        <div className="iv-no-print" style={{ marginBottom: 14 }}>
          <Link href="/interview" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> All interviews
          </Link>
        </div>
      ) : (
        <div className="iv-no-print" style={{ marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <span className="badge badge-blue">Shared read-only report</span>
          <Link href="/interview" className="btn btn-secondary btn-sm">
            Open Quizzer
          </Link>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">{roleTitle}</h1>
          <p className="page-subtitle tabular">
            {level} · {interviewTypeLabel(interviewType)} · {persona} · {formattedDate} ·{" "}
            {targetMinutes} min round
          </p>
        </div>

        {!readOnly ? (
          <div className="iv-no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={sharing}
              onClick={copyShareLink}
            >
              <Share2 size={14} />
              {sharing ? "Creating link…" : shareSlug ? "Copy share link" : "Share report"}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={copyMarkdown}>
              {copiedMd ? <Check size={14} /> : <Copy size={14} />}
              {copiedMd ? "Copied" : "Copy Markdown"}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={downloadJson}>
              <Download size={14} />
              JSON
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              Print / PDF
            </button>
          </div>
        ) : (
          <div className="iv-no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              Print / PDF
            </button>
          </div>
        )}
      </div>

      {!readOnly ? (
        <div
          className="iv-no-print"
          style={{
            marginBottom: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
            fontSize: 13,
            color: "var(--text-muted)",
          }}
        >
          <label style={{ display: "inline-flex", alignItems: "center", gap: 7, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={shareIncludeBrief}
              onChange={(e) => setShareIncludeBrief(e.target.checked)}
              style={{ accentColor: "var(--accent)" }}
            />
            Include redacted role/resume summary in shared link (omitted by default)
          </label>
          <span className="mono" style={{ fontSize: 12 }}>
            {report.generatedBy.provider} · {report.generatedBy.reportModel}
          </span>
        </div>
      ) : null}

      <div className="iv-report-grid">
        <section className="card card-pad form-stack">
          <div className="iv-score-hero">
            <div className="iv-score-badge" aria-label={`Overall score ${report.overallScore.toFixed(1)} out of 10`}>
              <span className="iv-score-num">{report.overallScore.toFixed(1)}</span>
              <span className="iv-score-denom">/ 10</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className={badgeClassForReadiness(report.hireReadiness)}>
                  {report.hireReadiness}
                </span>
                <span className="badge badge-blue tabular">
                  {interviewPoints(report.overallScore)}/{POINTS_PER_INTERVIEW_MAX} leaderboard pts
                </span>
              </div>
              <h2 className="section-title" style={{ marginTop: 10 }}>
                Executive summary
              </h2>
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: 14.5,
                  lineHeight: 1.6,
                  color: "var(--text-secondary)",
                }}
              >
                {report.executiveSummary}
              </p>
            </div>
          </div>
        </section>

        <section className="card card-pad form-stack">
          <div>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Top strengths
            </h2>
            <ul className="plain-list">
              {report.topStrengths.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Priority growth areas
            </h2>
            <ul className="plain-list">
              {report.priorityGrowthAreas.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="dashboard-section card card-pad">
        <div className="section-header" style={{ marginBottom: 6 }}>
          <h2 className="section-title">Rubric breakdown</h2>
          <span className="section-meta">Weighted across 6 criteria (0–10)</span>
        </div>
        <div className="iv-rubric-list">
          {report.criteria.map((c) => (
            <div key={c.key} className="iv-rubric-row">
              <div className="iv-rubric-head">
                <span style={{ fontWeight: 600, fontSize: 14.5, color: "var(--text-primary)" }}>
                  {c.label}{" "}
                  <span style={{ fontWeight: 400, fontSize: 12.5, color: "var(--text-subtle)" }}>
                    ({c.weight}%)
                  </span>
                </span>
                <span className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>
                  {c.score.toFixed(1)} / 10
                </span>
              </div>
              <div className="iv-bar-track" role="progressbar" aria-valuenow={c.score} aria-valuemin={0} aria-valuemax={10} aria-label={c.label}>
                <div
                  className="iv-bar-fill"
                  data-tier={tierForScore(c.score)}
                  style={{ width: `${Math.max(4, Math.min(100, c.score * 10))}%` }}
                />
              </div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "var(--text-secondary)" }}>
                {c.rationale}
              </p>
              {c.evidenceQuotes.length > 0 ? (
                <div style={{ marginTop: 6 }}>
                  {c.evidenceQuotes.map((q, qi) => (
                    <blockquote key={qi} className="iv-quote">
                      &ldquo;{q}&rdquo;
                    </blockquote>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-section card card-pad form-stack">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h2 className="section-title">Delivery &amp; communication metrics</h2>
          <span className="section-meta">Measured objectively from your answers</span>
        </div>

        <div className="iv-metrics-grid">
          <div className="iv-metric-cell">
            <div className="iv-metric-value">
              {report.deliverySummary.avgWpm > 0 ? `${report.deliverySummary.avgWpm}` : "—"}
            </div>
            <div className="iv-metric-label">Avg WPM</div>
          </div>
          <div className="iv-metric-cell">
            <div className="iv-metric-value">
              {formatDuration(report.deliverySummary.totalDurationSec)}
            </div>
            <div className="iv-metric-label">Speaking time</div>
          </div>
          <div className="iv-metric-cell">
            <div className="iv-metric-value">
              {formatDuration(report.deliverySummary.avgTurnDurationSec)}
            </div>
            <div className="iv-metric-label">Avg turn length</div>
          </div>
          <div className="iv-metric-cell">
            <div className="iv-metric-value">{report.deliverySummary.totalFillers}</div>
            <div className="iv-metric-label">Filler words</div>
          </div>
        </div>

        {fillerEntries.length > 0 ? (
          <div className="chip-row" style={{ marginTop: 0 }}>
            {fillerEntries.map(([word, count]) => (
              <span key={word} className="badge mono">
                {word}: {count}
              </span>
            ))}
          </div>
        ) : null}

        <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.55 }}>
          {report.deliverySummary.coachingNote}
        </p>
      </section>

      {report.questionReviews.length > 0 ? (
        <section className="dashboard-section card card-pad">
          <div className="section-header" style={{ marginBottom: 4 }}>
            <h2 className="section-title">Question-by-question review</h2>
            <span className="section-meta tabular">
              {report.questionReviews.length} exchanges
            </span>
          </div>
          <div>
            {report.questionReviews.map((item, idx) => {
              const open = expandedIdx === idx;
              return (
                <div key={`${item.turnIndex}-${idx}`} className="iv-qa-item">
                  <button
                    type="button"
                    className="iv-qa-trigger"
                    aria-expanded={open}
                    onClick={() => setExpandedIdx(open ? null : idx)}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                        <span className="badge badge-blue">{decisionLabel(item.decision)}</span>
                        {item.topic ? <span className="badge">{item.topic}</span> : null}
                      </div>
                      <div style={{ fontSize: 14.5, fontWeight: 600, color: "var(--text-primary)" }}>
                        {item.question}
                      </div>
                    </div>
                    {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {open ? (
                    <div className="iv-qa-body">
                      {item.answerExcerpt ? (
                        <div className="iv-qa-panel">
                          <span className="iv-caption-label">Your answer</span>
                          {item.answerExcerpt}
                        </div>
                      ) : null}
                      <div className="iv-form-grid">
                        <div className="iv-qa-panel">
                          <span className="iv-caption-label">What went well</span>
                          {item.wentWell}
                        </div>
                        <div className="iv-qa-panel">
                          <span className="iv-caption-label">What was missing</span>
                          {item.missing}
                        </div>
                      </div>
                      <div className="iv-qa-panel">
                        <span className="iv-caption-label">Stronger sample answer</span>
                        {item.strongerAnswer}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {report.studyPlan.length > 0 ? (
        <section className="dashboard-section card card-pad">
          <div className="section-header" style={{ marginBottom: 4 }}>
            <h2 className="section-title">Actionable study plan</h2>
            <span className="section-meta">Linked to verified Quizzer study notes</span>
          </div>
          <div>
            {report.studyPlan.map((step, i) => (
              <div key={i} className="iv-study-row">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span
                      className={
                        step.priority === "high"
                          ? "badge badge-red"
                          : step.priority === "medium"
                            ? "badge badge-amber"
                            : "badge"
                      }
                    >
                      {step.priority}
                    </span>
                    <strong style={{ fontSize: 14.5, color: "var(--text-primary)" }}>
                      {step.topic}
                    </strong>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                    {step.action}
                  </p>
                  {step.drillPrompt ? (
                    <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--text-muted)" }}>
                      Drill prompt: {step.drillPrompt}
                    </p>
                  ) : null}
                </div>
                {step.noteHref && step.noteTitle ? (
                  <Link href={step.noteHref} className="note-chip">
                    <BookOpen size={13} />
                    {step.noteTitle}
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {includeBrief && (jobDescription || resumeSummary) ? (
        <section className="dashboard-section card card-pad form-stack">
          <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FileText size={16} /> Included role brief
          </h2>
          {jobDescription ? (
            <div>
              <div className="form-label" style={{ marginBottom: 4 }}>
                Job description / skills
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>
                {jobDescription}
              </p>
            </div>
          ) : null}
          {resumeSummary ? (
            <div>
              <div className="form-label" style={{ marginBottom: 4 }}>
                Redacted resume summary
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>
                {resumeSummary}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      {toast ? (
        <div className="iv-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
