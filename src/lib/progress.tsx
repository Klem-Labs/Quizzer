"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useOptimistic,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  markCardReviewed,
  markNoteRead,
  verifyDsaOnLeetcode,
  type DsaVerifyResult,
} from "@/app/actions/activity";
import type { MemberProgress } from "./types";

type Change =
  | { kind: "note"; id: string }
  | { kind: "card"; id: string };

interface LocalConfirmed {
  readNotes: string[];
  reviewedCardIds: string[];
  solvedDsa: string[];
}

interface ProgressContextValue {
  progress: MemberProgress;
  markNoteRead: (repoPath: string) => void;
  markCardReviewed: (cardId: string) => void;
  verifyDsa: (slug?: string) => Promise<DsaVerifyResult>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function add(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

function mergeUnique(base: string[], extra: string[]): string[] {
  if (extra.length === 0) return base;
  const set = new Set(base);
  let changed = false;
  for (const id of extra) {
    if (!set.has(id)) {
      set.add(id);
      changed = true;
    }
  }
  return changed ? [...set] : base;
}

function applyChange(state: MemberProgress, change: Change): MemberProgress {
  switch (change.kind) {
    case "note":
      return { ...state, readNotes: add(state.readNotes, change.id) };
    case "card":
      return { ...state, reviewedCardIds: add(state.reviewedCardIds, change.id) };
  }
}

/** Shows changes immediately. Note reads and card reviews persist in local confirmed
 * state so they do not flush the client router cache on every click. */
export function ProgressProvider({
  value,
  children,
}: {
  value: MemberProgress;
  children: ReactNode;
}) {
  const [confirmed, setConfirmed] = useState<LocalConfirmed>({
    readNotes: [],
    reviewedCardIds: [],
    solvedDsa: [],
  });

  const merged = useMemo<MemberProgress>(
    () => ({
      ...value,
      readNotes: mergeUnique(value.readNotes, confirmed.readNotes),
      reviewedCardIds: mergeUnique(value.reviewedCardIds, confirmed.reviewedCardIds),
      solvedDsa: mergeUnique(value.solvedDsa, confirmed.solvedDsa),
    }),
    [value, confirmed],
  );

  const [progress, applyOptimistic] = useOptimistic(merged, applyChange);
  const [, startTransition] = useTransition();

  const run = useCallback(
    (change: Change, action: () => Promise<void>) =>
      startTransition(async () => {
        applyOptimistic(change);
        await action();
        if (change.kind === "note") {
          setConfirmed((prev) => ({ ...prev, readNotes: add(prev.readNotes, change.id) }));
        } else if (change.kind === "card") {
          setConfirmed((prev) => ({
            ...prev,
            reviewedCardIds: add(prev.reviewedCardIds, change.id),
          }));
        }
      }),
    [applyOptimistic],
  );

  const verifyDsa = useCallback(async (slug?: string): Promise<DsaVerifyResult> => {
    const result = await verifyDsaOnLeetcode(slug);
    if (result.verifiedSlugs.length > 0) {
      setConfirmed((prev) => ({
        ...prev,
        solvedDsa: mergeUnique(prev.solvedDsa, result.verifiedSlugs),
      }));
    }
    return result;
  }, []);

  const context = useMemo<ProgressContextValue>(
    () => ({
      progress,
      markNoteRead: (id) => run({ kind: "note", id }, () => markNoteRead(id)),
      markCardReviewed: (id) => run({ kind: "card", id }, () => markCardReviewed(id)),
      verifyDsa,
    }),
    [progress, run, verifyDsa],
  );

  return <ProgressContext value={context}>{children}</ProgressContext>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress needs a ProgressProvider");
  return context;
}
