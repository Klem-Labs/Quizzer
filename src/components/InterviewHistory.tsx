"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Trash2 } from "lucide-react";
import type { InterviewListItem } from "@/lib/interview/store";
import { interviewTypeLabel, type InterviewType } from "@/lib/interview/schemas";
import { POINTS_PER_INTERVIEW_MAX, interviewPoints } from "@/lib/scoring";

interface InterviewHistoryProps {
  initialSessions: InterviewListItem[];
}

const FILTER_OPTIONS: { value: "all" | InterviewType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "technical", label: "Technical" },
  { value: "dsa", label: "DSA" },
  { value: "system_design", label: "System Design" },
  { value: "behavioral", label: "Behavioral" },
  { value: "mixed", label: "Mixed" },
];

export function InterviewHistory({ initialSessions }: InterviewHistoryProps) {
  const [sessions, setSessions] = useState(initialSessions);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | InterviewType>("all");
  const [pendingDelete, setPendingDelete] = useState<InterviewListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sessions.filter((s) => {
      if (typeFilter !== "all" && s.interviewType !== typeFilter) return false;
      if (!q) return true;
      return (
        s.roleTitle.toLowerCase().includes(q) ||
        s.level.toLowerCase().includes(q) ||
        s.persona.toLowerCase().includes(q)
      );
    });
  }, [sessions, query, typeFilter]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/interview/sessions/${pendingDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(data.error ?? "Could not delete interview.");
        setDeleting(false);
        return;
      }
      setSessions((prev) => prev.filter((s) => s.id !== pendingDelete.id));
      setPendingDelete(null);
      showToast("Interview deleted.");
    } catch {
      showToast("Network error while deleting interview.");
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));

  if (sessions.length === 0) {
    return (
      <div className="card card-pad">
        <p style={{ margin: 0, fontSize: 14, color: "var(--text-muted)" }}>
          No interviews yet. Start a spoken mock interview above, or practise quick verbal recall
          with{" "}
          <Link href="/revision" className="text-link">
            interview oral cards
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="iv-toolbar">
        <div className="iv-search-wrap">
          <Search size={15} className="iv-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="form-input iv-search-input"
            placeholder="Search role or level…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search past interviews"
          />
        </div>
        <div className="iv-preset-row" role="group" aria-label="Filter by interview focus">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className="iv-chip-btn"
              data-active={typeFilter === opt.value}
              onClick={() => setTypeFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="card-pad" style={{ fontSize: 14, color: "var(--text-muted)" }}>
            No saved interviews match your current filter.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Focus</th>
                  <th>Date</th>
                  <th className="num">Overall</th>
                  <th className="num">Marks</th>
                  <th className="num">Tech</th>
                  <th className="num">Comm</th>
                  <th>Status</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                        {s.roleTitle}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--text-subtle)" }}>{s.level}</div>
                    </td>
                    <td>{interviewTypeLabel(s.interviewType)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDate(s.createdAt)}</td>
                    <td className="num">
                      {s.overallScore !== null ? `${s.overallScore.toFixed(1)}/10` : "—"}
                    </td>
                    <td className="num">
                      {s.status === "COMPLETED" && s.overallScore !== null
                        ? `${interviewPoints(s.overallScore)}/${POINTS_PER_INTERVIEW_MAX}`
                        : "—"}
                    </td>
                    <td className="num">
                      {s.technicalScore !== null ? s.technicalScore.toFixed(1) : "—"}
                    </td>
                    <td className="num">
                      {s.communicationScore !== null ? s.communicationScore.toFixed(1) : "—"}
                    </td>
                    <td>
                      {s.status === "COMPLETED" ? (
                        <span className="badge badge-green">Completed</span>
                      ) : s.status === "ACTIVE" ? (
                        <span className="badge badge-amber">In progress</span>
                      ) : (
                        <span className="badge">Ended early</span>
                      )}
                    </td>
                    <td className="num">
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          justifyContent: "flex-end",
                        }}
                      >
                        {s.status === "COMPLETED" ? (
                          <Link
                            href={`/interview/report/${s.id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            Report <ArrowRight size={13} />
                          </Link>
                        ) : (
                          <Link
                            href={`/interview/session/${s.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            Resume <ArrowRight size={13} />
                          </Link>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 32, height: 32 }}
                          aria-label={`Delete interview ${s.roleTitle}`}
                          onClick={() => setPendingDelete(s)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pendingDelete ? (
        <div
          className="iv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iv-delete-title"
          onClick={() => !deleting && setPendingDelete(null)}
        >
          <div className="iv-modal" onClick={(e) => e.stopPropagation()}>
            <h3 id="iv-delete-title" className="section-title">
              Delete this interview?
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
              This permanently removes <strong>{pendingDelete.roleTitle}</strong>, its transcript,
              and any shared report link.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? "Deleting…" : "Delete interview"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="iv-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </>
  );
}
