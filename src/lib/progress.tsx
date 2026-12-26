"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useOptimistic,
  useTransition,
  type ReactNode,
} from "react";
import { markCardReviewed, markNoteRead, setDsaSolved } from "@/app/actions/activity";
import type { MemberProgress } from "./types";

type Change =
  | { kind: "note"; id: string }
  | { kind: "card"; id: string }
  | { kind: "dsa"; id: string; solved: boolean };

interface ProgressContextValue {
  progress: MemberProgress;
  markNoteRead: (repoPath: string) => void;
  markCardReviewed: (cardId: string) => void;
  toggleDsaSolved: (slug: string) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function add(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

function applyChange(state: MemberProgress, change: Change): MemberProgress {
  switch (change.kind) {
    case "note":
      return { ...state, readNotes: add(state.readNotes, change.id) };
    case "card":
      return { ...state, reviewedCardIds: add(state.reviewedCardIds, change.id) };
    case "dsa":
      return {
        ...state,
        solvedDsa: change.solved
          ? add(state.solvedDsa, change.id)
          : state.solvedDsa.filter((slug) => slug !== change.id),
      };
  }
}

/** Shows changes immediately. The server action then refreshes the real values. */
export function ProgressProvider({
  value,
  children,
}: {
  value: MemberProgress;
  children: ReactNode;
}) {
  const [progress, applyOptimistic] = useOptimistic(value, applyChange);
  const [, startTransition] = useTransition();

  const run = useCallback(
    (change: Change, action: () => Promise<void>) =>
      startTransition(async () => {
        applyOptimistic(change);
        await action();
      }),
    [applyOptimistic],
  );

  const context = useMemo<ProgressContextValue>(
    () => ({
      progress,
      markNoteRead: (id) => run({ kind: "note", id }, () => markNoteRead(id)),
      markCardReviewed: (id) => run({ kind: "card", id }, () => markCardReviewed(id)),
      toggleDsaSolved: (id) => {
        const solved = !progress.solvedDsa.includes(id);
        run({ kind: "dsa", id, solved }, () => setDsaSolved(id, solved));
      },
    }),
    [progress, run],
  );

  return <ProgressContext value={context}>{children}</ProgressContext>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress needs a ProgressProvider");
  return context;
}
