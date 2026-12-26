import fs from "node:fs";
import path from "node:path";
import { getSubjects } from "../content";
import type { StudyPlanItem } from "./schemas";

export interface GroundedNoteRef {
  title: string;
  href: string;
  topicName: string;
  subject: string;
  repoPath: string;
}

export interface GroundedOralRef {
  topic: string;
  stem: string;
  markingPoints: string[];
  sourceHref: string | null;
}

const STOP_WORDS = new Set([
  "with",
  "from",
  "that",
  "this",
  "have",
  "your",
  "role",
  "about",
  "into",
  "using",
  "based",
  "experience",
  "engineer",
  "software",
  "developer",
  "round",
  "interview",
  "system",
  "systems",
  "design",
  "level",
  "years",
  "build",
  "work",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

/**
 * Matches role, JD, resume, or weak-topic text against real Quizzer notes in
 * `notes/{os,dbms,cn}/`. Returns verified internal `/notes/...` links only.
 */
export function findRelevantNotes(query: string, limit = 6): GroundedNoteRef[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const tokenSet = new Set(tokens);
  const queryLower = query.toLowerCase();

  const subjects = getSubjects();
  const scored: { ref: GroundedNoteRef; score: number }[] = [];

  for (const subj of subjects) {
    const subjBoost =
      (subj.slug === "os" && /\b(os|operating|process|thread|deadlock|memory|paging|schedul)/i.test(queryLower)) ||
      (subj.slug === "dbms" && /\b(dbms|sql|database|postgres|mysql|index|transaction|acid|normaliz|b-tree)/i.test(queryLower)) ||
      (subj.slug === "cn" && /\b(cn|network|tcp|udp|http|tls|dns|ip|routing|congestion|socket|rest|api)/i.test(queryLower))
        ? 2
        : 0;

    for (const topic of subj.topics) {
      const topicTokens = tokenize(topic.name);
      const topicMatches = topicTokens.filter((t) => tokenSet.has(t)).length;

      for (const note of topic.notes) {
        const titleLower = note.title.toLowerCase();
        const titleTokens = tokenize(note.title);
        let score = subjBoost + topicMatches * 3;
        for (const t of titleTokens) {
          if (tokenSet.has(t)) score += 3;
        }
        if (titleLower.length > 4 && queryLower.includes(titleLower)) {
          score += 6;
        }
        if (score >= 3) {
          scored.push({
            ref: {
              title: note.title,
              href: note.href,
              topicName: note.topicName,
              subject: subj.name,
              repoPath: note.repoPath,
            },
            score,
          });
        }
      }
    }
  }

  scored.sort((a, b) => b.score - a.score || a.ref.title.localeCompare(b.ref.title));
  const seen = new Set<string>();
  const results: GroundedNoteRef[] = [];
  for (const item of scored) {
    if (seen.has(item.ref.href)) continue;
    seen.add(item.ref.href);
    results.push(item.ref);
    if (results.length >= limit) break;
  }
  return results;
}

/**
 * Pulls oral interview marking points from oral.json files under content/questions
 * for topics relevant to the candidate's target role/JD.
 */
export function findRelevantOralPrompts(query: string, limit = 5): GroundedOralRef[] {
  const matchedNotes = findRelevantNotes(query, 8);
  const topicDirs = new Map<string, string>();
  for (const note of matchedNotes) {
    const parts = note.repoPath.split("/");
    if (parts.length >= 3) {
      const key = `${parts[1]}/${parts[2]}`;
      if (!topicDirs.has(key)) topicDirs.set(key, note.href);
    }
  }

  const results: GroundedOralRef[] = [];
  const root = path.join(process.cwd(), "content", "questions");

  for (const [key, fallbackHref] of topicDirs.entries()) {
    const oralPath = path.join(root, key, "oral.json");
    if (!fs.existsSync(oralPath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(oralPath, "utf8")) as {
        topic?: string;
        questions?: {
          stemMarkdown?: string;
          answer?: { markingPoints?: string[] };
          sourceNotes?: string[];
        }[];
      };
      const q = parsed.questions?.[0];
      if (!q?.stemMarkdown || !q.answer?.markingPoints?.length) continue;
      results.push({
        topic: parsed.topic ?? key,
        stem: q.stemMarkdown.replace(/^>\s*\*Assumption:.*?\*\s*\n+/i, "").slice(0, 260),
        markingPoints: q.answer.markingPoints
          .slice(0, 3)
          .map((p) => p.replace(/\*\*/g, "").slice(0, 180)),
        sourceHref: fallbackHref,
      });
      if (results.length >= limit) break;
    } catch {
      continue;
    }
  }

  return results;
}

/**
 * Ensures study plan items only reference real internal Quizzer note paths
 * and attaches best matching notes automatically when the model omits links.
 */
export function attachQuizzerLinksToStudyPlan(
  studyPlan: StudyPlanItem[],
  candidateNotes: GroundedNoteRef[],
): StudyPlanItem[] {
  const validHrefs = new Set(candidateNotes.map((n) => n.href));
  return studyPlan.map((item) => {
    if (item.noteHref && validHrefs.has(item.noteHref)) {
      return item;
    }
    const matched = findRelevantNotes(`${item.topic} ${item.action}`, 1)[0];
    if (matched) {
      return {
        ...item,
        noteTitle: matched.title,
        noteHref: matched.href,
      };
    }
    const cleaned = { ...item };
    delete cleaned.noteHref;
    delete cleaned.noteTitle;
    return cleaned;
  });
}
