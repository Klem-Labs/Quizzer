export type SubjectSlug = "os" | "dbms" | "cn" | "system-design";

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

export type QuestionType =
  | "MCQ_SINGLE"
  | "MSQ_MULTI"
  | "NUMERICAL"
  | "CODE_OUTPUT";

export interface QuizOption {
  key: string;
  text: string;
}

export interface NoteLink {
  title: string;
  href: string;
  repoPath: string;
}

/** A question with its answer key. Never pass this to a client component. */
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
  numericUnit?: string;
  explanationMarkdown: string;
  distractorRationales: Record<string, string>;
  sourceNotePaths: string[];
  sourceNoteLinks: NoteLink[];
  estimatedSec: number;
}

/** What quiz cards need. Contains no questions, so it is safe for the browser. */
export interface QuizSummary {
  id: string;
  title: string;
  description: string;
  kind: "daily" | "topic";
  /** Scheduled UTC day, for daily quizzes. */
  day?: string;
  subject: SubjectSlug;
  topics: { slug: string; name: string; noteHref: string }[];
  /** Questions in one attempt. */
  questionCount: number;
  /** Questions available to draw from. */
  bankSize: number;
  estimatedMinutes: number;
}

export interface Quiz extends QuizSummary {
  questions: QuizQuestion[];
  pairedNotes: (NoteLink & { topicName: string })[];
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

export interface DsaProblem {
  slug: string;
  number: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  concept: string;
  estimatedMinutes: number;
  /** Why the problem is worth solving. */
  why: string;
  hints: string[];
  url: string;
  note: { title: string; href: string; label: string } | null;
}

export type InterviewTypeSlug =
  | "technical"
  | "system_design"
  | "dsa"
  | "behavioral"
  | "mixed";

export interface CohortInterviewSummary {
  id: string;
  roleTitle: string;
  interviewType: InterviewTypeSlug;
  overallScore: number;
  points: number;
}

export interface CohortPointsBreakdown {
  quizzes: number;
  dsa: number;
  interviews: number;
}

export interface CohortMember {
  id: string;
  name: string;
  initials: string;
  leetcodeUsername: string | null;
  isCurrentUser: boolean;
  streak: number;
  longestStreak: number;
  quizzesCompleted: number;
  questionsCorrect: number;
  questionsTotal: number;
  dsaSolved: number;
  notesRead: number;
  cardsReviewed: number;
  interviewsStarted: number;
  interviewsCompleted: number;
  interviewsInProgress: number;
  interviewsAbandoned: number;
  interviewAvgScore: number | null;
  interviewBestScore: number | null;
  completedInterviews: CohortInterviewSummary[];
  /** Percentage by subject, or null before the first submitted quiz. */
  accuracy: Record<SubjectSlug, number | null>;
  overallAccuracy: number | null;
  points: { weekly: number; monthly: number; allTime: number };
  pointsBreakdown: {
    weekly: CohortPointsBreakdown;
    monthly: CohortPointsBreakdown;
    allTime: CohortPointsBreakdown;
  };
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  label: string;
  quizzes: number;
  dsa: number;
  interviews: number;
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

/** The signed-in member's progress, shared with client components. */
export interface MemberProgress {
  today: string;
  readNotes: string[];
  reviewedCardIds: string[];
  solvedDsa: string[];
  /** Latest result by quiz ID. The ranked attempt wins for daily quizzes. */
  quizzes: Record<string, { score: number; total: number; ranked: boolean }>;
  streak: number;
  longestStreak: number;
  activeToday: boolean;
}
