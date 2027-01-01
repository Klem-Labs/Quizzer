import fs from "node:fs";
import path from "node:path";
import { formatDay, utcDay } from "./day";
import { getDsaProblems } from "./dsa";
import { getScheduleDay, getScheduleDays } from "./schedule";
import { SUBJECT_META, SUBJECT_SLUGS, isSubjectSlug } from "./subjects";
import type {
  NoteDocument,
  NoteSummary,
  Quiz,
  QuizQuestion,
  QuizSummary,
  RevisionCard,
  SearchItem,
  SubjectInfo,
  SubjectSlug,
  TocHeading,
  TopicInfo,
} from "./types";

interface RawSubjectJson {
  slug: SubjectSlug;
  name: string;
  description: string;
  topics: { slug: string; name: string; notes?: string[] }[];
}

interface RawQuestion {
  id: string;
  type: string;
  difficulty: QuizQuestion["difficulty"];
  stemMarkdown: string;
  options?: { key: string; text: string }[];
  answer?: {
    correctKeys?: string[];
    numericValue?: number;
    tolerance?: number;
    unit?: string;
    markingPoints?: string[];
    modelAnswerSummary?: string;
  };
  explanationMarkdown?: string;
  distractorRationales?: Record<string, string>;
  sourceNotes?: string[];
  estimatedSec?: number;
}

const NOTES_ROOT = path.join(process.cwd(), "notes");
const QUESTIONS_ROOT = path.join(process.cwd(), "content", "questions");
const MANIFEST_PATH = path.join(process.cwd(), "src", "generated", "content-manifest.json");

interface ContentManifest {
  schemaVersion: number;
  subjects: SubjectInfo[];
  revisionCards: RevisionCard[];
}

let _cachedManifest: ContentManifest | null | undefined = undefined;

function getManifest(): ContentManifest | null {
  if (process.env.QUIZZER_BUILD_MANIFEST === "1") return null;
  if (_cachedManifest !== undefined) return _cachedManifest;
  try {
    if (fs.existsSync(MANIFEST_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as ContentManifest;
      if (parsed?.schemaVersion === 1 && Array.isArray(parsed.subjects) && Array.isArray(parsed.revisionCards)) {
        _cachedManifest = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to live filesystem parsing if the manifest is missing or malformed.
  }
  _cachedManifest = null;
  return null;
}

/** Questions drawn from the bank for one topic quiz attempt. */
export const TOPIC_QUIZ_SIZE = 15;

const QUIZ_TYPES = new Set(["MCQ_SINGLE", "MSQ_MULTI", "NUMERICAL", "CODE_OUTPUT"]);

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
  const m = norm.match(/^notes\/([^/]+)\/([^/]+)\/([^/]+)\.md$/);
  if (!m || !isSubjectSlug(m[1])) return null;
  return `/notes/${m[1]}/${m[2]}/${m[3]}`;
}

function readSubjectJson(subject: SubjectSlug): RawSubjectJson | null {
  const jsonPath = path.join(NOTES_ROOT, subject, "_subject.json");
  if (!fs.existsSync(jsonPath)) return null;
  return JSON.parse(fs.readFileSync(jsonPath, "utf8")) as RawSubjectJson;
}

function readRawQuestions(subject: SubjectSlug, topic: string): RawQuestion[] {
  const dir = path.join(QUESTIONS_ROOT, subject, topic);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap(
      (f) =>
        (JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as {
          questions: RawQuestion[];
        }).questions,
    );
}

let _cachedSubjects: SubjectInfo[] | null = null;
let _cachedNotesMap: Map<string, NoteSummary> | null = null;
let _cachedBank: Map<string, QuizQuestion[]> | null = null;
let _cachedQuestionsById: Map<string, QuizQuestion> | null = null;
let _cachedCards: RevisionCard[] | null = null;
let _cachedNoteDocs: Map<string, NoteDocument> | null = null;
let _cachedTopicQuizzes: Quiz[] | null = null;
let _cachedDailyQuizzes: { day: string; quizzes: Quiz[] } | null = null;
let _cachedSearchIndex: { day: string; items: SearchItem[] } | null = null;

/** Auto-graded questions by "subject/topic". */
function getQuestionBank(): Map<string, QuizQuestion[]> {
  if (_cachedBank) return _cachedBank;
  const bank = new Map<string, QuizQuestion[]>();
  for (const subject of SUBJECT_SLUGS) {
    for (const topic of readSubjectJson(subject)?.topics ?? []) {
      bank.set(
        `${subject}/${topic.slug}`,
        readRawQuestions(subject, topic.slug)
          .filter((q) => QUIZ_TYPES.has(q.type))
          .map((q) => ({
            id: q.id,
            subject,
            topic: topic.slug,
            topicName: topic.name,
            type: q.type as QuizQuestion["type"],
            difficulty: q.difficulty,
            stemMarkdown: q.stemMarkdown,
            options: q.options,
            correctKeys: q.answer?.correctKeys,
            numericAnswer: q.answer?.numericValue,
            numericTolerance: q.answer?.tolerance,
            numericUnit: q.answer?.unit,
            explanationMarkdown: q.explanationMarkdown ?? "",
            distractorRationales: q.distractorRationales ?? {},
            sourceNotePaths: q.sourceNotes ?? [],
            sourceNoteLinks: [],
            estimatedSec: q.estimatedSec ?? 90,
          })),
      );
    }
  }
  _cachedBank = bank;
  return bank;
}

export function getQuestionsByIds(ids: string[]): QuizQuestion[] {
  _cachedQuestionsById ??= new Map(
    [...getQuestionBank().values()].flat().map((q) => [q.id, q]),
  );
  const byId = _cachedQuestionsById;
  return withNoteLinks(ids.flatMap((id) => byId.get(id) ?? []));
}

export function getSubjects(): SubjectInfo[] {
  if (_cachedSubjects) return _cachedSubjects;

  const manifest = getManifest();
  if (manifest) {
    _cachedSubjects = manifest.subjects;
    return _cachedSubjects;
  }

  const bank = getQuestionBank();
  const subjects: SubjectInfo[] = [];
  for (const slug of SUBJECT_SLUGS) {
    const raw = readSubjectJson(slug);
    if (!raw) continue;

    const topics: TopicInfo[] = [];
    let totalNotes = 0;
    let totalQuestions = 0;

    for (const t of raw.topics) {
      const topicDir = path.join(NOTES_ROOT, slug, t.slug);
      const notes: NoteSummary[] = [];

      if (fs.existsSync(topicDir)) {
        const orderIndex = new Map(
          (t.notes ?? []).map((noteSlug, index) => [noteSlug, index]),
        );
        const files = fs
          .readdirSync(topicDir)
          .filter((f) => f.endsWith(".md"))
          .sort((a, b) => {
            const aSlug = a.replace(/\.md$/, "");
            const bSlug = b.replace(/\.md$/, "");
            const aIdx = orderIndex.get(aSlug);
            const bIdx = orderIndex.get(bSlug);
            if (aIdx !== undefined && bIdx !== undefined) return aIdx - bIdx;
            if (aIdx !== undefined) return -1;
            if (bIdx !== undefined) return 1;
            return a.localeCompare(b);
          });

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

      const questionCount = bank.get(`${slug}/${t.slug}`)?.length ?? 0;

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
  if (!isSubjectSlug(subject)) return null;
  const safeTopic = path.basename(topic);
  const safeSlug = path.basename(slug);
  const cacheKey = `${subject}/${safeTopic}/${safeSlug}`;
  _cachedNoteDocs ??= new Map();
  const cached = _cachedNoteDocs.get(cacheKey);
  if (cached) return cached;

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

  const doc: NoteDocument = {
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
  _cachedNoteDocs.set(cacheKey, doc);
  return doc;
}

export function getPairedNoteSummaries(
  repoPaths: string[],
): { repoPath: string; title: string; topicName: string; href: string; readingMinutes: number }[] {
  const notes = getNotesByRepoPathMap();
  const unique = Array.from(new Set(repoPaths));
  return unique.flatMap((rp) => {
    const n = notes.get(rp);
    return n
      ? [
          {
            repoPath: n.repoPath,
            title: n.title,
            topicName: n.topicName,
            href: n.href,
            readingMinutes: n.readingMinutes,
          },
        ]
      : [];
  });
}

export function resolveNotesForDrawer(
  repoPaths: string[],
): { repoPath: string; title: string; topicName: string; subject: SubjectSlug; href: string; markdown: string; readingMinutes: number }[] {
  const unique = Array.from(new Set(repoPaths));
  const results = [];
  for (const rp of unique) {
    const m = rp.match(/^notes\/([^/]+)\/([^/]+)\/([^/]+)\.md$/);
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

function withNoteLinks(questions: QuizQuestion[]): QuizQuestion[] {
  const notes = getNotesByRepoPathMap();
  return questions.map((q) => ({
    ...q,
    sourceNoteLinks: q.sourceNotePaths.flatMap((p) => {
      const note = notes.get(p);
      return note
        ? [{ title: note.title, href: note.href, repoPath: note.repoPath }]
        : [];
    }),
  }));
}

function collectPairedNotes(questions: QuizQuestion[]): Quiz["pairedNotes"] {
  const notes = getNotesByRepoPathMap();
  const paths = new Set(questions.flatMap((q) => q.sourceNotePaths));
  return [...paths].flatMap((p) => {
    const n = notes.get(p);
    return n
      ? [{ title: n.title, href: n.href, topicName: n.topicName, repoPath: p }]
      : [];
  });
}

function getTopic(subject: SubjectSlug, slug: string): TopicInfo | undefined {
  return getSubjects()
    .find((s) => s.slug === subject)
    ?.topics.find((t) => t.slug === slug);
}

export function getTopicLinks(
  subject: SubjectSlug,
  slugs: string[],
): QuizSummary["topics"] {
  return slugs.flatMap((slug) => {
    const topic = getTopic(subject, slug);
    return topic
      ? [
          {
            slug,
            name: topic.name,
            noteHref: topic.notes[0]?.href ?? `/notes?subject=${subject}`,
          },
        ]
      : [];
  });
}

function toMinutes(questions: QuizQuestion[]): number {
  return Math.max(
    5,
    Math.round(questions.reduce((sum, q) => sum + q.estimatedSec, 0) / 60),
  );
}

export function dailyQuizId(day: string, subject: SubjectSlug): string {
  return `daily-${day}-${subject}`;
}

/** A day's quizzes, or none if the day is in the future or not scheduled. */
export function getDailyQuizzes(day: string): Quiz[] {
  const today = utcDay();
  if (day > today) return [];
  if (day === today && _cachedDailyQuizzes?.day === today) {
    return _cachedDailyQuizzes.quizzes;
  }
  const quizzes = (getScheduleDay(day)?.quizzes ?? []).map((entry) => {
    const questions = getQuestionsByIds(entry.questionIds);
    const topics = getTopicLinks(entry.subject, entry.topics);
    const description =
      topics.length > 2
        ? `${questions.length} questions: ${topics[0].name} + ${topics.length - 1} review topic${topics.length - 1 === 1 ? "" : "s"}.`
        : `${questions.length} questions on ${topics.map((t) => t.name).join(" and ")}.`;
    return {
      id: dailyQuizId(day, entry.subject),
      title: `${SUBJECT_META[entry.subject].short} Quiz, ${formatDay(day)}`,
      description,
      kind: "daily" as const,
      day,
      subject: entry.subject,
      topics,
      questionCount: questions.length,
      bankSize: questions.length,
      estimatedMinutes: toMinutes(questions),
      questions,
      pairedNotes: collectPairedNotes(questions),
    };
  });
  if (day === today) {
    _cachedDailyQuizzes = { day: today, quizzes };
  }
  return quizzes;
}

/** Expired daily quizzes from earlier scheduled days, newest first. */
export function getPastDailyQuizzes(today = utcDay()): Quiz[] {
  return getScheduleDays()
    .filter((d) => d.date < today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((d) => getDailyQuizzes(d.date));
}

function buildTopicQuiz(topic: TopicInfo): Quiz | null {
  const questions = getQuestionBank().get(`${topic.subject}/${topic.slug}`) ?? [];
  if (questions.length === 0) return null;
  const questionCount = Math.min(TOPIC_QUIZ_SIZE, questions.length);
  return {
    id: `${topic.subject}-${topic.slug}`,
    title: topic.name,
    description: `${questionCount} questions per attempt from a bank of ${questions.length}. Questions you have not seen come first.`,
    kind: "topic",
    subject: topic.subject,
    topics: getTopicLinks(topic.subject, [topic.slug]),
    questionCount,
    bankSize: questions.length,
    estimatedMinutes: Math.max(
      5,
      Math.round((toMinutes(questions) * questionCount) / questions.length),
    ),
    questions,
    pairedNotes: collectPairedNotes(questions),
  };
}

function getTopicQuizzes(): Quiz[] {
  if (_cachedTopicQuizzes) return _cachedTopicQuizzes;
  _cachedTopicQuizzes = getSubjects()
    .flatMap((s) => s.topics)
    .flatMap((t) => buildTopicQuiz(t) ?? []);
  return _cachedTopicQuizzes;
}

/** Drops the questions, so the result can be passed to client components. */
export function toQuizSummary(quiz: Quiz): QuizSummary {
  const summary: Partial<Quiz> = { ...quiz };
  delete summary.questions;
  delete summary.pairedNotes;
  return summary as QuizSummary;
}

export function getTopicQuizSummaries(): QuizSummary[] {
  return getTopicQuizzes().map(toQuizSummary);
}

export function getQuizById(id: string): Quiz | null {
  const daily = id.match(/^daily-(\d{4}-\d{2}-\d{2})-[a-z]+$/);
  if (daily) return getDailyQuizzes(daily[1]).find((q) => q.id === id) ?? null;
  return getTopicQuizzes().find((q) => q.id === id) ?? null;
}

export function getRevisionCards(): RevisionCard[] {
  if (_cachedCards) return _cachedCards;

  const manifest = getManifest();
  if (manifest) {
    _cachedCards = manifest.revisionCards;
    return _cachedCards;
  }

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
    }
  }

  // Oral interview prompts from content/questions/<subject>/<topic>/oral.json
  for (const topic of getSubjects().flatMap((s) => s.topics)) {
    for (const q of readRawQuestions(topic.subject, topic.slug)) {
      if (q.type !== "INTERVIEW_ORAL") continue;
      const note = getNotesByRepoPathMap().get(q.sourceNotes?.[0] ?? "");
      cards.push({
        id: q.id,
        subject: topic.subject,
        subjectName: topic.subjectName,
        topic: topic.slug,
        topicName: topic.name,
        kind: "oral-prompt",
        front: q.stemMarkdown.replace(/^>\s*\*Assumption:.*?\*\s*\n+/i, "").trim(),
        back: (
          q.answer?.modelAnswerSummary ??
          q.answer?.markingPoints?.join(" ") ??
          ""
        ).replace(/\*\*/g, ""),
        sourceTitle: note?.title ?? topic.name,
        sourceHref: note?.href ?? "/notes",
      });
    }
  }

  _cachedCards = cards;
  return cards;
}

export function getSearchIndex(): SearchItem[] {
  const today = utcDay();
  if (_cachedSearchIndex?.day === today) return _cachedSearchIndex.items;
  const pages: [string, string, string][] = [
    ["/", "Today", "Daily quizzes, DSA problems and streak"],
    ["/schedule", "Schedule", "Past and upcoming quizzes and DSA problems"],
    ["/notes", "Study Notes", "Browse notes by subject and topic"],
    ["/quizzes", "Quizzes", "Daily and topic-wise quizzes"],
    ["/revision", "Revision Cards", "Key facts, commonly confused pairs and oral prompts"],
    ["/dsa", "DSA Problems", "Today's two LeetCode problems"],
    ["/interview", "Mock Interview", "Audio interview setup"],
    ["/leaderboard", "Leaderboard", "Weekly, monthly and all-time standings"],
    ["/profile", "Profile", "Name, LeetCode username and password"],
  ];
  const quizzes = [...getDailyQuizzes(today), ...getTopicQuizzes()];
  const todaysProblems = new Set(getScheduleDay(today)?.dsa ?? []);

  const items: SearchItem[] = [
    ...pages.map(([href, title, subtitle]) => ({
      id: `page-${href}`,
      kind: "page" as const,
      title,
      subtitle,
      href,
      badge: "Page",
    })),
    ...getDsaProblems()
      .filter((d) => todaysProblems.has(d.slug))
      .map((d) => ({
        id: `dsa-${d.slug}`,
        kind: "dsa" as const,
        title: d.title,
        subtitle: `${d.difficulty} · ${d.concept}`,
        href: `/dsa?problem=${d.slug}`,
        badge: "DSA",
      })),
    ...quizzes.map((q) => ({
      id: `quiz-${q.id}`,
      kind: "quiz" as const,
      title: q.title,
      subtitle: `${SUBJECT_META[q.subject].name} · ${q.questionCount} questions · ${q.estimatedMinutes} min`,
      href: `/quiz/${q.id}`,
      badge: q.kind === "daily" ? "Daily quiz" : "Quiz",
    })),
    ...getAllNoteSummaries().map((n) => ({
      id: `note-${n.repoPath}`,
      kind: "note" as const,
      title: n.title,
      subtitle: `${SUBJECT_META[n.subject].short} / ${n.topicName}`,
      href: n.href,
      badge: `${SUBJECT_META[n.subject].short} note`,
    })),
  ];
  _cachedSearchIndex = { day: today, items };
  return items;
}
