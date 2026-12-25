"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Code2,
  Flame,
  Layers,
  LayoutDashboard,
  ListChecks,
  Menu,
  Search,
  Trophy,
  X,
} from "lucide-react";
import type { SearchItem } from "@/lib/types";
import { useLocalProgress } from "@/lib/progress";

interface AppShellProps {
  children: React.ReactNode;
  searchItems: SearchItem[];
  osNoteCount: number;
  dbmsNoteCount: number;
  totalNoteCount: number;
  totalQuizCount: number;
}

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: LayoutDashboard, match: (p: string) => p === "/" },
  {
    href: "/notes",
    label: "Study Notes",
    icon: BookOpen,
    match: (p: string) => p.startsWith("/notes"),
  },
  {
    href: "/quizzes",
    label: "Quizzes",
    icon: ListChecks,
    match: (p: string) => p.startsWith("/quizzes") || p.startsWith("/quiz/"),
  },
  {
    href: "/dsa",
    label: "DSA Challenges",
    icon: Code2,
    match: (p: string) => p.startsWith("/dsa"),
  },
  {
    href: "/revision",
    label: "Revision Cards",
    icon: Layers,
    match: (p: string) => p.startsWith("/revision"),
  },
  {
    href: "/leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    match: (p: string) => p.startsWith("/leaderboard"),
  },
];

const MOBILE_NAV = [
  { href: "/", label: "Today", icon: LayoutDashboard, match: (p: string) => p === "/" },
  { href: "/notes", label: "Notes", icon: BookOpen, match: (p: string) => p.startsWith("/notes") },
  {
    href: "/quizzes",
    label: "Quizzes",
    icon: ListChecks,
    match: (p: string) => p.startsWith("/quizzes") || p.startsWith("/quiz/"),
  },
  { href: "/dsa", label: "DSA", icon: Code2, match: (p: string) => p.startsWith("/dsa") },
  {
    href: "/revision",
    label: "Cards",
    icon: Layers,
    match: (p: string) => p.startsWith("/revision"),
  },
];

function getHeaderTitle(pathname: string): string {
  if (pathname === "/") return "Daily Dashboard";
  if (pathname.startsWith("/notes/os/")) return "Operating Systems Notes";
  if (pathname.startsWith("/notes/dbms/")) return "DBMS Notes";
  if (pathname.startsWith("/notes")) return "Study Notes";
  if (pathname.startsWith("/quiz/")) return "Quiz Session";
  if (pathname.startsWith("/quizzes")) return "Quizzes";
  if (pathname.startsWith("/dsa")) return "Daily DSA Challenges";
  if (pathname.startsWith("/revision")) return "Revision Cards";
  if (pathname.startsWith("/leaderboard")) return "Cohort Leaderboard";
  return "Quizzer";
}

export function AppShell({
  children,
  searchItems,
  osNoteCount,
  dbmsNoteCount,
  totalNoteCount,
  totalQuizCount,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { progress } = useLocalProgress();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasActedToday =
    progress.todayExtraQuizzes > 0 || progress.todayExtraDsa > 0;
  const displayStreak = hasActedToday ? 10 : 9;

  const openCommandPalette = () => {
    setQuery("");
    setSelectedIdx(0);
    setCmdOpen(true);
    setTimeout(() => inputRef.current?.focus(), 10);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((open) => {
          const next = !open;
          if (next) {
            setQuery("");
            setSelectedIdx(0);
            setTimeout(() => inputRef.current?.focus(), 10);
          }
          return next;
        });
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchItems.slice(0, 14);
    return searchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q),
      )
      .slice(0, 20);
  }, [query, searchItems]);

  const onCmdKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && filtered[selectedIdx]) {
      e.preventDefault();
      router.push(filtered[selectedIdx].href);
      setCmdOpen(false);
    }
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <>
      <Link href="/" className="sidebar-brand" onClick={onNavigate}>
        <span className="brand-mark" aria-hidden="true">
          Q
        </span>
        <span>Quizzer</span>
      </Link>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          const count =
            item.href === "/notes"
              ? String(totalNoteCount)
              : item.href === "/quizzes"
                ? String(totalQuizCount)
                : item.href === "/dsa"
                  ? `${progress.solvedDsa.length}/2`
                  : undefined;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="sidebar-link"
              data-active={active}
              onClick={onNavigate}
            >
              <span className="sidebar-link-main">
                <Icon size={17} strokeWidth={1.9} />
                <span>{item.label}</span>
              </span>
              {count ? <span className="sidebar-count">{count}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-section-label">Subjects</div>
      <nav className="sidebar-nav" aria-label="Subjects">
        <Link
          href="/notes?subject=os"
          className="sidebar-link"
          data-active={pathname.startsWith("/notes/os")}
          onClick={onNavigate}
        >
          <span className="sidebar-link-main">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#2563EB",
              }}
            />
            <span>Operating Systems</span>
          </span>
          <span className="sidebar-count">{osNoteCount}</span>
        </Link>
        <Link
          href="/notes?subject=dbms"
          className="sidebar-link"
          data-active={pathname.startsWith("/notes/dbms")}
          onClick={onNavigate}
        >
          <span className="sidebar-link-main">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#059669",
              }}
            />
            <span>DBMS</span>
          </span>
          <span className="sidebar-count">{dbmsNoteCount}</span>
        </Link>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-streak-row tabular">
          <Flame size={17} color="#D97706" strokeWidth={2.2} />
          <span>{displayStreak} day streak</span>
        </div>
        <div className="sidebar-streak-sub">
          {hasActedToday
            ? "Today's activity logged locally"
            : "Sample cohort data · 2 quizzes today"}
        </div>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">{renderSidebarContent()}</aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-only"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={18} />
            </button>
            <Link href="/" className="topbar-brand-mobile">
              <span
                className="brand-mark"
                style={{ width: 24, height: 24, fontSize: 13 }}
                aria-hidden="true"
              >
                Q
              </span>
              <span>Quizzer</span>
            </Link>
            <span
              className="tabular"
              style={{
                fontSize: 14.5,
                fontWeight: 600,
                color: "var(--text-primary)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {getHeaderTitle(pathname)}
            </span>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="topbar-search-btn"
              onClick={openCommandPalette}
              aria-label="Search notes, quizzes, and challenges"
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Search size={15} />
                <span className="topbar-search-text">Jump to note or quiz…</span>
              </span>
              <span className="kbd-chip topbar-search-kbd">Ctrl K</span>
            </button>

            <div className="avatar-chip" title="Sample cohort member">
              <span className="avatar-circle">AN</span>
              <span className="avatar-name">Ananya</span>
            </div>
          </div>
        </header>

        <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="mobile-nav-link"
              data-active={active}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {mobileMenuOpen ? (
        <div
          className="drawer-backdrop drawer-backdrop-left"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="drawer-panel drawer-panel-left"
            style={{ padding: "16px 12px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 4,
              }}
            >
              <button
                type="button"
                className="icon-btn"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {renderSidebarContent(() => setMobileMenuOpen(false))}
          </div>
        </div>
      ) : null}

      {cmdOpen ? (
        <div
          className="backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Quick jump palette"
          onClick={() => setCmdOpen(false)}
        >
          <div className="cmd-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cmd-input-row">
              <Search size={17} color="#64748B" />
              <input
                ref={inputRef}
                type="text"
                className="cmd-input"
                placeholder="Search 119 OS & DBMS notes, quizzes, or DSA challenges…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIdx(0);
                }}
                onKeyDown={onCmdKey}
              />
              <button
                type="button"
                className="kbd-chip"
                onClick={() => setCmdOpen(false)}
                style={{ cursor: "pointer" }}
              >
                Esc
              </button>
            </div>

            <div className="cmd-list" role="listbox">
              {filtered.length === 0 ? (
                <div
                  style={{
                    padding: "28px 16px",
                    textAlign: "center",
                    fontSize: 13.5,
                    color: "var(--text-subtle)",
                  }}
                >
                  No notes, quizzes, or challenges match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === selectedIdx}
                    className="cmd-item"
                    data-selected={idx === selectedIdx}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => {
                      router.push(item.href);
                      setCmdOpen(false);
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.title}
                      </div>
                      <div
                        style={{
                          fontSize: 12.5,
                          color: "var(--text-subtle)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                    <span className="badge">{item.badge}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
