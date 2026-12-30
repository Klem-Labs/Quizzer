"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { HeatmapDay } from "@/lib/types";

interface HeatmapProps {
  days: HeatmapDay[];
  streak: number;
  longestStreak: number;
}

export function Heatmap({ days, streak, longestStreak }: HeatmapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  // Group into 26 weekly columns (7 rows each)
  const weeks = useMemo(() => {
    const out: HeatmapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      out.push(days.slice(i, i + 7));
    }
    return out;
  }, [days]);

  const monthHeaders = useMemo(() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    let lastMonth = -1;
    return weeks.map((week) => {
      const m = new Date(`${week[0].date}T12:00:00Z`).getUTCMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        return months[m];
      }
      return "";
    }).map((label, i, all) =>
      // A month that ends in the first column leaves no room for its label.
      i === 0 && (all[1] || all[2]) ? "" : label,
    );
  }, [weeks]);

  const activeDays = useMemo(
    () => days.filter((d) => d.level > 0).length,
    [days],
  );

  // On narrow screens, auto-scroll right so the latest weeks are visible immediately
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, []);

  const inspected = hoveredDay ?? days[days.length - 1];

  return (
    <div className="card heatmap-card">
      <div className="section-header" style={{ marginBottom: 14 }}>
        <h3 className="section-title">Study Streak Heatmap</h3>
        <span className="section-meta">Last 26 weeks</span>
      </div>

      <div className="heatmap-stats">
        <div>
          <div className="heatmap-stat-value">{streak} {streak === 1 ? "day" : "days"}</div>
          <div className="heatmap-stat-label">Current streak</div>
        </div>
        <div>
          <div className="heatmap-stat-value">{longestStreak} {longestStreak === 1 ? "day" : "days"}</div>
          <div className="heatmap-stat-label">Longest streak</div>
        </div>
        <div>
          <div className="heatmap-stat-value">
            {activeDays} <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-subtle)" }}>/ {days.length}</span>
          </div>
          <div className="heatmap-stat-label">Active days</div>
        </div>
      </div>

      <div ref={scrollRef} className="heatmap-scroll">
        <div style={{ minWidth: 440 }}>
          <div
            className="heatmap-months"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, 13px)`,
              gap: 3,
            }}
          >
            {monthHeaders.map((label, wi) => (
              <span key={wi} style={{ whiteSpace: "nowrap" }}>
                {label}
              </span>
            ))}
          </div>
          <div className="heatmap-body">
            <div className="heatmap-weekdays" aria-hidden="true">
              <span></span>
              <span>M</span>
              <span></span>
              <span>W</span>
              <span></span>
              <span>F</span>
              <span></span>
            </div>
            <div className="heatmap-grid" role="grid" aria-label="Study activity heatmap">
              {weeks.map((week, wi) => (
                <div key={wi} className="heatmap-week" role="row">
                  {week.map((day) => {
                    const interviewPart =
                      day.interviews > 0
                        ? `, ${day.interviews} interview${day.interviews === 1 ? "" : "s"}`
                        : "";
                    const summary = `${day.label}: ${day.quizzes} quiz${day.quizzes === 1 ? "" : "zes"}, ${day.dsa} DSA${interviewPart}, ${day.notes} note${day.notes === 1 ? "" : "s"}, ${day.cards} card${day.cards === 1 ? "" : "s"}`;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        className="heatmap-cell"
                        data-level={day.level}
                        aria-label={summary}
                        title={summary}
                        onMouseEnter={() => setHoveredDay(day)}
                        onFocus={() => setHoveredDay(day)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="heatmap-footer">
        <div className="tabular" style={{ color: "var(--text-secondary)" }}>
          <strong>{inspected.label}:</strong>{" "}
          {inspected.quizzes} quiz{inspected.quizzes === 1 ? "" : "zes"} ·{" "}
          {inspected.dsa} DSA
          {inspected.interviews > 0
            ? ` · ${inspected.interviews} interview${inspected.interviews === 1 ? "" : "s"}`
            : ""}{" "}
          · {inspected.notes} note
          {inspected.notes === 1 ? "" : "s"} · {inspected.cards} card
          {inspected.cards === 1 ? "" : "s"}
        </div>

        <div className="heatmap-legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className="heatmap-legend-box"
              style={{ background: `var(--hm-${lvl})` }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
