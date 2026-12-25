export type SubjectSlug = "os" | "dbms";

export interface TocHeading {
  depth: 2 | 3;
  text: string;
  id: string;
}

export interface NoteSummary {
  subject: SubjectSlug;
  subjectName: string;
  topic: string;
  topicName: string;
  slug: string;
  repoPath: string;
  href: string;
  title: string;
  status: "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";
  readingMinutes: number;
  keyFactCount: number;
  confusedCount: number;
}

export interface NoteDocument extends NoteSummary {
  markdown: string;
  headings: TocHeading[];
  keyFacts: string[];
  commonlyConfused: string[];
  prerequisiteLinks: { label: string; href: string }[];
  prevNote: { title: string; href: string; topicName: string } | null;
  nextNote: { title: string; href: string; topicName: string } | null;
}

export interface TopicInfo {
  slug: string;
  name: string;
  subject: SubjectSlug;
  subjectName: string;
  notes: NoteSummary[];
  questionCount: number;
}

export interface SubjectInfo {
  slug: SubjectSlug;
  name: string;
  description: string;
  topics: TopicInfo[];
  totalNotes: number;
  totalQuestions: number;
}

export type QuestionType = "MCQ_SINGLE" | "MSQ_MULTI" | "NUMERICAL";

export interface QuizOption {
  key: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  subject: SubjectSlug;
  topic: string;
  topicName: string;
  type: QuestionType;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  stemMarkdown: string;
  options?: QuizOption[];
  correctKeys?: string[];
  numericAnswer?: number;
  numericTolerance?: number;
  explanationMarkdown: string;
  sourceNotePaths: string[];
  sourceNoteLinks: { title: string; href: string; repoPath: string }[];
  estimatedSec: number;
  isSample?: boolean;
}

export interface QuizDefinition {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  kind: "daily" | "topic";
  subject: SubjectSlug;
  subjectName: string;
  topics: { slug: string; name: string; noteHref: string }[];
  estimatedMinutes: number;
  questions: QuizQuestion[];
  sourceLabel: string;
  pairedNotes: { title: string; href: string; topicName: string; repoPath: string }[];
}

export interface RevisionCard {
  id: string;
  subject: SubjectSlug;
  subjectName: string;
  topic: string;
  topicName: string;
  kind: "key-fact" | "commonly-confused" | "oral-prompt";
  front: string;
  back: string;
  sourceTitle: string;
  sourceHref: string;
}

export interface DsaChallenge {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  estimatedMinutes: number;
  patterns: string[];
  summary: string;
  prompt: string;
  examples: { input: string; output: string; explanation: string }[];
  constraints: string[];
  hints: string[];
  complexity: { approach: string; time: string; space: string }[];
  pairedNoteTitle: string;
  pairedNoteHref: string;
  pairedTopicLabel: string;
  isSample: true;
}

export interface CohortMember {
  id: string;
  name: string;
  initials: string;
  isCurrentUser?: boolean;
  streak: number;
  longestStreak: number;
  quizzesCompleted: number;
  dsaSolved: number;
  osAccuracy: number;
  dbmsAccuracy: number;
  weeklyPoints: number;
  monthlyPoints: number;
  allTimePoints: number;
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  label: string;
  quizzes: number;
  dsa: number;
  cards: number;
  notes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface SearchItem {
  id: string;
  kind: "note" | "quiz" | "dsa" | "page";
  title: string;
  subtitle: string;
  href: string;
  badge: string;
}
