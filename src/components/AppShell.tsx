"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Code2,
  Flame,
  Layers,
  LayoutDashboard,
  ListChecks,
  Menu,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Trophy,
  X,
} from "lucide-react";
import { ProgressProvider, useProgress } from "@/lib/progress";
import { SUBJECT_META, isSubjectSlug } from "@/lib/subjects";
import type { MemberProgress, SearchItem, SubjectSlug } from "@/lib/types";
import { ThemeSegmentedControl, ThemeToggle } from "./ThemeProvider";

interface AppShellProps {
  children: React.ReactNode;
  user: { name: string; initials: string };
  progress: MemberProgress;
  subjects: { slug: SubjectSlug; noteCount: number }[];
  /** LeetCode slugs scheduled for today. */
  todaysDsa: string[];
}

let cachedSearchIndex: { day: string; items: SearchItem[] } | null = null;
let inFlightSearchIndex: Promise<SearchItem[]> | null = null;

function readSessionSearchIndex(day: string): SearchItem[] | null {
  if (cachedSearchIndex?.day === day) return cachedSearchIndex.items;
  try {
    const raw = window.sessionStorage.getItem(`quizzer-search-${day}`);
    if (!raw) return null;
    const items = JSON.parse(raw) as SearchItem[];
    cachedSearchIndex = { day, items };
    return items;
  } catch {
    return null;
  }
}

async function fetchSearchIndex(day: string): Promise<SearchItem[]> {
  const cached = readSessionSearchIndex(day);
  if (cached) return cached;
  if (!inFlightSearchIndex) {
    inFlightSearchIndex = fetch("/api/search-index")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load search index");
        return res.json() as Promise<{ day: string; items: SearchItem[] }>;
      })
      .then((data) => {
        cachedSearchIndex = { day: data.day, items: data.items };
        try {
          window.sessionStorage.setItem(`quizzer-search-${data.day}`, JSON.stringify(data.items));
        } catch {
          // Storage is optional; in-memory and HTTP caches still apply.
        }
        return data.items;
      })
      .finally(() => {
        inFlightSearchIndex = null;
      });
  }
  return inFlightSearchIndex;
}

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: LayoutDashboard, match: (p: string) => p === "/" },
  {
    href: "/schedule",
    label: "Schedule",
    icon: CalendarDays,
    match: (p: string) => p.startsWith("/schedule"),
  },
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
    label: "DSA Problems",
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
    href: "/interview",
    label: "Mock Interview",
    icon: Mic,
    match: (p: string) => p.startsWith("/interview"),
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
  {
    href: "/interview",
    label: "Interview",
    icon: Mic,
    match: (p: string) => p.startsWith("/interview"),
  },
  {
    href: "/leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    match: (p: string) => p.startsWith("/leaderboard"),
  },
];

const SIDEBAR_STORAGE_KEY = "quizzer-sidebar-collapsed";
const SIDEBAR_EVENT = "quizzer:sidebar-change";

function readSidebarCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribeSidebarCollapsed(onStoreChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === SIDEBAR_STORAGE_KEY) {
      document.documentElement.setAttribute(
        "data-sidebar-collapsed",
        e.newValue === "true" ? "true" : "false",
      );
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SIDEBAR_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SIDEBAR_EVENT, onStoreChange);
  };
}

function setSidebarCollapsed(next: boolean): void {
  document.documentElement.setAttribute("data-sidebar-collapsed", next ? "true" : "false");
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  window.dispatchEvent(new Event(SIDEBAR_EVENT));
}

function getHeaderTitle(pathname: string): string {
  const noteSubject = pathname.match(/^\/notes\/([^/]+)\//)?.[1];
  if (isSubjectSlug(noteSubject)) return `${SUBJECT_META[noteSubject].short} Notes`;
  if (pathname.startsWith("/quiz/")) return "Quiz";
  if (pathname.startsWith("/profile")) return "Profile";
  return NAV_ITEMS.find((item) => item.match(pathname))?.label ?? "Quizzer";
}

export function AppShell({ progress, ...props }: AppShellProps) {
  return (
    <ProgressProvider value={progress}>
      <Shell {...props} />
    </ProgressProvider>
  );
}

function Shell({
  children,
  user,
  subjects,
  todaysDsa,
}: Omit<AppShellProps, "progress">) {
  const pathname = usePathname();
  const router = useRouter();
  const { progress } = useProgress();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [searchItems, setSearchItems] = useState<SearchItem[]>([]);
  const [searchStatus, setSearchStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const sidebarCollapsed = React.useSyncExternalStore(
    subscribeSidebarCollapsed,
    readSidebarCollapsed,
    () => false,
  );
  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed(!readSidebarCollapsed());
  }, []);

  const ensureSearchIndex = useCallback(() => {
    const cached = readSessionSearchIndex(progress.today);
    if (cached) {
      setSearchItems(cached);
      setSearchStatus("ready");
      return;
    }
    setSearchStatus("loading");
    fetchSearchIndex(progress.today)
      .then((items) => {
        setSearchItems(items);
        setSearchStatus("ready");
      })
      .catch(() => {
        setSearchStatus("error");
      });
  }, [progress.today]);

  // Warm the browser/session search cache once the initial page is idle.
  useEffect(() => {
    if (cachedSearchIndex?.day === progress.today) return;
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      fetchSearchIndex(progress.today)
        .then((items) => {
          if (cancelled) return;
          setSearchItems(items);
          setSearchStatus("ready");
        })
        .catch(() => {
          // Will retry on next palette open.
        });
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warm, { timeout: 2500 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = window.setTimeout(warm, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [progress.today]);

  const totalNoteCount = subjects.reduce((sum, s) => sum + s.noteCount, 0);
  const solvedToday = todaysDsa.filter((slug) => progress.solvedDsa.includes(slug)).length;

  const openCommandPalette = () => {
    setQuery("");
    setSelectedIdx(0);
    setCmdOpen(true);
    ensureSearchIndex();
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
            ensureSearchIndex();
            setTimeout(() => inputRef.current?.focus(), 10);
          }
          return next;
        });
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        const target = e.target as HTMLElement | null;
        const isEditable =
          target?.tagName === "INPUT" ||
          target?.tagName === "TEXTAREA" ||
          target?.tagName === "SELECT" ||
          target?.isContentEditable;
        if (!isEditable && window.innerWidth > 960) {
          e.preventDefault();
          toggleSidebar();
        }
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ensureSearchIndex, toggleSidebar]);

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
              : item.href === "/dsa" && todaysDsa.length > 0
                ? `${solvedToday}/${todaysDsa.length}`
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
        {subjects.map(({ slug, noteCount }) => (
          <Link
            key={slug}
            href={`/notes?subject=${slug}`}
            className="sidebar-link"
            data-active={pathname.startsWith(`/notes/${slug}/`)}
            onClick={onNavigate}
          >
            <span className="sidebar-link-main">
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: SUBJECT_META[slug].color,
                  flexShrink: 0,
                }}
              />
              <span>{slug === "dbms" ? "DBMS" : SUBJECT_META[slug].name}</span>
            </span>
            <span className="sidebar-count">{noteCount}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-streak-row tabular">
          <Flame size={17} color="var(--warning)" strokeWidth={2.2} />
          <span>{progress.streak} day streak</span>
        </div>
        <div className="sidebar-streak-sub">
          {progress.activeToday
            ? "Today counts"
            : "Finish a quiz or DSA problem today"}
          <br />
          Resets at 5:30 AM IST
        </div>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside
        id="desktop-sidebar"
        className="sidebar"
        aria-label="Primary sidebar"
        aria-hidden={sidebarCollapsed || undefined}
      >
        <div className="sidebar-inner">
          {renderSidebarContent()}
          <div style={{ marginTop: 10 }}>
            <ThemeSegmentedControl compact />
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn desktop-only"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!sidebarCollapsed}
              aria-controls="desktop-sidebar"
              aria-keyshortcuts="Control+B Meta+B"
              title={sidebarCollapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"}
              onClick={toggleSidebar}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={17} strokeWidth={1.9} />
              ) : (
                <PanelLeftClose size={17} strokeWidth={1.9} />
              )}
            </button>
            <button
              type="button"
              className="icon-btn mobile-only"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={18} />
            </button>
            <Link
              href="/"
              className="topbar-brand-collapsed"
              aria-label="Quizzer home"
            >
              <span
                className="brand-mark"
                style={{ width: 24, height: 24, fontSize: 13 }}
                aria-hidden="true"
              >
                Q
              </span>
            </Link>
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
              aria-label="Search notes, quizzes and DSA problems"
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Search size={15} />
                <span className="topbar-search-text">Jump to note or quiz…</span>
              </span>
              <span className="kbd-chip topbar-search-kbd">Ctrl K</span>
            </button>

            <ThemeToggle showLabel />

            <Link href="/profile" className="avatar-chip" aria-label="Your profile">
              <span className="avatar-circle">{user.initials}</span>
              <span className="avatar-name">{user.name.split(" ")[0]}</span>
            </Link>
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
            <div className="mobile-drawer-meta">
              <ThemeSegmentedControl compact />
              <Link
                href="/profile"
                className="mobile-drawer-profile"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span className="avatar-circle">{user.initials}</span>
                  <span>{user.name}</span>
                </span>
                <span style={{ fontSize: 12, color: "var(--text-subtle)", fontWeight: 500 }}>
                  Profile
                </span>
              </Link>
            </div>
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
              <Search size={17} color="var(--text-subtle)" />
              <input
                ref={inputRef}
                type="text"
                className="cmd-input"
                placeholder="Search notes, quizzes and DSA problems…"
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
              {searchStatus === "loading" && searchItems.length === 0 ? (
                <div
                  style={{
                    padding: "28px 16px",
                    textAlign: "center",
                    fontSize: 13.5,
                    color: "var(--text-subtle)",
                  }}
                >
                  Loading notes and quizzes…
                </div>
              ) : searchStatus === "error" && searchItems.length === 0 ? (
                <div
                  style={{
                    padding: "24px 16px",
                    textAlign: "center",
                    fontSize: 13.5,
                    color: "var(--text-subtle)",
                  }}
                >
                  <p style={{ margin: "0 0 10px" }}>Could not load quick jump results.</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={ensureSearchIndex}
                  >
                    Try again
                  </button>
                </div>
              ) : filtered.length === 0 ? (
                <div
                  style={{
                    padding: "28px 16px",
                    textAlign: "center",
                    fontSize: 13.5,
                    color: "var(--text-subtle)",
                  }}
                >
                  No notes, quizzes or problems match &ldquo;{query}&rdquo;.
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
