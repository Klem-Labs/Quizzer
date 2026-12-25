import fs from "node:fs";
import path from "node:path";
import type {
  NoteDocument,
  NoteSummary,
  QuizDefinition,
  QuizQuestion,
  RevisionCard,
  SearchItem,
  SubjectInfo,
  SubjectSlug,
  TocHeading,
  TopicInfo,
} from "./types";
import { DAILY_DSA_CHALLENGES, DBMS_SAMPLE_QUESTIONS } from "./prototype-data";

interface RawSubjectJson {
  slug: SubjectSlug;
  name: string;
  description: string;
  topics: { slug: string; name: string }[];
}

interface RawQuestionFile {
  subject: string;
  topic: string;
  questions: {
    id: string;
    type: string;
    difficulty: string;
    stemMarkdown: string;
    options?: { key: string; text: string }[];
    answer?: {
      correctKeys?: string[];
      value?: number;
      tolerance?: number;
      markingPoints?: string[];
      modelAnswerSummary?: string;
    };
    explanationMarkdown?: string;
    sourceNotes?: string[];
    estimatedSec?: number;
    includeInQuizScore?: boolean;
  }[];
}

const NOTES_ROOT = path.join(process.cwd(), "notes");
const QUESTIONS_ROOT = path.join(process.cwd(), "content", "questions");

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function stripFrontmatter(markdown: string): {
  title: string;
  status: NoteSummary["status"];
  body: string;
} {
  let title = "";
  let status: NoteSummary["status"] = "IN_REVIEW";
  let body = markdown;

  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (fmMatch) {
    const fm = fmMatch[1];
    body = markdown.slice(fmMatch[0].length);
    const titleMatch = fm.match(/^title:\s*(.+)$/m);
    const statusMatch = fm.match(/^status:\s*(.+)$/m);
    if (titleMatch) {
      title = titleMatch[1].trim().replace(/^["']|["']$/g, "");
    }
    if (statusMatch) {
      const s = statusMatch[1].trim().toLowerCase();
      if (s === "published") status = "PUBLISHED";
      else if (s === "draft") status = "DRAFT";
      else if (s === "archived") status = "ARCHIVED";
      else status = "IN_REVIEW";
    }
  }

  if (!title) {
    const h1 = body.match(/^#\s+(.+)$/m);
    if (h1) title = h1[1].trim();
  }

  return { title, status, body };
}

function extractSection(body: string, heading: string): string {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startRegex = new RegExp(`^##\\s+${escaped}\\s*$`, "m");
  const match = startRegex.exec(body);
  if (!match) return "";
  const rest = body.slice(match.index + match[0].length);
  const next = /^##\s+/m.exec(rest);
  return (next ? rest.slice(0, next.index) : rest).trim();
}

function extractBullets(sectionText: string): string[] {
  if (!sectionText) return [];
  const bullets: string[] = [];
  let current = "";
  for (const raw of sectionText.split(/\r?\n/)) {
    const m = raw.match(/^[-*]\s+(.+)$/);
    if (m) {
      if (current) bullets.push(current.trim());
      current = m[1].trim();
    } else if (/^\s+/.test(raw) && current && raw.trim()) {
      current += ` ${raw.trim()}`;
    } else if (!raw.trim() && current) {
      bullets.push(current.trim());
      current = "";
    }
  }
  if (current) bullets.push(current.trim());
  return bullets;
}

function stripEditorialTag(text: string): string {
  return text
    .replace(/^\*\*\[(?:Added|Corrected)\]\*\*\s*/i, "")
    .replace(/^\[(?:Added|Corrected)\]\s*/i, "")
    .trim();
}

function extractHeadings(body: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const seen = new Map<string, number>();
  let inCode = false;

  for (const line of body.split(/\r?\n/)) {
    if (/^```/.test(line.trim())) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (!match) continue;
    const depth = match[1].length as 2 | 3;
    const text = match[2].trim();
    if (/^prerequisites$/i.test(text)) continue;
    let id = slugifyHeading(text);
    const count = seen.get(id) ?? 0;
    seen.set(id, count + 1);
    if (count > 0) id = `${id}-${count}`;
    headings.push({ depth, text, id });
  }
  return headings;
}

function estimateReadingMinutes(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`|]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(2, Math.round(words / 180));
}

function repoPathToHref(repoPath: string): string | null {
  const norm = repoPath.replace(/\\/g, "/");
  const m = norm.match(/^notes\/(os|dbms)\/([^/]+)\/([^/]+)\.md$/);
  if (!m) return null;
  return `/notes/${m[1]}/${m[2]}/${m[3]}`;
}

function readSubjectJson(subject: SubjectSlug): RawSubjectJson | null {
  const jsonPath = path.join(NOTES_ROOT, subject, "_subject.json");
  if (!fs.existsSync(jsonPath)) return null;
  return JSON.parse(fs.readFileSync(jsonPath, "utf8")) as RawSubjectJson;
}

function readOsQuestionsByTopic(): Map<string, QuizQuestion[]> {
  const map = new Map<string, QuizQuestion[]>();
  const osSubject = readSubjectJson("os");
  const topicNameMap = new Map(
    (osSubject?.topics ?? []).map((t) => [t.slug, t.name]),
  );

  const osDir = path.join(QUESTIONS_ROOT, "os");
  if (!fs.existsSync(osDir)) return map;

  for (const topicSlug of fs.readdirSync(osDir)) {
    const medPath = path.join(osDir, topicSlug, "medium.json");
    if (!fs.existsSync(medPath)) continue;
    const raw = JSON.parse(fs.readFileSync(medPath, "utf8")) as RawQuestionFile;
    const topicName = topicNameMap.get(topicSlug) ?? topicSlug;
    const questions: QuizQuestion[] = [];

    for (const q of raw.questions) {
      if (q.includeInQuizScore === false) continue;
      if (
        q.type !== "MCQ_SINGLE" &&
        q.type !== "MSQ_MULTI" &&
        q.type !== "NUMERICAL"
      ) {
        continue;
      }
      const sourceNotePaths = q.sourceNotes ?? [];
      questions.push({
        id: q.id,
        subject: "os",
        topic: topicSlug,
        topicName,
        type: q.type,
        difficulty:
          q.difficulty === "EASY" || q.difficulty === "HARD"
            ? q.difficulty
            : "MEDIUM",
        stemMarkdown: q.stemMarkdown,
        options: q.options,
        correctKeys: q.answer?.correctKeys,
        numericAnswer: q.answer?.value,
        numericTolerance: q.answer?.tolerance,
        explanationMarkdown: q.explanationMarkdown ?? "",
        sourceNotePaths,
        sourceNoteLinks: sourceNotePaths
          .map((p) => {
            const href = repoPathToHref(p);
            if (!href) return null;
            return {
              title: path.posix.basename(p, ".md").replace(/-/g, " "),
              href,
              repoPath: p,
            };
          })
          .filter(
            (x): x is { title: string; href: string; repoPath: string } =>
              x !== null,
          ),
        estimatedSec: q.estimatedSec ?? 90,
        isSample: false,
      });
    }
    map.set(topicSlug, questions);
  }
  return map;
}

let _cachedSubjects: SubjectInfo[] | null = null;
let _cachedNotesMap: Map<string, NoteSummary> | null = null;
let _cachedOsQuestions: Map<string, QuizQuestion[]> | null = null;

function getOsQuestionsMap(): Map<string, QuizQuestion[]> {
  if (!_cachedOsQuestions) {
    _cachedOsQuestions = readOsQuestionsByTopic();
  }
  return _cachedOsQuestions;
}

export function getSubjects(): SubjectInfo[] {
  if (_cachedSubjects) return _cachedSubjects;

  const osQuestions = getOsQuestionsMap();
  const dbmsCounts = new Map<string, number>();
  for (const q of DBMS_SAMPLE_QUESTIONS) {
    dbmsCounts.set(q.topic, (dbmsCounts.get(q.topic) ?? 0) + 1);
  }

  const subjects: SubjectInfo[] = [];
  for (const slug of ["os", "dbms"] as SubjectSlug[]) {
    const raw = readSubjectJson(slug);
    if (!raw) continue;

    const topics: TopicInfo[] = [];
    let totalNotes = 0;
    let totalQuestions = 0;

    for (const t of raw.topics) {
      const topicDir = path.join(NOTES_ROOT, slug, t.slug);
      const notes: NoteSummary[] = [];

      if (fs.existsSync(topicDir)) {
        const files = fs
          .readdirSync(topicDir)
          .filter((f) => f.endsWith(".md"))
          .sort();

        for (const file of files) {
          const noteSlug = file.replace(/\.md$/, "");
          const fullPath = path.join(topicDir, file);
          const content = fs.readFileSync(fullPath, "utf8");
          const { title, status, body } = stripFrontmatter(content);
          const keyFacts = extractBullets(extractSection(body, "Key facts"));
          const confused = extractBullets(
            extractSection(body, "Commonly confused"),
          );
          const repoPath = `notes/${slug}/${t.slug}/${file}`;

          notes.push({
            subject: slug,
            subjectName: raw.name,
            topic: t.slug,
            topicName: t.name,
            slug: noteSlug,
            repoPath,
            href: `/notes/${slug}/${t.slug}/${noteSlug}`,
            title: title || noteSlug.replace(/-/g, " "),
            status,
            readingMinutes: estimateReadingMinutes(body),
            keyFactCount: keyFacts.length,
            confusedCount: confused.length,
          });
        }
      }

      const questionCount =
        slug === "os"
          ? (osQuestions.get(t.slug)?.length ?? 0)
          : (dbmsCounts.get(t.slug) ?? 0);

      totalNotes += notes.length;
      totalQuestions += questionCount;
      topics.push({
        slug: t.slug,
        name: t.name,
        subject: slug,
        subjectName: raw.name,
        notes,
        questionCount,
      });
    }

    subjects.push({
      slug,
      name: raw.name,
      description: raw.description,
      topics,
      totalNotes,
      totalQuestions,
    });
  }

  _cachedSubjects = subjects;
  return subjects;
}

export function getAllNoteSummaries(): NoteSummary[] {
  const subjects = getSubjects();
  const list: NoteSummary[] = [];
  for (const s of subjects) {
    for (const t of s.topics) {
      for (const n of t.notes) list.push(n);
    }
  }
  return list;
}

function getNotesByRepoPathMap(): Map<string, NoteSummary> {
  if (_cachedNotesMap) return _cachedNotesMap;
  const map = new Map<string, NoteSummary>();
  for (const n of getAllNoteSummaries()) {
    map.set(n.repoPath, n);
  }
  _cachedNotesMap = map;
  return map;
}

export function getNoteDocument(
  subject: string,
  topic: string,
  slug: string,
): NoteDocument | null {
  if (subject !== "os" && subject !== "dbms") return null;
  const safeTopic = path.basename(topic);
  const safeSlug = path.basename(slug);
  const filePath = path.join(NOTES_ROOT, subject, safeTopic, `${safeSlug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const subjects = getSubjects();
  const subj = subjects.find((s) => s.slug === subject);
  if (!subj) return null;

  const flat = subj.topics.flatMap((t) => t.notes);
  const idx = flat.findIndex((n) => n.topic === safeTopic && n.slug === safeSlug);
  const summary = flat[idx];
  if (!summary) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { body } = stripFrontmatter(raw);
  const headings = extractHeadings(body);
  const keyFacts = extractBullets(extractSection(body, "Key facts")).map(
    stripEditorialTag,
  );
  const commonlyConfused = extractBullets(
    extractSection(body, "Commonly confused"),
  ).map(stripEditorialTag);

  const prereqSection = extractSection(body, "Prerequisites");
  const noteDir = path.posix.dirname(summary.repoPath);
  const prerequisiteLinks: { label: string; href: string }[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)#]+\.md)(?:#[^)]*)?\)/g;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(prereqSection)) !== null) {
    const resolved = path.posix.normalize(path.posix.join(noteDir, match[2]));
    const href = repoPathToHref(resolved);
    if (href) prerequisiteLinks.push({ label: match[1].trim(), href });
  }

  return {
    ...summary,
    markdown: body.trim(),
    headings,
    keyFacts,
    commonlyConfused,
    prerequisiteLinks,
    prevNote:
      idx > 0
        ? {
            title: flat[idx - 1].title,
            href: flat[idx - 1].href,
            topicName: flat[idx - 1].topicName,
          }
        : null,
    nextNote:
      idx < flat.length - 1
        ? {
            title: flat[idx + 1].title,
            href: flat[idx + 1].href,
            topicName: flat[idx + 1].topicName,
          }
        : null,
  };
}

export function resolveNotesForDrawer(
  repoPaths: string[],
): { repoPath: string; title: string; topicName: string; subject: SubjectSlug; href: string; markdown: string; readingMinutes: number }[] {
  const unique = Array.from(new Set(repoPaths));
  const results = [];
  for (const rp of unique) {
    const m = rp.replace(/\\/g, "/").match(/^notes\/(os|dbms)\/([^/]+)\/([^/]+)\.md$/);
    if (!m) continue;
    const doc = getNoteDocument(m[1], m[2], m[3]);
    if (!doc) continue;
    results.push({
      repoPath: doc.repoPath,
      title: doc.title,
      topicName: doc.topicName,
      subject: doc.subject,
      href: doc.href,
      markdown: doc.markdown,
      readingMinutes: doc.readingMinutes,
    });
  }
  return results;
}

function enrichQuestionLinks(questions: QuizQuestion[]): QuizQuestion[] {
  const notesMap = getNotesByRepoPathMap();
  return questions.map((q) => ({
    ...q,
    sourceNoteLinks: q.sourceNotePaths
      .map((p) => {
        const note = notesMap.get(p);
        if (note) {
          return { title: note.title, href: note.href, repoPath: note.repoPath };
        }
        const href = repoPathToHref(p);
        if (!href) return null;
        return {
          title: path.posix.basename(p, ".md").replace(/-/g, " "),
          href,
          repoPath: p,
        };
      })
      .filter(
        (x): x is { title: string; href: string; repoPath: string } =>
          x !== null,
      ),
  }));
}

function collectPairedNotes(
  questions: QuizQuestion[],
): { title: string; href: string; topicName: string; repoPath: string }[] {
  const notesMap = getNotesByRepoPathMap();
  const seen = new Set<string>();
  const paired: {
    title: string;
    href: string;
    topicName: string;
    repoPath: string;
  }[] = [];

  for (const q of questions) {
    for (const p of q.sourceNotePaths) {
      if (seen.has(p)) continue;
      seen.add(p);
      const n = notesMap.get(p);
      if (n) {
        paired.push({
          title: n.title,
          href: n.href,
          topicName: n.topicName,
          repoPath: n.repoPath,
        });
      }
    }
  }
  return paired;
}

export function getAllQuizzes(): QuizDefinition[] {
  const subjects = getSubjects();
  const osSubj = subjects.find((s) => s.slug === "os");
  const dbmsSubj = subjects.find((s) => s.slug === "dbms");
  const osQMap = getOsQuestionsMap();

  const quizzes: QuizDefinition[] = [];

  // 1. Daily OS Quiz (curated mix across 3 real OS topics)
  const vmQs = (osQMap.get("virtual-memory") ?? []).slice(0, 3);
  const cpuQs = (osQMap.get("cpu-scheduling") ?? []).slice(0, 2);
  const dlQs = (osQMap.get("deadlocks") ?? []).slice(0, 2);
  const dailyOsQs = enrichQuestionLinks([...vmQs, ...cpuQs, ...dlQs]);

  quizzes.push({
    id: "daily-os",
    title: "Today's Operating Systems Quiz",
    shortTitle: "Daily OS Quiz",
    description:
      "Mixed drill on Virtual Memory (TLB & demand paging), CPU Scheduling, and Deadlocks — pulled directly from content/questions/os/.",
    kind: "daily",
    subject: "os",
    subjectName: "Operating Systems",
    topics: [
      {
        slug: "virtual-memory",
        name: "Virtual Memory",
        noteHref: "/notes/os/virtual-memory/tlb-and-effective-access-time",
      },
      {
        slug: "cpu-scheduling",
        name: "CPU Scheduling",
        noteHref: "/notes/os/cpu-scheduling/scheduler-types",
      },
      {
        slug: "deadlocks",
        name: "Deadlocks",
        noteHref: "/notes/os/deadlocks/deadlock-basics",
      },
    ],
    estimatedMinutes: Math.max(8, Math.round(dailyOsQs.length * 1.5)),
    questions: dailyOsQs,
    sourceLabel: "content/questions/os",
    pairedNotes: collectPairedNotes(dailyOsQs),
  });

  // 2. Daily DBMS Quiz (sample items grounded in notes/dbms/)
  const dailyDbmsQs = enrichQuestionLinks(DBMS_SAMPLE_QUESTIONS.slice(0, 6));
  quizzes.push({
    id: "daily-dbms",
    title: "Today's DBMS Quiz",
    shortTitle: "Daily DBMS Quiz",
    description:
      "Focused practice on BCNF, Two-phase Locking, Locks, Deadlocks, Three-schema Architecture, and B+ Trees — grounded in notes/dbms/.",
    kind: "daily",
    subject: "dbms",
    subjectName: "Database Management Systems",
    topics: [
      {
        slug: "normalization",
        name: "Normalization",
        noteHref: "/notes/dbms/normalization/boyce-codd-normal-form",
      },
      {
        slug: "concurrency-control",
        name: "Concurrency Control",
        noteHref: "/notes/dbms/concurrency-control/two-phase-locking",
      },
      {
        slug: "indexing",
        name: "Indexing",
        noteHref: "/notes/dbms/indexing/b-trees-and-b-plus-trees",
      },
    ],
    estimatedMinutes: 10,
    questions: dailyDbmsQs,
    sourceLabel: "Sample · notes/dbms",
    pairedNotes: collectPairedNotes(dailyDbmsQs),
  });

  // 3. Topic-wise OS quizzes (all 11 real OS topics)
  for (const t of osSubj?.topics ?? []) {
    const rawQs = osQMap.get(t.slug) ?? [];
    if (rawQs.length === 0) continue;
    const qs = enrichQuestionLinks(rawQs.slice(0, 8));
    const firstNote = t.notes[0];
    quizzes.push({
      id: `os-${t.slug}`,
      title: `${t.name} Quiz`,
      shortTitle: t.name,
      description: `Practice questions from Operating Systems → ${t.name}, paired directly with the topic notes.`,
      kind: "topic",
      subject: "os",
      subjectName: "Operating Systems",
      topics: [
        {
          slug: t.slug,
          name: t.name,
          noteHref: firstNote?.href ?? "/notes",
        },
      ],
      estimatedMinutes: Math.max(6, Math.round(qs.length * 1.5)),
      questions: qs,
      sourceLabel: `content/questions/os/${t.slug}`,
      pairedNotes: collectPairedNotes(qs),
    });
  }

  // 4. Topic-wise DBMS quizzes (topics with sample questions grounded in notes/dbms/)
  const dbmsByTopic = new Map<string, QuizQuestion[]>();
  for (const q of DBMS_SAMPLE_QUESTIONS) {
    const list = dbmsByTopic.get(q.topic) ?? [];
    list.push(q);
    dbmsByTopic.set(q.topic, list);
  }
  for (const t of dbmsSubj?.topics ?? []) {
    const rawQs = dbmsByTopic.get(t.slug);
    if (!rawQs || rawQs.length === 0) continue;
    const qs = enrichQuestionLinks(rawQs);
    const firstNote = t.notes[0];
    quizzes.push({
      id: `dbms-${t.slug}`,
      title: `${t.name} Quiz`,
      shortTitle: t.name,
      description: `Sample questions grounded strictly in notes/dbms/${t.slug}/ Markdown notes.`,
      kind: "topic",
      subject: "dbms",
      subjectName: "Database Management Systems",
      topics: [
        {
          slug: t.slug,
          name: t.name,
          noteHref: firstNote?.href ?? "/notes",
        },
      ],
      estimatedMinutes: Math.max(4, qs.length * 2),
      questions: qs,
      sourceLabel: `Sample · notes/dbms/${t.slug}`,
      pairedNotes: collectPairedNotes(qs),
    });
  }

  return quizzes;
}

export function getQuizById(id: string): QuizDefinition | null {
  return getAllQuizzes().find((q) => q.id === id) ?? null;
}

export function getRevisionCards(): RevisionCard[] {
  const cards: RevisionCard[] = [];
  const allNotes = getAllNoteSummaries();
  const priorityTopics = new Set([
    "virtual-memory",
    "cpu-scheduling",
    "deadlocks",
    "synchronization",
    "processes",
    "normalization",
    "concurrency-control",
    "indexing",
    "database-fundamentals",
    "transactions",
  ]);

  // Sort priority topics first so the default deck immediately feels high-yield
  const sortedNotes = [...allNotes].sort((a, b) => {
    const ap = priorityTopics.has(a.topic) ? 0 : 1;
    const bp = priorityTopics.has(b.topic) ? 0 : 1;
    if (ap !== bp) return ap - bp;
    return a.repoPath.localeCompare(b.repoPath);
  });

  for (const n of sortedNotes) {
    if (n.confusedCount === 0 && n.keyFactCount === 0) continue;
    const filePath = path.join(NOTES_ROOT, n.subject, n.topic, `${n.slug}.md`);
    if (!fs.existsSync(filePath)) continue;
    const { body } = stripFrontmatter(fs.readFileSync(filePath, "utf8"));

    const confused = extractBullets(extractSection(body, "Commonly confused"));
    for (let i = 0; i < Math.min(2, confused.length); i++) {
      const clean = stripEditorialTag(confused[i]);
      const colonIdx = clean.indexOf(":");
      if (colonIdx > 4 && colonIdx < 80) {
        const concept = clean.slice(0, colonIdx).replace(/\*\*/g, "").trim();
        const answer = clean.slice(colonIdx + 1).trim();
        cards.push({
          id: `${n.subject}-${n.topic}-${n.slug}-cc-${i}`,
          subject: n.subject,
          subjectName: n.subjectName,
          topic: n.topic,
          topicName: n.topicName,
          kind: "commonly-confused",
          front: `Distinguish: ${concept}`,
          back: answer,
          sourceTitle: n.title,
          sourceHref: n.href,
        });
      }
    }

    const facts = extractBullets(extractSection(body, "Key facts"));
    if (facts.length > 0) {
      const cleanFact = stripEditorialTag(facts[0]);
      cards.push({
        id: `${n.subject}-${n.topic}-${n.slug}-kf-0`,
        subject: n.subject,
        subjectName: n.subjectName,
        topic: n.topic,
        topicName: n.topicName,
        kind: "key-fact",
        front: `Core takeaway from "${n.title}" (${n.topicName})`,
        back: facts.slice(0, 3).map(stripEditorialTag).join(" · "),
        sourceTitle: n.title,
        sourceHref: n.href,
      });
      if (cleanFact.length > 20 && facts.length > 1 && cards.length < 48) {
        // Keep deck balanced without duplicating
      }
    }
  }

  // Add a few real OS oral interview prompts from content/questions/os/*/oral.json
  const oralTopics = ["virtual-memory", "cpu-scheduling", "deadlocks"];
  for (const t of oralTopics) {
    const oralPath = path.join(QUESTIONS_ROOT, "os", t, "oral.json");
    if (!fs.existsSync(oralPath)) continue;
    const raw = JSON.parse(fs.readFileSync(oralPath, "utf8")) as RawQuestionFile;
    for (const q of raw.questions.slice(0, 2)) {
      const summary =
        q.answer?.modelAnswerSummary ??
        q.answer?.markingPoints?.join(" ") ??
        q.explanationMarkdown ??
        "";
      const srcPath = q.sourceNotes?.[0];
      const note = srcPath ? getNotesByRepoPathMap().get(srcPath) : undefined;
      cards.push({
        id: q.id,
        subject: "os",
        subjectName: "Operating Systems",
        topic: t,
        topicName: note?.topicName ?? t.replace(/-/g, " "),
        kind: "oral-prompt",
        front: q.stemMarkdown.replace(/^>\s*\*Assumption:.*?\*\s*\n+/i, "").trim(),
        back: summary.replace(/\*\*/g, ""),
        sourceTitle: note?.title ?? t.replace(/-/g, " "),
        sourceHref: note?.href ?? "/notes",
      });
    }
  }

  return cards;
}

export function getSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [
    {
      id: "page-home",
      kind: "page",
      title: "Today's Dashboard",
      subtitle: "Daily quizzes, DSA challenges, streak heatmap & leaderboard",
      href: "/",
      badge: "Page",
    },
    {
      id: "page-notes",
      kind: "page",
      title: "Study Notes Library",
      subtitle: "Browse all 119 Operating Systems & DBMS notes",
      href: "/notes",
      badge: "Page",
    },
    {
      id: "page-quizzes",
      kind: "page",
      title: "Quizzes Hub",
      subtitle: "Daily subject quizzes and topic-wise practice",
      href: "/quizzes",
      badge: "Page",
    },
    {
      id: "page-revision",
      kind: "page",
      title: "Revision Cards",
      subtitle: "Key facts, commonly confused pairs & oral prompts",
      href: "/revision",
      badge: "Page",
    },
    {
      id: "page-dsa",
      kind: "page",
      title: "Daily DSA Challenges",
      subtitle: "Two daily coding problems linked to core CS notes",
      href: "/dsa",
      badge: "Page",
    },
    {
      id: "page-leaderboard",
      kind: "page",
      title: "Cohort Leaderboard",
      subtitle: "Weekly, monthly, and all-time cohort standings (sample data)",
      href: "/leaderboard",
      badge: "Page",
    },
  ];

  for (const d of DAILY_DSA_CHALLENGES) {
    items.push({
      id: `dsa-${d.id}`,
      kind: "dsa",
      title: d.title,
      subtitle: `${d.difficulty} · ${d.patterns.join(", ")}`,
      href: `/dsa?problem=${d.id}`,
      badge: "DSA",
    });
  }

  for (const q of getAllQuizzes()) {
    items.push({
      id: `quiz-${q.id}`,
      kind: "quiz",
      title: q.title,
      subtitle: `${q.subjectName} · ${q.questions.length} Qs · ${q.estimatedMinutes} min`,
      href: `/quiz/${q.id}`,
      badge: q.kind === "daily" ? "Daily Quiz" : "Quiz",
    });
  }

  for (const n of getAllNoteSummaries()) {
    items.push({
      id: `note-${n.repoPath}`,
      kind: "note",
      title: n.title,
      subtitle: `${n.subject === "os" ? "OS" : "DBMS"} / ${n.topicName}`,
      href: n.href,
      badge: n.subject === "os" ? "OS Note" : "DBMS Note",
    });
  }

  return items;
}
