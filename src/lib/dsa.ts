import fs from "node:fs";
import path from "node:path";
import { getAllNoteSummaries } from "./content";
import { SUBJECT_META } from "./subjects";
import type { DsaProblem } from "./types";

interface RawProblem extends Omit<DsaProblem, "url" | "note"> {
  /** Repo path of the related core CS note, when there is one. */
  note?: string;
}

const PROBLEMS_PATH = path.join(process.cwd(), "content", "dsa", "problems.json");

let _cached: DsaProblem[] | null = null;
let _cachedBySlug: Map<string, DsaProblem> | null = null;

export function getDsaProblems(): DsaProblem[] {
  if (_cached) return _cached;
  if (!fs.existsSync(PROBLEMS_PATH)) return [];
  const { problems } = JSON.parse(fs.readFileSync(PROBLEMS_PATH, "utf8")) as {
    problems: RawProblem[];
  };
  const notes = new Map(getAllNoteSummaries().map((n) => [n.repoPath, n]));
  _cached = problems.map((p) => {
    const note = p.note ? notes.get(p.note) : undefined;
    return {
      ...p,
      url: `https://leetcode.com/problems/${p.slug}/`,
      note: note
        ? {
            title: note.title,
            href: note.href,
            label: `${SUBJECT_META[note.subject].short} · ${note.topicName}`,
          }
        : null,
    };
  });
  _cachedBySlug = new Map(_cached.map((p) => [p.slug, p]));
  return _cached;
}

export function getProblemsBySlug(slugs: string[]): DsaProblem[] {
  if (!_cachedBySlug) getDsaProblems();
  const bySlug = _cachedBySlug;
  if (!bySlug) return [];
  return slugs.flatMap((slug) => bySlug.get(slug) ?? []);
}
