"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  Flame,
  Layers,
  Mic,
  X,
} from "lucide-react";
import { interviewTypeLabel } from "@/lib/interview/schemas";
import { POINTS_PER_DSA, POINTS_PER_INTERVIEW_MAX } from "@/lib/scoring";
import { QUIZ_SUBJECT_SLUGS, SUBJECT_META } from "@/lib/subjects";
import type { CohortMember, SubjectSlug } from "@/lib/types";

export type ProfileTimeframe = "weekly" | "monthly" | "allTime";

interface MemberProfileModalProps {
  member: CohortMember | null;
  rank?: number | null;
  initialTimeframe?: ProfileTimeframe;
  subjects?: SubjectSlug[];
  onClose: () => void;
}

const TIMEFRAME_LABELS: Record<ProfileTimeframe, string> = {
  weekly: "This week",
  monthly: "This month",
  allTime: "All time",
};

export function MemberProfileModal({
  member,
  rank = null,
  initialTimeframe = "monthly",
  subjects = QUIZ_SUBJECT_SLUGS,
  onClose,
}: MemberProfileModalProps) {
  if (!member) return null;

  return (
    <MemberProfileDialog
      key={`${member.id}:${initialTimeframe}`}
      member={member}
      rank={rank}
      initialTimeframe={initialTimeframe}
      subjects={subjects}
      onClose={onClose}
    />
  );
}

function MemberProfileDialog({
  member,
  rank = null,
  initialTimeframe = "monthly",
  subjects = QUIZ_SUBJECT_SLUGS,
  onClose,
}: Omit<MemberProfileModalProps, "member"> & { member: CohortMember }) {
  const [timeframe, setTimeframe] = useState<ProfileTimeframe>(initialTimeframe);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastFocusedRef.current?.focus?.();
    };
  }, [onClose]);

  const totalPoints = member.points[timeframe];
  const breakdown = member.pointsBreakdown[timeframe];
  const percent = (value: number | null) => (value === null ? "–" : `${value}%`);
  const formatScore = (value: number | null) => (value === null ? "–" : `${value.toFixed(1)}/10`);

  const interviewTotalPoints = member.pointsBreakdown.allTime.interviews;
  const interviewMaxPossible = member.interviewsCompleted * POINTS_PER_INTERVIEW_MAX;

  return (
    <div
      className="profile-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-profile-title"
      onClick={onClose}
    >
      <div
        className="profile-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="profile-modal-head">
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <span className="avatar-circle profile-modal-avatar" aria-hidden="true">
              {member.initials}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <h2 id="member-profile-title" className="profile-modal-name">
                  {member.name}
                </h2>
                {member.isCurrentUser ? (
                  <span className="badge badge-blue" style={{ height: 20, fontSize: 11 }}>
                    You
                  </span>
                ) : null}
                {rank !== null && timeframe === initialTimeframe ? (
                  <span className="badge mono" style={{ height: 20, fontSize: 11 }}>
                    #{rank}
                  </span>
                ) : null}
              </div>

              <div className="profile-modal-lc">
                {member.leetcodeUsername ? (
                  <a
                    href={`https://leetcode.com/u/${member.leetcodeUsername}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link profile-lc-link"
                  >
                    <Code2 size={13} aria-hidden="true" />
                    <span className="mono">@{member.leetcodeUsername}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : (
                  <span style={{ color: "var(--text-subtle)" }}>
                    LeetCode username not set
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            aria-label="Close profile card"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="profile-modal-body">
          {/* Points breakdown */}
          <section className="profile-section" aria-label="Points summary">
            <div className="profile-section-head">
              <h3 className="profile-section-title">Points</h3>
              <div
                role="tablist"
                aria-label="Profile points timeframe"
                className="leaderboard-tabs"
              >
                {(["weekly", "monthly", "allTime"] as ProfileTimeframe[]).map((val) => (
                  <button
                    key={val}
                    type="button"
                    role="tab"
                    aria-selected={timeframe === val}
                    className="btn btn-sm"
                    style={{
                      height: 28,
                      padding: "0 10px",
                      fontSize: 12,
                      background: timeframe === val ? "var(--bg-surface)" : "transparent",
                      color: timeframe === val ? "var(--text-primary)" : "var(--text-muted)",
                      boxShadow: timeframe === val ? "var(--shadow-card)" : "none",
                    }}
                    onClick={() => setTimeframe(val)}
                  >
                    {TIMEFRAME_LABELS[val]}
                  </button>
                ))}
              </div>
            </div>

            <div className="profile-points-summary">
              <div className="profile-points-total tabular">
                <span className="profile-points-value">
                  {totalPoints.toLocaleString("en-IN")}
                </span>
                <span className="profile-points-unit">pts</span>
              </div>
              <div className="profile-points-chips tabular">
                <span className="profile-pts-chip">
                  <span>Quizzes</span>
                  <strong>{breakdown.quizzes.toLocaleString("en-IN")}</strong>
                </span>
                <span className="profile-pts-chip">
                  <span>DSA</span>
                  <strong>{breakdown.dsa.toLocaleString("en-IN")}</strong>
                </span>
                <span className="profile-pts-chip">
                  <span>Interviews</span>
                  <strong>{breakdown.interviews.toLocaleString("en-IN")}</strong>
                </span>
              </div>
            </div>
          </section>

          {/* Activity stats */}
          <section className="profile-section" aria-label="Study activity stats">
            <h3 className="profile-section-title" style={{ marginBottom: 10 }}>
              Activity
            </h3>
            <div className="profile-stat-grid">
              <div className="profile-stat-tile">
                <div className="profile-stat-label">
                  <CheckCircle2 size={13} color="var(--accent)" aria-hidden="true" />
                  <span>Quizzes</span>
                </div>
                <div className="profile-stat-value tabular">{member.quizzesCompleted}</div>
                <div className="profile-stat-sub tabular">
                  {member.questionsTotal === 0
                    ? "No questions yet"
                    : `${member.questionsCorrect.toLocaleString("en-IN")}/${member.questionsTotal.toLocaleString("en-IN")} Qs · ${member.overallAccuracy}%`}
                </div>
              </div>

              <div className="profile-stat-tile">
                <div className="profile-stat-label">
                  <Code2 size={13} color="var(--success)" aria-hidden="true" />
                  <span>DSA solved</span>
                </div>
                <div className="profile-stat-value tabular">{member.dsaSolved}</div>
                <div className="profile-stat-sub tabular">{POINTS_PER_DSA} pts each</div>
              </div>

              <div className="profile-stat-tile">
                <div className="profile-stat-label">
                  <Flame size={13} color="var(--warning)" aria-hidden="true" />
                  <span>Streak</span>
                </div>
                <div className="profile-stat-value tabular">{member.streak}d</div>
                <div className="profile-stat-sub tabular">Best {member.longestStreak}d</div>
              </div>

              <div className="profile-stat-tile">
                <div className="profile-stat-label">
                  <Mic size={13} color="var(--teal-text)" aria-hidden="true" />
                  <span>Interviews</span>
                </div>
                <div className="profile-stat-value tabular">{member.interviewsCompleted}</div>
                <div className="profile-stat-sub tabular">
                  {member.interviewsStarted} started
                </div>
              </div>

              <div className="profile-stat-tile">
                <div className="profile-stat-label">
                  <BookOpen size={13} color="var(--text-muted)" aria-hidden="true" />
                  <span>Notes read</span>
                </div>
                <div className="profile-stat-value tabular">{member.notesRead}</div>
                <div className="profile-stat-sub">Unique notes</div>
              </div>

              <div className="profile-stat-tile">
                <div className="profile-stat-label">
                  <Layers size={13} color="var(--text-muted)" aria-hidden="true" />
                  <span>Cards reviewed</span>
                </div>
                <div className="profile-stat-value tabular">{member.cardsReviewed}</div>
                <div className="profile-stat-sub">Unique cards</div>
              </div>
            </div>
          </section>

          {/* Subject accuracy */}
          <section className="profile-section" aria-label="Accuracy by subject">
            <h3 className="profile-section-title" style={{ marginBottom: 10 }}>
              Subject accuracy
            </h3>
            <div className="profile-accuracy-list">
              {subjects.map((key) => {
                const value = member.accuracy[key];
                return (
                  <div key={key}>
                    <div className="profile-accuracy-row">
                      <span>{SUBJECT_META[key].name}</span>
                      <span className="mono" style={{ color: "var(--text-muted)" }}>
                        {percent(value)}
                      </span>
                    </div>
                    <div className="profile-accuracy-track">
                      <div
                        className="profile-accuracy-fill"
                        style={{
                          width: `${value ?? 0}%`,
                          background: SUBJECT_META[key].color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Mock Interviews */}
          <section className="profile-section" aria-label="Mock interviews">
            <div className="profile-section-head" style={{ marginBottom: 10 }}>
              <h3 className="profile-section-title">Mock interviews</h3>
              <span className="profile-section-meta tabular">
                Max {POINTS_PER_INTERVIEW_MAX} pts each
              </span>
            </div>

            <div className="profile-interview-meta tabular">
              <span>
                Started <strong>{member.interviewsStarted}</strong>
              </span>
              <span>
                Completed <strong>{member.interviewsCompleted}</strong>
              </span>
              {member.interviewsInProgress > 0 ? (
                <span>
                  In progress <strong>{member.interviewsInProgress}</strong>
                </span>
              ) : null}
              {member.interviewsAbandoned > 0 ? (
                <span>
                  Ended early <strong>{member.interviewsAbandoned}</strong>
                </span>
              ) : null}
              {member.interviewsCompleted > 0 ? (
                <>
                  <span>
                    Avg <strong>{formatScore(member.interviewAvgScore)}</strong>
                  </span>
                  <span>
                    Best <strong>{formatScore(member.interviewBestScore)}</strong>
                  </span>
                  <span>
                    Marks{" "}
                    <strong>
                      {interviewTotalPoints.toLocaleString("en-IN")}/
                      {interviewMaxPossible.toLocaleString("en-IN")}
                    </strong>
                  </span>
                </>
              ) : null}
            </div>

            {member.completedInterviews.length === 0 ? (
              <p className="profile-empty-note">
                No completed interviews yet.
              </p>
            ) : (
              <div className="profile-interview-list">
                {member.completedInterviews.map((iv) => (
                  <div key={iv.id} className="profile-interview-row">
                    <div style={{ minWidth: 0 }}>
                      <div className="profile-interview-role">{iv.roleTitle}</div>
                      <div className="profile-interview-type">
                        {interviewTypeLabel(iv.interviewType)}
                      </div>
                    </div>
                    <div className="profile-interview-scores tabular">
                      <span className="badge badge-green">
                        {iv.overallScore.toFixed(1)}/10
                      </span>
                      <span className="mono profile-interview-pts">
                        {iv.points}/{POINTS_PER_INTERVIEW_MAX} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
