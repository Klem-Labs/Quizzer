import { createHash } from "node:crypto";
import { z } from "zod";

export const QUESTION_TYPES = [
  "MCQ_SINGLE",
  "MSQ_MULTI",
  "NUMERICAL",
  "CODE_OUTPUT",
  "SQL_QUERY",
  "INTERVIEW_ORAL",
] as const;

export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
export const YIELD_TIERS = ["P0", "P1", "P2"] as const;
export const INTERVIEW_STYLES = [
  "FUNDAMENTALS",
  "NUMERICAL_GATE",
  "OA_TRICK",
  "SCENARIO_DEBUG",
  "SYSTEM_TRADEOFF",
  "CROSS_SUBJECT",
  "SQL_PRACTICAL",
] as const;
export const TRACKS = ["SERVICE_OA", "PRODUCT_SDE", "CORE_SYSTEMS", "GATE"] as const;
export const GROUND_SOURCES = ["REPO_NOTES", "STANDARD_SYLLABUS", "PLACEMENT_SQL"] as const;
export const QUESTION_STATUSES = ["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"] as const;
export const QUIZ_KINDS = [
  "TOPIC_QUIZ",
  "DAILY_SPRINT",
  "SUBJECT_MOCK",
  "GRAND_OA",
  "SQL_DRILL",
  "CUSTOM",
] as const;

export const QuestionTypeSchema = z.enum(QUESTION_TYPES);
export const DifficultySchema = z.enum(DIFFICULTIES);
export const YieldTierSchema = z.enum(YIELD_TIERS);
export const InterviewStyleSchema = z.enum(INTERVIEW_STYLES);
export const TrackSchema = z.enum(TRACKS);
export const GroundSourceSchema = z.enum(GROUND_SOURCES);
export const QuestionStatusSchema = z.enum(QUESTION_STATUSES);
export const QuizKindSchema = z.enum(QUIZ_KINDS);

const KebabIdSchema = z
  .string()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Must be lowercase kebab-case");

const OptionKeySchema = z.enum(["A", "B", "C", "D", "E"]);

const OptionSchema = z.object({
  key: OptionKeySchema,
  text: z.string().min(1),
});

const BaseQuestionFields = {
  id: KebabIdSchema,
  difficulty: DifficultySchema,
  yieldTier: YieldTierSchema,
  interviewStyle: InterviewStyleSchema,
  tracks: z.array(TrackSchema).min(1),
  groundedIn: GroundSourceSchema,
  sourceNotes: z.array(z.string().min(1)),
  assetPaths: z.array(z.string().startsWith("/content-assets/")).optional(),
  estimatedSec: z.number().int().positive().max(3600),
  stemMarkdown: z.string().min(5),
  explanationMarkdown: z.string().min(1),
  trapTag: KebabIdSchema,
  tags: z.array(z.string().min(1)),
  status: QuestionStatusSchema,
  /** True only for questions migrated verbatim from legacy Markdown quizzes. */
  legacyImport: z.boolean().optional(),
};

function checkCommonGrounding(
  q: { groundedIn: z.infer<typeof GroundSourceSchema>; sourceNotes: string[] },
  ctx: z.RefinementCtx,
): void {
  if (q.groundedIn === "REPO_NOTES" && q.sourceNotes.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["sourceNotes"],
      message: "sourceNotes must be non-empty when groundedIn is REPO_NOTES",
    });
  }
  if (q.groundedIn !== "REPO_NOTES" && q.sourceNotes.length > 0) {
    ctx.addIssue({
      code: "custom",
      path: ["sourceNotes"],
      message: "sourceNotes must be empty when groundedIn is not REPO_NOTES",
    });
  }
}

function checkChoiceDistractors(
  options: Array<{ key: string }>,
  correctKeys: string[],
  distractorRationales: Record<string, string>,
  requireAllRationales: boolean,
  ctx: z.RefinementCtx,
): void {
  const optionKeys = new Set(options.map((o) => o.key));
  if (optionKeys.size !== options.length) {
    ctx.addIssue({ code: "custom", path: ["options"], message: "Option keys must be unique" });
  }
  for (const key of correctKeys) {
    if (!optionKeys.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["answer", "correctKeys"],
        message: `Correct key "${key}" does not exist in options`,
      });
    }
  }
  if (!requireAllRationales) return;
  const wrongKeys = options.map((o) => o.key).filter((k) => !correctKeys.includes(k));
  for (const wrongKey of wrongKeys) {
    const rationale = distractorRationales[wrongKey];
    if (!rationale || rationale.trim().length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["distractorRationales", wrongKey],
        message: `Missing distractor rationale for wrong option "${wrongKey}"`,
      });
    }
  }
}

export const McqSingleQuestionSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal("MCQ_SINGLE"),
    includeInQuizScore: z.literal(true),
    options: z.array(OptionSchema).length(4),
    answer: z.object({
      correctKeys: z.array(OptionKeySchema).length(1),
    }),
    distractorRationales: z.record(z.string(), z.string()),
  })
  .superRefine((q, ctx) => {
    checkCommonGrounding(q, ctx);
    checkChoiceDistractors(
      q.options,
      q.answer.correctKeys,
      q.distractorRationales,
      !q.legacyImport,
      ctx,
    );
  });

export const CodeOutputQuestionSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal("CODE_OUTPUT"),
    includeInQuizScore: z.literal(true),
    language: z.enum(["cpp", "java", "python", "c", "sql"]),
    options: z.array(OptionSchema).length(4),
    answer: z.object({
      correctKeys: z.array(OptionKeySchema).length(1),
    }),
    distractorRationales: z.record(z.string(), z.string()),
  })
  .superRefine((q, ctx) => {
    checkCommonGrounding(q, ctx);
    checkChoiceDistractors(
      q.options,
      q.answer.correctKeys,
      q.distractorRationales,
      !q.legacyImport,
      ctx,
    );
  });

export const MsqMultiQuestionSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal("MSQ_MULTI"),
    includeInQuizScore: z.literal(true),
    options: z.array(OptionSchema).min(4).max(5),
    answer: z.object({
      correctKeys: z.array(OptionKeySchema).min(2),
    }),
    distractorRationales: z.record(z.string(), z.string()),
  })
  .superRefine((q, ctx) => {
    checkCommonGrounding(q, ctx);
    if (new Set(q.answer.correctKeys).size !== q.answer.correctKeys.length) {
      ctx.addIssue({
        code: "custom",
        path: ["answer", "correctKeys"],
        message: "MSQ correctKeys must be unique",
      });
    }
    checkChoiceDistractors(
      q.options,
      q.answer.correctKeys,
      q.distractorRationales,
      !q.legacyImport,
      ctx,
    );
  });

export const NumericalQuestionSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal("NUMERICAL"),
    includeInQuizScore: z.literal(true),
    answer: z.object({
      numericValue: z.number().finite(),
      tolerance: z.number().nonnegative(),
      unit: z.string().optional(),
    }),
  })
  .superRefine((q, ctx) => {
    checkCommonGrounding(q, ctx);
  });

export const InterviewOralQuestionSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal("INTERVIEW_ORAL"),
    includeInQuizScore: z.literal(false),
    targetSpeakSec: z.number().int().positive().max(600),
    answer: z.object({
      markingPoints: z.array(z.string().min(1)).min(1),
      redFlags: z.array(z.string().min(1)),
      followUps: z
        .array(
          z.discriminatedUnion("condition", [
            z.object({
              condition: z.literal("IF_MISSED"),
              question: z.string().min(1),
              hint: z.string().min(1),
            }),
            z.object({
              condition: z.literal("IF_NAILED"),
              question: z.string().min(1),
              expectedDirection: z.string().min(1),
            }),
            z.object({
              condition: z.literal("GENERAL"),
              question: z.string().min(1),
              expectedDirection: z.string().min(1),
            }),
          ]),
        )
        .min(1),
      modelAnswerSummary: z.string().min(1),
    }),
  })
  .superRefine((q, ctx) => {
    checkCommonGrounding(q, ctx);
  });

const SqlScalarSchema = z.union([z.string(), z.number().finite(), z.null()]);

export const SqlComparisonSchema = z.object({
  orderMatters: z.boolean(),
  columnOrderMatters: z.boolean(),
  aliasStrict: z.boolean(),
  floatTolerance: z.number().nonnegative(),
  distinctRequired: z.boolean(),
});

export const SqlTestCaseSchema = z.object({
  name: z.string().min(1),
  isSample: z.boolean(),
  seedSql: z.string().min(1),
  expectedColumns: z.array(z.string().min(1)).min(1),
  expectedRows: z.array(z.array(SqlScalarSchema)),
});

export const SqlQueryQuestionSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal("SQL_QUERY"),
    includeInQuizScore: z.literal(true),
    sqlDialect: z.literal("sqlite"),
    schemaPreview: z.string().min(1),
    schemaSql: z.string().min(1),
    solutionSql: z.string().min(1),
    comparison: SqlComparisonSchema,
    testCases: z.array(SqlTestCaseSchema).min(2),
    hintMarkdown: z.string().optional(),
    commonMistakes: z.array(z.string().min(1)),
    starterSql: z.string().optional(),
  })
  .superRefine((q, ctx) => {
    checkCommonGrounding(q, ctx);
    const hasSample = q.testCases.some((tc) => tc.isSample);
    const hasHidden = q.testCases.some((tc) => !tc.isSample);
    if (!hasSample) {
      ctx.addIssue({
        code: "custom",
        path: ["testCases"],
        message: "SQL_QUERY requires at least one visible sample test case (isSample: true)",
      });
    }
    if (!hasHidden) {
      ctx.addIssue({
        code: "custom",
        path: ["testCases"],
        message: "SQL_QUERY requires at least one hidden edge-case test case (isSample: false)",
      });
    }
    for (let i = 0; i < q.testCases.length; i++) {
      const tc = q.testCases[i];
      for (let r = 0; r < tc.expectedRows.length; r++) {
        if (tc.expectedRows[r].length !== tc.expectedColumns.length) {
          ctx.addIssue({
            code: "custom",
            path: ["testCases", i, "expectedRows", r],
            message: `Row length (${tc.expectedRows[r].length}) does not match expectedColumns length (${tc.expectedColumns.length})`,
          });
        }
      }
    }
  });

export const QuestionSchema = z.discriminatedUnion("type", [
  McqSingleQuestionSchema,
  CodeOutputQuestionSchema,
  MsqMultiQuestionSchema,
  NumericalQuestionSchema,
  InterviewOralQuestionSchema,
  SqlQueryQuestionSchema,
]);

export type CanonicalQuestion = z.infer<typeof QuestionSchema>;
export type SqlQueryQuestion = z.infer<typeof SqlQueryQuestionSchema>;
export type SqlComparison = z.infer<typeof SqlComparisonSchema>;
export type SqlTestCase = z.infer<typeof SqlTestCaseSchema>;

export const QuestionBankFileSchema = z.object({
  schemaVersion: z.literal(1),
  subject: KebabIdSchema,
  topic: KebabIdSchema,
  difficulty: DifficultySchema.optional(),
  questions: z.array(QuestionSchema).min(1),
});

export type QuestionBankFile = z.infer<typeof QuestionBankFileSchema>;

export const SyllabusFileSchema = z.object({
  schemaVersion: z.literal(1),
  subjects: z.array(
    z.object({
      slug: KebabIdSchema,
      name: z.string().min(1),
      description: z.string().optional(),
      sortOrder: z.number().int().nonnegative(),
      topics: z.array(
        z.object({
          slug: KebabIdSchema,
          name: z.string().min(1),
          sortOrder: z.number().int().nonnegative(),
          yieldTier: YieldTierSchema,
          isPostMonthOne: z.boolean(),
        }),
      ),
    }),
  ),
});

export type SyllabusFile = z.infer<typeof SyllabusFileSchema>;

export const ThirtyDayPlanFileSchema = z.object({
  schemaVersion: z.literal(1),
  slug: KebabIdSchema,
  name: z.string().min(1),
  description: z.string().optional(),
  durationDays: z.number().int().positive(),
  track: TrackSchema,
  isDefault: z.boolean(),
  days: z.array(
    z.object({
      dayNumber: z.number().int().positive(),
      weekNumber: z.number().int().positive(),
      title: z.string().min(1),
      isMilestone: z.boolean(),
      estimatedMinutes: z.number().int().positive(),
      minimumViableSummary: z.string().optional(),
      topicSlugs: z.array(z.string().min(1)),
      focusSummary: z.string().min(1),
      quizSlug: z.string().min(1).optional(),
    }),
  ),
});

export type ThirtyDayPlanFile = z.infer<typeof ThirtyDayPlanFileSchema>;

export const OfficialQuizzesFileSchema = z.object({
  schemaVersion: z.literal(1),
  quizzes: z.array(
    z.object({
      slug: KebabIdSchema,
      title: z.string().min(1),
      description: z.string().optional(),
      subjectSlug: KebabIdSchema.optional(),
      topicSlug: KebabIdSchema.optional(),
      quizKind: QuizKindSchema,
      durationMinutes: z.number().int().positive().optional(),
      negativeMarkingFactor: z.number().min(0).max(1).default(0),
      tracks: z.array(TrackSchema).min(1),
      items: z
        .array(
          z.object({
            questionId: KebabIdSchema,
            sortOrder: z.number().int().positive(),
            points: z.number().int().nonnegative(),
            isScored: z.boolean(),
            section: z.string().min(1),
          }),
        )
        .min(1),
    }),
  ),
});

export type OfficialQuizzesFile = z.infer<typeof OfficialQuizzesFileSchema>;

export const DsaFileSchema = z.object({
  schemaVersion: z.literal(1),
  problems: z.array(
    z.strictObject({
      /** LeetCode slug, checked by `npm run dsa:verify`. */
      slug: KebabIdSchema,
      number: z.number().int().positive(),
      title: z.string().min(1),
      difficulty: z.enum(["Easy", "Medium", "Hard"]),
      concept: z.string().min(1),
      estimatedMinutes: z.number().int().positive().max(120),
      why: z.string().min(1),
      hints: z.array(z.string().min(1)).min(1),
      /** Repo path of a related core CS note. */
      note: z.string().startsWith("notes/").optional(),
    }),
  ),
});

export type DsaFile = z.infer<typeof DsaFileSchema>;

export const DAILY_CURRENT_COUNT = 9;
export const DAILY_REVIEW_COUNT = 6;
export const DAILY_QUIZ_SIZE = DAILY_CURRENT_COUNT + DAILY_REVIEW_COUNT;

/** Every topic needs this many scorable questions. INTERVIEW_ORAL does not count. */
export const MIN_QUESTIONS_PER_TOPIC = 25;

export const ScheduleFileSchema = z.object({
  schemaVersion: z.literal(1),
  days: z.array(
    z.strictObject({
      /** UTC day. It starts at 00:00 GMT, which is 5:30 AM IST. */
      date: z.iso.date(),
      quizzes: z
        .array(
          z.strictObject({
            subject: KebabIdSchema,
            topics: z.array(KebabIdSchema).min(1),
            // Legacy scheduled days have 10 questions; new spiral days have 15 (or 9 on a subject's Day 1).
            questionIds: z.array(KebabIdSchema).min(DAILY_CURRENT_COUNT).max(DAILY_QUIZ_SIZE),
          }),
        )
        .length(2),
      dsa: z.array(KebabIdSchema).length(2),
    }),
  ),
});

export type ScheduleFile = z.infer<typeof ScheduleFileSchema>;

/** Deterministic JSON serialization (sorted object keys) for SHA-256 content hashing. */
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(obj[k])}`).join(",")}}`;
}

export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function normalizeStem(stem: string): string {
  return stem
    .toLowerCase()
    .replace(/`[^`]*`/g, " ")
    .replace(/\$[^$]*\$/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
