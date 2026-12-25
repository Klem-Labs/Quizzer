"use client";

import React, { useMemo, useState } from "react";
import { Flame } from "lucide-react";
import type { CohortMember } from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";

type Timeframe = "weekly" | "monthly" | "allTime";

interface LeaderboardClientProps {
  members: CohortMember[];
}

export function LeaderboardClient({ members }: LeaderboardClientProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>("monthly");
  const { progress } = useLocalProgress();

  const sorted = useMemo(() => {
    const bonusPts =
      progress.todayExtraQuizzes * 45 + progress.todayExtraDsa * 60;
    const bonusStreak =
      progress.todayExtraQuizzes > 0 || progress.todayExtraDsa > 0 ? 1 : 0;

    return members
      .map((m) => {
        const base =
          timeframe === "weekly"
            ? m.weeklyPoints
            : timeframe === "monthly"
              ? m.monthlyPoints
              : m.allTimePoints;
        return {
          ...m,
          points: m.isCurrentUser ? base + bonusPts : base,
          displayStreak: m.isCurrentUser ? m.streak + bonusStreak : m.streak,
          displayQuizzes: m.isCurrentUser
            ? m.quizzesCompleted + progress.todayExtraQuizzes
            : m.quizzesCompleted,
          displayDsa: m.isCurrentUser
            ? m.dsaSolved + progress.todayExtraDsa
            : m.dsaSolved,
        };
      })
      .sort((a, b) => b.points - a.points);
  }, [members, timeframe, progress]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cohort Leaderboard</h1>
          <p className="page-subtitle">
            Synthetic sample standings for preview · Live Neon scoring is not
            wired yet
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Leaderboard timeframe"
          style={{
            display: "inline-flex",
            padding: 3,
            borderRadius: "var(--radius-md)",
            background: "var(--bg-subtle)",
            border: "1px solid var(--border)",
          }}
        >
          {(
            [
              ["weekly", "This week"],
              ["monthly", "This month"],
              ["allTime", "All time"],
            ] as [Timeframe, string][]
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
                <th className="num">Quizzes</th>
                <th className="num">DSA</th>
                <th className="num">OS Acc.</th>
                <th className="num">DBMS Acc.</th>
                <th className="num">Points</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((m, idx) => (
                <tr key={m.id} data-me={m.isCurrentUser ? "true" : undefined}>
                  <td className="mono" style={{ fontWeight: 600 }}>
                    #{idx + 1}
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="avatar-circle">{m.initials}</span>
                      <span>
                        {m.name}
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
                      <Flame size={13} color="#D97706" />
                      {m.displayStreak}d
                    </span>
                  </td>
                  <td className="num">{m.displayQuizzes}</td>
                  <td className="num">{m.displayDsa}</td>
                  <td className="num">{m.osAccuracy}%</td>
                  <td className="num">{m.dbmsAccuracy}%</td>
                  <td className="num" style={{ fontWeight: 700 }}>
                    {m.points.toLocaleString()}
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
          <h2 className="section-title">Cohort Subject Comparison</h2>
          <span className="section-meta">Synthetic accuracy averages</span>
        </div>

        <div className="daily-grid">
          {(
            [
              ["Operating Systems", "osAccuracy", "#2563EB"],
              ["DBMS", "dbmsAccuracy", "#059669"],
            ] as const
          ).map(([label, key, color]) => (
            <div key={key} className="card card-pad">
              <div className="section-title" style={{ marginBottom: 14 }}>
                {label}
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
                      <span
                        style={{
                          fontWeight: m.isCurrentUser ? 600 : 400,
                        }}
                      >
                        {m.name}
                      </span>
                      <span className="mono" style={{ color: "var(--text-muted)" }}>
                        {m[key]}%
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
                          width: `${m[key]}%`,
                          height: "100%",
                          background: m.isCurrentUser ? color : "#94A3B8",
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
    </div>
  );
}
