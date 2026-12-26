"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, X } from "lucide-react";

export interface PreparedDrawerNote {
  repoPath: string;
  title: string;
  topicName: string;
  href: string;
  readingMinutes: number;
  contentNode: React.ReactNode;
}

interface NotesDrawerProps {
  notes: PreparedDrawerNote[];
  activePath: string;
  onSelect: (repoPath: string) => void;
  onClose: () => void;
}

/** Slide-over notes for the quiz in progress. The quiz stays mounted behind it. */
export function NotesDrawer({ notes, activePath, onSelect, onClose }: NotesDrawerProps) {
  const active = notes.find((n) => n.repoPath === activePath) ?? notes[0];
  if (!active) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Topic notes"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
              Topic notes
            </div>
            <div style={{ fontSize: 12, color: "var(--text-subtle)" }}>
              Your answers stay in place while you read.
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link href={active.href} target="_blank" className="btn btn-secondary btn-sm">
              New tab <ExternalLink size={12} />
            </Link>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close topic notes"
              autoFocus
              onClick={onClose}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {notes.length > 1 ? (
          <div
            style={{
              display: "flex",
              gap: 6,
              overflowX: "auto",
              padding: "10px 18px",
              borderBottom: "1px solid var(--border)",
              background: "var(--bg-canvas)",
              flexShrink: 0,
            }}
          >
            {notes.map((n) => (
              <button
                key={n.repoPath}
                type="button"
                className={
                  n.repoPath === active.repoPath
                    ? "btn btn-primary btn-sm"
                    : "btn btn-secondary btn-sm"
                }
                onClick={() => onSelect(n.repoPath)}
              >
                {n.title}
              </button>
            ))}
          </div>
        ) : null}

        <div className="drawer-body" key={active.repoPath}>
          {active.contentNode}
        </div>
      </div>
    </div>
  );
}
