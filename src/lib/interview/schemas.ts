import { z } from "zod";

export const INTERVIEW_TYPES = [
  "technical",
  "system_design",
  "dsa",
  "behavioral",
  "mixed",
] as const;
export type InterviewType = (typeof INTERVIEW_TYPES)[number];

export const INTERVIEW_LEVELS = [
  "Intern / New Grad",
  "Junior (0–2 yrs)",
  "Mid-Level (2–5 yrs)",
  "Senior (5+ yrs)",
  "Staff / Principal",
] as const;

export const INTERVIEW_PERSONAS = [
  "Warm & Encouraging",
  "Crisp & Analytical",
  "Bar-Raiser",
] as const;

export const PROVIDER_IDS = ["gemini", "groq", "openrouter"] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

export const PROVIDER_PREFERENCES = ["auto", ...PROVIDER_IDS] as const;
export type ProviderPreference = (typeof PROVIDER_PREFERENCES)[number];

export const TURN_DECISIONS = [
  "follow_up",
  "probe_deeper",
  "clarify",
  "pivot_topic",
  "wrap_up",
] as const;
export type TurnDecisionKind = (typeof TURN_DECISIONS)[number];

export const DIFFICULTY_LEVELS = ["easy", "medium", "hard"] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const RUBRIC_CRITERIA = [
  { key: "technical_knowledge", label: "Technical Knowledge", weight: 25 },
  { key: "communication_skills", label: "Communication Skills", weight: 20 },
  { key: "problem_solving", label: "Problem Solving & Trade-offs", weight: 20 },
  { key: "structure_clarity", label: "Structure & Clarity", weight: 15 },
  { key: "role_alignment", label: "Role / JD Alignment", weight: 10 },
  { key: "listening_adaptability", label: "Listening & Adaptability", weight: 10 },
] as const;
export type RubricCriterionKey = (typeof RUBRIC_CRITERIA)[number]["key"];

export const INTERVIEW_PRESETS = [
  {
    id: "sde-core",
    label: "SDE / Core CS",
    roleTitle: "Software Development Engineer (Core CS)",
    interviewType: "technical" as InterviewType,
    level: "Intern / New Grad",
    targetMinutes: 20,
    jobDescription:
      "Operating Systems (processes, threads, deadlocks, scheduling, virtual memory), DBMS (indexing, transactions, normalization, concurrency control), Computer Networks (TCP/UDP, HTTP, congestion control), and clean problem solving.",
  },
  {
    id: "dsa-algo",
    label: "DSA & Algorithms",
    roleTitle: "Software Engineer — DSA Round",
    interviewType: "dsa" as InterviewType,
    level: "Intern / New Grad",
    targetMinutes: 25,
    jobDescription:
      "Data structures and algorithms: sliding window, monotonic stack, binary search on answer, trees, graphs, shortest paths, dynamic programming, time and space complexity trade-offs.",
  },
  {
    id: "backend-sys",
    label: "Backend & System Design",
    roleTitle: "Backend Engineer",
    interviewType: "system_design" as InterviewType,
    level: "Mid-Level (2–5 yrs)",
    targetMinutes: 30,
    jobDescription:
      "Distributed APIs, SQL schema design, indexing, caching, transactions and isolation levels, TCP/HTTP latency, rate limiting, message queues, and reliability trade-offs.",
  },
  {
    id: "frontend",
    label: "Frontend Engineer",
    roleTitle: "Frontend Engineer (React / TypeScript)",
    interviewType: "technical" as InterviewType,
    level: "Junior (0–2 yrs)",
    targetMinutes: 20,
    jobDescription:
      "React rendering model, hooks, TypeScript type safety, browser networking (HTTP/TLS/CORS), accessibility, state architecture, and performance profiling.",
  },
  {
    id: "behavioral",
    label: "Behavioral",
    roleTitle: "Software Engineer — Behavioral Round",
    interviewType: "behavioral" as InterviewType,
    level: "Intern / New Grad",
    targetMinutes: 20,
    jobDescription:
      "Ownership, conflict resolution, debugging under pressure, collaboration, prioritization, learning from mistakes, and clear STAR storytelling.",
  },
] as const;

export const MAX_RESUME_CHARS = 24_000;
export const MAX_JD_CHARS = 12_000;
export const MAX_STORED_RESUME_CHARS = 6_000;
export const MAX_STORED_JD_CHARS = 4_000;
export const MAX_ANSWER_CHARS = 8_000;

export const PrepInputSchema = z.object({
  roleTitle: z.string().trim().min(2, "Enter a role title.").max(120),
  level: z.string().trim().min(2).max(60),
  interviewType: z.enum(INTERVIEW_TYPES),
  targetMinutes: z.number().int().min(10).max(60),
  persona: z.string().trim().min(2).max(60),
  preferredProvider: z.enum(PROVIDER_PREFERENCES).default("auto"),
  resumeText: z.string().max(MAX_RESUME_CHARS).optional().default(""),
  jobDescription: z.string().max(MAX_JD_CHARS).optional().default(""),
  resumeFileName: z.string().max(180).optional(),
});
export type PrepInput = z.infer<typeof PrepInputSchema>;

export const InterviewLedgerSchema = z.object({
  topicsPlanned: z.array(z.string().trim().min(1).max(120)).min(1).max(12),
  topicsCovered: z.array(z.string().trim().min(1).max(120)).max(12),
  currentTopic: z.string().trim().min(1).max(120),
  followUpDepth: z.number().int().min(0).max(5),
  currentDifficulty: z.enum(DIFFICULTY_LEVELS),
  weakSpots: z.array(z.string().trim().max(240)).max(20),
  strongSpots: z.array(z.string().trim().max(240)).max(20),
  targetQuestions: z.number().int().min(3).max(24),
  questionsAsked: z.number().int().min(1).max(30),
});
export type InterviewLedger = z.infer<typeof InterviewLedgerSchema>;

export const DeliveryMetricsSchema = z.object({
  durationSec: z.number().min(0).max(3600),
  wpm: z.number().min(0).max(400),
  wordCount: z.number().int().min(0).max(5000),
  fillerCounts: z.record(z.string(), z.number().int().min(0).max(500)),
});
export type DeliveryMetrics = z.infer<typeof DeliveryMetricsSchema>;

export const TurnRequestSchema = z.object({
  sessionId: z.string().uuid(),
  answerText: z.string().trim().min(1, "Say or type an answer before sending.").max(MAX_ANSWER_CHARS),
  metrics: DeliveryMetricsSchema.optional(),
  elapsedSec: z.number().min(0).max(7200).optional(),
  preferredProvider: z.enum(PROVIDER_PREFERENCES).optional(),
});
export type TurnRequest = z.infer<typeof TurnRequestSchema>;

export const PrepOutputSchema = z.object({
  openingQuestion: z.string().trim().min(10).max(900),
  topicsPlanned: z.array(z.string().trim().min(1).max(120)).min(2).max(8),
  initialTopic: z.string().trim().min(1).max(120),
  initialDifficulty: z.enum(DIFFICULTY_LEVELS),
  interviewerNote: z.string().trim().max(300).optional(),
});
export type PrepOutput = z.infer<typeof PrepOutputSchema>;

export const TurnDecisionSchema = z.object({
  spokenPrompt: z.string().trim().min(5).max(1100),
  decision: z.enum(TURN_DECISIONS),
  topic: z.string().trim().min(1).max(120),
  difficultyShift: z.enum(["easier", "steady", "harder"]),
  weakSpotNote: z.string().trim().max(240).optional(),
  strongSpotNote: z.string().trim().max(240).optional(),
});
export type TurnDecision = z.infer<typeof TurnDecisionSchema>;

export const RubricCriterionScoreSchema = z.object({
  key: z.enum([
    "technical_knowledge",
    "communication_skills",
    "problem_solving",
    "structure_clarity",
    "role_alignment",
    "listening_adaptability",
  ]),
  label: z.string().trim().min(1).max(80),
  weight: z.number().min(1).max(100),
  score: z.number().min(0).max(10),
  rationale: z.string().trim().min(1).max(900),
  evidenceQuotes: z.array(z.string().trim().max(400)).max(4),
});
export type RubricCriterionScore = z.infer<typeof RubricCriterionScoreSchema>;

export const QuestionReviewItemSchema = z.object({
  turnIndex: z.number().int().min(0),
  question: z.string().trim().min(1).max(1200),
  decision: z.string().trim().max(40).nullable().optional(),
  topic: z.string().trim().max(120).nullable().optional(),
  answerExcerpt: z.string().trim().max(2000),
  wentWell: z.string().trim().min(1).max(700),
  missing: z.string().trim().min(1).max(700),
  strongerAnswer: z.string().trim().min(1).max(1200),
});
export type QuestionReviewItem = z.infer<typeof QuestionReviewItemSchema>;

export const StudyPlanItemSchema = z.object({
  topic: z.string().trim().min(1).max(120),
  priority: z.enum(["high", "medium", "low"]),
  action: z.string().trim().min(1).max(600),
  drillPrompt: z.string().trim().max(400).optional(),
  noteTitle: z.string().trim().max(180).optional(),
  noteHref: z.string().trim().max(240).optional(),
});
export type StudyPlanItem = z.infer<typeof StudyPlanItemSchema>;

export const HireReadinessSchema = z.enum([
  "Strong Hire",
  "Hire",
  "Borderline",
  "Needs Practice",
]);
export type HireReadiness = z.infer<typeof HireReadinessSchema>;

export const InterviewReportSchema = z.object({
  overallScore: z.number().min(0).max(10),
  hireReadiness: HireReadinessSchema,
  executiveSummary: z.string().trim().min(10).max(1200),
  topStrengths: z.array(z.string().trim().min(1).max(280)).min(1).max(5),
  priorityGrowthAreas: z.array(z.string().trim().min(1).max(280)).min(1).max(5),
  criteria: z.array(RubricCriterionScoreSchema).length(6),
  deliverySummary: z.object({
    avgWpm: z.number().min(0).max(400),
    totalDurationSec: z.number().min(0),
    avgTurnDurationSec: z.number().min(0),
    totalFillers: z.number().int().min(0),
    fillerCounts: z.record(z.string(), z.number().int().min(0)),
    coachingNote: z.string().trim().min(1).max(700),
  }),
  questionReviews: z.array(QuestionReviewItemSchema).max(30),
  studyPlan: z.array(StudyPlanItemSchema).max(8),
  generatedBy: z.object({
    provider: z.string().max(40),
    turnModel: z.string().max(120).nullable().optional(),
    reportModel: z.string().max(120),
  }),
});
export type InterviewReport = z.infer<typeof InterviewReportSchema>;

export const ReportRequestSchema = z.object({
  sessionId: z.string().uuid(),
  preferredProvider: z.enum(PROVIDER_PREFERENCES).optional(),
});

export const ShareCreateSchema = z.object({
  sessionId: z.string().uuid(),
  includeBrief: z.boolean().optional().default(false),
});

export const ShareSnapshotSchema = z.object({
  roleTitle: z.string(),
  level: z.string(),
  interviewType: z.enum(INTERVIEW_TYPES),
  persona: z.string(),
  targetMinutes: z.number().int(),
  completedAt: z.string(),
  overallScore: z.number(),
  report: InterviewReportSchema,
  includeBrief: z.boolean(),
  resumeSummary: z.string().nullable().optional(),
  jobDescription: z.string().nullable().optional(),
});
export type ShareSnapshot = z.infer<typeof ShareSnapshotSchema>;

export interface TranscriptTurnRecord {
  index: number;
  speaker: "interviewer" | "candidate";
  text: string;
  decision?: string | null;
  topic?: string | null;
  durationSec?: number | null;
  wpm?: number | null;
  fillerCounts?: Record<string, number> | null;
}

export interface ProviderStatus {
  id: ProviderId;
  label: string;
  turnModel: string;
  reportModel: string;
  configured: boolean;
}

export interface ProvidersResponse {
  providers: ProviderStatus[];
  whisperAvailable: boolean;
  defaultProvider: ProviderId | null;
}

export function interviewTypeLabel(type: InterviewType): string {
  switch (type) {
    case "technical":
      return "Technical";
    case "system_design":
      return "System Design";
    case "dsa":
      return "DSA & Algorithms";
    case "behavioral":
      return "Behavioral";
    case "mixed":
      return "Mixed";
  }
}

export function decisionLabel(decision: string | null | undefined): string {
  switch (decision) {
    case "follow_up":
      return "Follow-up";
    case "probe_deeper":
      return "Deep dive";
    case "clarify":
      return "Clarify";
    case "pivot_topic":
      return "Pivot";
    case "wrap_up":
      return "Wrap up";
    default:
      return "Opening";
  }
}
