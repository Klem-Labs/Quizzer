"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lightbulb,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { DsaVerifyResult } from "@/app/actions/activity";
import { formatDay } from "@/lib/day";
import { useProgress } from "@/lib/progress";
import type { DsaProblem } from "@/lib/types";
import { DifficultyBadge } from "./DifficultyBadge";

interface DsaClientProps {
  day: string;
  problems: DsaProblem[];
  activeSlug?: string;
  leetcodeUsername: string | null;
}

export function DsaClient({ day, problems, activeSlug, leetcodeUsername }: DsaClientProps) {
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [verifying, setVerifying] = useState<"single" | "all" | null>(null);
  const [feedback, setFeedback] = useState<Record<string, DsaVerifyResult>>({});
  const [syncFeedback, setSyncFeedback] = useState<DsaVerifyResult | null>(null);
  const { progress, verifyDsa } = useProgress();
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
  const activeFeedback = feedback[active.slug] ?? null;
  const allSolved = problems.every((p) => progress.solvedDsa.includes(p.slug));

  async function handleVerifyOne(slug: string) {
    if (verifying) return;
    setVerifying("single");
    setSyncFeedback(null);
    try {
      const result = await verifyDsa(slug);
      setFeedback((prev) => ({ ...prev, [slug]: result }));
    } catch {
      setFeedback((prev) => ({
        ...prev,
        [slug]: {
          ok: false,
          code: "ERROR",
          verifiedSlugs: [],
          message: "Could not verify right now. Try again shortly.",
        },
      }));
    } finally {
      setVerifying(null);
    }
  }

  async function handleVerifyAll() {
    if (verifying) return;
    setVerifying("all");
    try {
      const result = await verifyDsa();
      setSyncFeedback(result);
    } catch {
      setSyncFeedback({
        ok: false,
        code: "ERROR",
        verifiedSlugs: [],
        message: "Could not sync with LeetCode right now. Try again shortly.",
      });
    } finally {
      setVerifying(null);
    }
  }

  const needsProfileLink = (res: DsaVerifyResult | null) =>
    res?.code === "NO_USERNAME" || res?.code === "USER_NOT_FOUND";

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily DSA Problems</h1>
          <p className="page-subtitle">
            {isToday ? "Today" : "Scheduled for"} {formatDay(day)} · Solve on LeetCode, then verify
            (checks your 20 most recent accepted submissions)
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {!allSolved ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={verifying !== null}
              onClick={handleVerifyAll}
            >
              {verifying === "all" ? (
                <Loader2 size={14} className="iv-spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              <span>{verifying === "all" ? "Syncing…" : "Sync from LeetCode"}</span>
            </button>
          ) : null}
          <span className="badge badge-blue tabular">
            {problems.filter((p) => progress.solvedDsa.includes(p.slug)).length}/{problems.length}{" "}
            verified
          </span>
        </div>
      </div>

      {!leetcodeUsername ? (
        <div
          className="card card-pad"
          role="status"
          style={{
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            borderColor: "var(--warning)",
            background: "var(--bg-surface)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
            <AlertCircle size={16} color="var(--warning)" />
            <span>Add your LeetCode username so Quizzer can verify your accepted submissions.</span>
          </div>
          <Link href="/profile" className="btn btn-secondary btn-sm">
            Open Profile
          </Link>
        </div>
      ) : null}

      {syncFeedback ? (
        <div
          role={syncFeedback.ok ? "status" : "alert"}
          className="card card-pad"
          style={{
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            fontSize: 14,
            borderColor: syncFeedback.ok ? "var(--success)" : "var(--border)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {syncFeedback.ok ? (
              <CheckCircle2 size={16} color="var(--success)" />
            ) : (
              <AlertCircle size={16} color="var(--warning)" />
            )}
            <span>{syncFeedback.message}</span>
          </div>
          {needsProfileLink(syncFeedback) ? (
            <Link href="/profile" className="btn btn-secondary btn-sm">
              Update username
            </Link>
          ) : null}
        </div>
      ) : null}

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
                    <CheckCircle2 size={12} /> Verified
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

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a href={active.url} target="_blank" rel="noreferrer" className="btn btn-primary">
              Open on LeetCode <ExternalLink size={14} />
            </a>
            {isSolved ? (
              <span className="btn btn-success" aria-label="Verified on LeetCode">
                <CheckCircle2 size={16} />
                <span>Verified on LeetCode</span>
              </span>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={verifying !== null}
                onClick={() => handleVerifyOne(active.slug)}
              >
                {verifying === "single" ? (
                  <Loader2 size={16} className="iv-spin" />
                ) : (
                  <RefreshCw size={16} />
                )}
                <span>{verifying === "single" ? "Checking LeetCode…" : "Verify on LeetCode"}</span>
              </button>
            )}
          </div>

          {activeFeedback && !isSolved ? (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
                fontSize: 13.5,
                color: "var(--text-secondary)",
              }}
            >
              <AlertCircle size={15} color="var(--warning)" />
              <span>{activeFeedback.message}</span>
              {needsProfileLink(activeFeedback) ? (
                <Link href="/profile" className="text-link" style={{ fontWeight: 600 }}>
                  Go to Profile
                </Link>
              ) : null}
            </div>
          ) : activeFeedback && activeFeedback.code === "VERIFIED" ? (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13.5,
                color: "var(--success)",
                fontWeight: 500,
              }}
            >
              <CheckCircle2 size={15} />
              <span>{activeFeedback.message}</span>
            </div>
          ) : leetcodeUsername && !isSolved ? (
            <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-subtle)" }}>
              Checking submissions for{" "}
              <a
                href={`https://leetcode.com/u/${leetcodeUsername}/`}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                @{leetcodeUsername}
              </a>
              . Auto-sync runs nightly at 5:25 AM IST when enabled.
            </p>
          ) : null}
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
