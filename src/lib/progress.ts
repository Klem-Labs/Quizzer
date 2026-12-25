"use client";

import { useCallback, useSyncExternalStore } from "react";

export interface QuizAttemptRecord {
  quizId: string;
  score: number;
  total: number;
  mode: "practice" | "timed";
  completedAt: string;
}

export interface LocalProgress {
  completedQuizzes: Record<string, QuizAttemptRecord>;
  solvedDsa: string[];
  reviewedCardIds: string[];
  readNotes: string[];
  todayExtraQuizzes: number;
  todayExtraDsa: number;
  todayExtraCards: number;
  todayExtraNotes: number;
}

const STORAGE_KEY = "quizzer_prototype_progress_v1";
const EVENT_NAME = "quizzer-progress-updated";

const EMPTY_PROGRESS: LocalProgress = {
  completedQuizzes: {},
  solvedDsa: [],
  reviewedCardIds: [],
  readNotes: [],
  todayExtraQuizzes: 0,
  todayExtraDsa: 0,
  todayExtraCards: 0,
  todayExtraNotes: 0,
};

let cachedRaw: string | null = null;
let cachedParsed: LocalProgress = EMPTY_PROGRESS;

function getSnapshot(): LocalProgress {
  if (typeof window === "undefined") return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_PROGRESS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<LocalProgress>;
    cachedParsed = {
      completedQuizzes: parsed.completedQuizzes ?? {},
      solvedDsa: Array.isArray(parsed.solvedDsa) ? parsed.solvedDsa : [],
      reviewedCardIds: Array.isArray(parsed.reviewedCardIds)
        ? parsed.reviewedCardIds
        : [],
      readNotes: Array.isArray(parsed.readNotes) ? parsed.readNotes : [],
      todayExtraQuizzes: Number(parsed.todayExtraQuizzes ?? 0),
      todayExtraDsa: Number(parsed.todayExtraDsa ?? 0),
      todayExtraCards: Number(parsed.todayExtraCards ?? 0),
      todayExtraNotes: Number(parsed.todayExtraNotes ?? 0),
    };
    return cachedParsed;
  } catch {
    return EMPTY_PROGRESS;
  }
}

function getServerSnapshot(): LocalProgress {
  return EMPTY_PROGRESS;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_NAME, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_NAME, callback);
  };
}

function updateStorage(updater: (prev: LocalProgress) => LocalProgress) {
  if (typeof window === "undefined") return;
  const next = updater(getSnapshot());
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function useLocalProgress() {
  const progress = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const recordQuizAttempt = useCallback((attempt: QuizAttemptRecord) => {
    updateStorage((prev) => ({
      ...prev,
      completedQuizzes: {
        ...prev.completedQuizzes,
        [attempt.quizId]: attempt,
      },
      todayExtraQuizzes: prev.todayExtraQuizzes + 1,
    }));
  }, []);

  const toggleDsaSolved = useCallback((dsaId: string) => {
    updateStorage((prev) => {
      const exists = prev.solvedDsa.includes(dsaId);
      const solvedDsa = exists
        ? prev.solvedDsa.filter((id) => id !== dsaId)
        : [...prev.solvedDsa, dsaId];
      return {
        ...prev,
        solvedDsa,
        todayExtraDsa: exists
          ? Math.max(0, prev.todayExtraDsa - 1)
          : prev.todayExtraDsa + 1,
      };
    });
  }, []);

  const markCardReviewed = useCallback((cardId: string) => {
    updateStorage((prev) => {
      const already = prev.reviewedCardIds.includes(cardId);
      return {
        ...prev,
        reviewedCardIds: already
          ? prev.reviewedCardIds
          : [...prev.reviewedCardIds, cardId],
        todayExtraCards: prev.todayExtraCards + 1,
      };
    });
  }, []);

  const markNoteRead = useCallback((repoPath: string) => {
    updateStorage((prev) => {
      if (prev.readNotes.includes(repoPath)) return prev;
      return {
        ...prev,
        readNotes: [...prev.readNotes, repoPath],
        todayExtraNotes: prev.todayExtraNotes + 1,
      };
    });
  }, []);

  return {
    progress,
    recordQuizAttempt,
    toggleDsaSolved,
    markCardReviewed,
    markNoteRead,
  };
}
