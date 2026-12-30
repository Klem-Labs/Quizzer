"use client";

import React, { useMemo, useState } from "react";
import { Flame } from "lucide-react";
import {
  POINTS_PER_CORRECT,
  POINTS_PER_DSA,
  POINTS_PER_INTERVIEW_MAX,
} from "@/lib/scoring";
import { SUBJECT_META } from "@/lib/subjects";
import type { CohortMember, SubjectSlug } from "@/lib/types";
import { MemberProfileModal, type ProfileTimeframe } from "./MemberProfileModal";

interface LeaderboardClientProps {
  members: CohortMember[];
  subjects: SubjectSlug[];
}

export function LeaderboardClient({ members, subjects }: LeaderboardClientProps) {
  const [timeframe, setTimeframe] = useState<ProfileTimeframe>("monthly");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...members].sort((a, b) => b.points[timeframe] - a.points[timeframe]),
    [members, timeframe],
  );
  // Members with equal points share a rank.
  const rankOf = (m: CohortMember) =>
    1 + sorted.filter((other) => other.points[timeframe] > m.points[timeframe]).length;
  const percent = (value: number | null) => (value === null ? "–" : `${value}%`);
  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedId) ?? null,
    [members, selectedId],
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cohort Leaderboard</h1>
          <p className="page-subtitle">
            {POINTS_PER_CORRECT} points per correct answer in your first timed attempt
            at a daily quiz (50% max if taken after the day ends), {POINTS_PER_DSA} per
            DSA problem solved, and up to {POINTS_PER_INTERVIEW_MAX} per completed mock
            interview (2 quizzes). Click any member to view their profile card.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Leaderboard timeframe"
          className="leaderboard-tabs"
        >
          {(
            [
              ["weekly", "This week"],
              ["monthly", "This month"],
              ["allTime", "All time"],
            ] as [ProfileTimeframe, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              role="tab"
              aria-selected={timeframe === val}
              className="btn btn-sm"
              style={{
                background:
                  timeframe === val ? "var(--bg-surface)" : "transparent",
                color:
                  timeframe === val
                    ? "var(--text-primary)"
                    : "var(--text-muted)",
                boxShadow:
                  timeframe === val ? "var(--shadow-card)" : "none",
              }}
              onClick={() => setTimeframe(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 64 }}>Rank</th>
                <th>Member</th>
                <th className="num">Streak</th>
                <th className="num wide-only">Quizzes</th>
                <th className="num">DSA</th>
                <th className="num wide-only">Interviews</th>
                {subjects.map((s) => (
                  <th key={s} className="num wide-only">
                    {SUBJECT_META[s].short} acc.
                  </th>
                ))}
                <th className="num">Points</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <tr key={m.id} data-me={m.isCurrentUser || undefined}>
                  <td className="mono" style={{ fontWeight: 600 }}>
                    #{rankOf(m)}
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="avatar-circle">{m.initials}</span>
                      <span>
                        <button
                          type="button"
                          className="member-name-trigger"
                          onClick={() => setSelectedId(m.id)}
                          aria-label={`View profile card for ${m.name}`}
                        >
                          {m.name}
                        </button>
                        {m.isCurrentUser ? (
                          <span
                            className="badge badge-blue"
                            style={{ marginLeft: 8, height: 20, fontSize: 11 }}
                          >
                            You
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </td>
                  <td className="num">
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Flame size={13} color="var(--warning)" />
                      {m.streak}d
                    </span>
                  </td>
                  <td className="num wide-only">{m.quizzesCompleted}</td>
                  <td className="num">{m.dsaSolved}</td>
                  <td className="num wide-only">{m.interviewsCompleted}</td>
                  {subjects.map((s) => (
                    <td key={s} className="num wide-only">
                      {percent(m.accuracy[s])}
                    </td>
                  ))}
                  <td className="num" style={{ fontWeight: 700 }}>
                    {m.points[timeframe].toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject accuracy summary */}
      <section className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Accuracy by subject</h2>
          <span className="section-meta">Across every submitted quiz</span>
        </div>

        <div className="daily-grid">
          {subjects.map((key) => (
            <div key={key} className="card card-pad">
              <div className="section-title" style={{ marginBottom: 14 }}>
                {SUBJECT_META[key].name}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {sorted.map((m) => (
                  <div key={m.id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                        marginBottom: 4,
                      }}
                    >
                      <button
                        type="button"
                        className="member-name-trigger"
                        style={{
                          fontWeight: m.isCurrentUser ? 600 : 400,
                        }}
                        onClick={() => setSelectedId(m.id)}
                      >
                        {m.name}
                      </button>
                      <span className="mono" style={{ color: "var(--text-muted)" }}>
                        {percent(m.accuracy[key])}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        borderRadius: 999,
                        background: "var(--bg-subtle)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${m.accuracy[key] ?? 0}%`,
                          height: "100%",
                          background: m.isCurrentUser ? SUBJECT_META[key].color : "var(--chart-muted-bar)",
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <MemberProfileModal
        member={selectedMember}
        rank={selectedMember ? rankOf(selectedMember) : null}
        initialTimeframe={timeframe}
        subjects={subjects}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
