"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import { loadDrawerNote } from "@/app/actions/quiz";

export interface DrawerNoteSummary {
  repoPath: string;
  title: string;
  topicName: string;
  href: string;
  readingMinutes: number;
}

interface NotesDrawerProps {
  notes: DrawerNoteSummary[];
  activePath: string;
  onSelect: (repoPath: string) => void;
  onClose: () => void;
}

const MAX_CACHED_NOTES = 40;
// Reuse rendered notes across drawer toggles and quizzes in the same browser session.
const noteNodeCache = new Map<string, React.ReactNode>();

function setCachedNote(repoPath: string, node: React.ReactNode) {
  if (noteNodeCache.size >= MAX_CACHED_NOTES) {
    const oldest = noteNodeCache.keys().next().value;
    if (oldest) noteNodeCache.delete(oldest);
  }
  noteNodeCache.set(repoPath, node);
}

/** Slide-over notes for the quiz in progress. The quiz stays mounted behind it. */
export function NotesDrawer({ notes, activePath, onSelect, onClose }: NotesDrawerProps) {
  const active = notes.find((n) => n.repoPath === activePath) ?? notes[0];
  const [loaded, setLoaded] = useState<{
    repoPath: string;
    node: React.ReactNode | null;
    error: string | null;
  }>(() => ({
    repoPath: active?.repoPath ?? "",
    node: active ? (noteNodeCache.get(active.repoPath) ?? null) : null,
    error: null,
  }));
  const [retryToken, setRetryToken] = useState(0);

  const activeRepoPath = active?.repoPath ?? "";
  const cachedNode = activeRepoPath ? noteNodeCache.get(activeRepoPath) : undefined;
  const contentNode = cachedNode ?? (loaded.repoPath === activeRepoPath ? loaded.node : null);
  const error = !cachedNode && loaded.repoPath === activeRepoPath ? loaded.error : null;

  useEffect(() => {
    if (!activeRepoPath || noteNodeCache.has(activeRepoPath)) return;
    let cancelled = false;
    loadDrawerNote(activeRepoPath)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setCachedNote(activeRepoPath, res.contentNode);
          setLoaded({ repoPath: activeRepoPath, node: res.contentNode, error: null });
        } else {
          setLoaded({ repoPath: activeRepoPath, node: null, error: res.error });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setLoaded({
          repoPath: activeRepoPath,
          node: null,
          error: "Could not load this note. Check your connection and try again.",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [activeRepoPath, retryToken]);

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
          {contentNode ? (
            contentNode
          ) : error ? (
            <div className="skeleton-stack" style={{ gap: 12 }}>
              <p role="alert" className="form-message" data-tone="error" style={{ margin: 0 }}>
                {error}
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: "flex-start" }}
                onClick={() => {
                  setLoaded({ repoPath: activeRepoPath, node: null, error: null });
                  setRetryToken((n) => n + 1);
                }}
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="skeleton-stack" style={{ gap: 12 }} aria-busy="true" aria-label="Loading note">
              <div className="skeleton-block" style={{ width: "68%", height: 28 }} />
              <div className="skeleton-block" style={{ width: "96%", height: 15 }} />
              <div className="skeleton-block" style={{ width: "90%", height: 15 }} />
              <div className="skeleton-block" style={{ width: "82%", height: 15 }} />
              <div className="skeleton-block" style={{ width: "44%", height: 20, marginTop: 12 }} />
              <div className="skeleton-block" style={{ width: "94%", height: 15 }} />
              <div className="skeleton-block" style={{ width: "88%", height: 15 }} />
              <div className="skeleton-block" style={{ width: "100%", height: 120, marginTop: 8 }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
