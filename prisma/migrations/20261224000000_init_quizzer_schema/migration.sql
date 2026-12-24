-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'ADMIN');

-- CreateEnum
CREATE TYPE "NoteStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('MCQ_SINGLE', 'MSQ_MULTI', 'NUMERICAL', 'CODE_OUTPUT', 'SQL_QUERY', 'INTERVIEW_ORAL');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "YieldTier" AS ENUM ('P0', 'P1', 'P2');

-- CreateEnum
CREATE TYPE "InterviewStyle" AS ENUM ('FUNDAMENTALS', 'NUMERICAL_GATE', 'OA_TRICK', 'SCENARIO_DEBUG', 'SYSTEM_TRADEOFF', 'CROSS_SUBJECT', 'SQL_PRACTICAL');

-- CreateEnum
CREATE TYPE "ContentScope" AS ENUM ('OFFICIAL', 'PRIVATE', 'UNLISTED_LINK', 'GROUP');

-- CreateEnum
CREATE TYPE "QuestionStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "GroundSource" AS ENUM ('REPO_NOTES', 'STANDARD_SYLLABUS', 'PLACEMENT_SQL');

-- CreateEnum
CREATE TYPE "Track" AS ENUM ('SERVICE_OA', 'PRODUCT_SDE', 'CORE_SYSTEMS', 'GATE');

-- CreateEnum
CREATE TYPE "QuizKind" AS ENUM ('TOPIC_QUIZ', 'DAILY_SPRINT', 'SUBJECT_MOCK', 'GRAND_OA', 'SQL_DRILL', 'CUSTOM');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subject" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Topic" (
    "id" UUID NOT NULL,
    "subjectId" UUID NOT NULL,
    "parentId" UUID,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "yieldTier" "YieldTier" NOT NULL DEFAULT 'P1',
    "isPostMonthOne" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Note" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sourcePath" TEXT NOT NULL,
    "status" "NoteStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedVersionId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NoteVersion" (
    "id" UUID NOT NULL,
    "noteId" UUID NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "contentHash" CHAR(64) NOT NULL,
    "gitCommitSha" TEXT,
    "keyFacts" JSONB,
    "commonlyConfused" JSONB,
    "prerequisitePaths" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" UUID NOT NULL,
    "externalKey" TEXT NOT NULL,
    "topicId" UUID NOT NULL,
    "type" "QuestionType" NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "yieldTier" "YieldTier" NOT NULL DEFAULT 'P1',
    "interviewStyle" "InterviewStyle" NOT NULL,
    "tracks" "Track"[],
    "groundedIn" "GroundSource" NOT NULL,
    "includeInQuizScore" BOOLEAN NOT NULL DEFAULT true,
    "status" "QuestionStatus" NOT NULL DEFAULT 'DRAFT',
    "scope" "ContentScope" NOT NULL DEFAULT 'OFFICIAL',
    "ownerId" UUID,
    "currentVersionId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionVersion" (
    "id" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "contentHash" CHAR(64) NOT NULL,
    "payload" JSONB NOT NULL,
    "gitCommitSha" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestionVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizDefinition" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "subjectId" UUID,
    "topicId" UUID,
    "quizKind" "QuizKind" NOT NULL,
    "scope" "ContentScope" NOT NULL DEFAULT 'OFFICIAL',
    "ownerId" UUID,
    "durationMinutes" INTEGER,
    "negativeMarkingFactor" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tracks" "Track"[],
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "QuizDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizDefinitionQuestion" (
    "id" UUID NOT NULL,
    "quizDefinitionId" UUID NOT NULL,
    "questionVersionId" UUID NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 1,
    "isScored" BOOLEAN NOT NULL DEFAULT true,
    "section" TEXT NOT NULL,

    CONSTRAINT "QuizDefinitionQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyllabusPlan" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "durationDays" INTEGER NOT NULL,
    "track" "Track" NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "SyllabusPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyllabusPlanDay" (
    "id" UUID NOT NULL,
    "syllabusPlanId" UUID NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "weekNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "isMilestone" BOOLEAN NOT NULL DEFAULT false,
    "estimatedMinutes" INTEGER NOT NULL,
    "minimumViableSummary" TEXT,
    "topicSlugs" TEXT[],
    "focusSummary" TEXT NOT NULL,
    "quizDefinitionId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "SyllabusPlanDay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_slug_key" ON "Subject"("slug");

-- CreateIndex
CREATE INDEX "Topic_parentId_idx" ON "Topic"("parentId");

-- CreateIndex
CREATE INDEX "Topic_yieldTier_isPostMonthOne_idx" ON "Topic"("yieldTier", "isPostMonthOne");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_id_subjectId_key" ON "Topic"("id", "subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_subjectId_parentId_slug_key" ON "Topic"("subjectId", "parentId", "slug") NULLS NOT DISTINCT;

-- CreateIndex
CREATE UNIQUE INDEX "Note_sourcePath_key" ON "Note"("sourcePath");

-- CreateIndex
CREATE INDEX "Note_status_idx" ON "Note"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Note_topicId_slug_key" ON "Note"("topicId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Note_publishedVersionId_id_key" ON "Note"("publishedVersionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "NoteVersion_noteId_versionNumber_key" ON "NoteVersion"("noteId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "NoteVersion_id_noteId_key" ON "NoteVersion"("id", "noteId");

-- CreateIndex
CREATE UNIQUE INDEX "Question_externalKey_key" ON "Question"("externalKey");

-- CreateIndex
CREATE INDEX "Question_topicId_difficulty_type_idx" ON "Question"("topicId", "difficulty", "type");

-- CreateIndex
CREATE INDEX "Question_yieldTier_status_idx" ON "Question"("yieldTier", "status");

-- CreateIndex
CREATE INDEX "Question_scope_ownerId_idx" ON "Question"("scope", "ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "Question_currentVersionId_id_key" ON "Question"("currentVersionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionVersion_questionId_versionNumber_key" ON "QuestionVersion"("questionId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionVersion_id_questionId_key" ON "QuestionVersion"("id", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuizDefinition_slug_key" ON "QuizDefinition"("slug");

-- CreateIndex
CREATE INDEX "QuizDefinition_quizKind_scope_idx" ON "QuizDefinition"("quizKind", "scope");

-- CreateIndex
CREATE INDEX "QuizDefinition_subjectId_topicId_idx" ON "QuizDefinition"("subjectId", "topicId");

-- CreateIndex
CREATE INDEX "QuizDefinition_ownerId_idx" ON "QuizDefinition"("ownerId");

-- CreateIndex
CREATE INDEX "QuizDefinitionQuestion_questionVersionId_idx" ON "QuizDefinitionQuestion"("questionVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuizDefinitionQuestion_quizDefinitionId_questionVersionId_key" ON "QuizDefinitionQuestion"("quizDefinitionId", "questionVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuizDefinitionQuestion_quizDefinitionId_sortOrder_key" ON "QuizDefinitionQuestion"("quizDefinitionId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SyllabusPlan_slug_key" ON "SyllabusPlan"("slug");

-- CreateIndex
CREATE INDEX "SyllabusPlanDay_quizDefinitionId_idx" ON "SyllabusPlanDay"("quizDefinitionId");

-- CreateIndex
CREATE UNIQUE INDEX "SyllabusPlanDay_syllabusPlanId_dayNumber_key" ON "SyllabusPlanDay"("syllabusPlanId", "dayNumber");

-- AddForeignKey
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_parentId_subjectId_fkey" FOREIGN KEY ("parentId", "subjectId") REFERENCES "Topic"("id", "subjectId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_publishedVersionId_id_fkey" FOREIGN KEY ("publishedVersionId", "id") REFERENCES "NoteVersion"("id", "noteId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteVersion" ADD CONSTRAINT "NoteVersion_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "Note"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_currentVersionId_id_fkey" FOREIGN KEY ("currentVersionId", "id") REFERENCES "QuestionVersion"("id", "questionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionVersion" ADD CONSTRAINT "QuestionVersion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizDefinition" ADD CONSTRAINT "QuizDefinition_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizDefinition" ADD CONSTRAINT "QuizDefinition_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizDefinition" ADD CONSTRAINT "QuizDefinition_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizDefinitionQuestion" ADD CONSTRAINT "QuizDefinitionQuestion_quizDefinitionId_fkey" FOREIGN KEY ("quizDefinitionId") REFERENCES "QuizDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizDefinitionQuestion" ADD CONSTRAINT "QuizDefinitionQuestion_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "QuestionVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyllabusPlanDay" ADD CONSTRAINT "SyllabusPlanDay_syllabusPlanId_fkey" FOREIGN KEY ("syllabusPlanId") REFERENCES "SyllabusPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyllabusPlanDay" ADD CONSTRAINT "SyllabusPlanDay_quizDefinitionId_fkey" FOREIGN KEY ("quizDefinitionId") REFERENCES "QuizDefinition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- SQL-only integrity constraints (see docs/architecture.md)
ALTER TABLE "User" ADD CONSTRAINT "User_email_lowercase_check" CHECK ("email" = lower("email"));
ALTER TABLE "NoteVersion" ADD CONSTRAINT "NoteVersion_contentHash_hex_check" CHECK ("contentHash" ~ '^[0-9a-f]{64}$');
ALTER TABLE "Question" ADD CONSTRAINT "Question_oral_not_scored_check" CHECK (("type" = 'INTERVIEW_ORAL') = (NOT "includeInQuizScore"));
ALTER TABLE "QuestionVersion" ADD CONSTRAINT "QuestionVersion_contentHash_hex_check" CHECK ("contentHash" ~ '^[0-9a-f]{64}$');
ALTER TABLE "QuizDefinition" ADD CONSTRAINT "QuizDefinition_negativeMarking_check" CHECK ("negativeMarkingFactor" >= 0 AND "negativeMarkingFactor" <= 1);
ALTER TABLE "QuizDefinitionQuestion" ADD CONSTRAINT "QuizDefinitionQuestion_scored_points_check" CHECK ((NOT "isScored" AND "points" = 0) OR ("isScored" AND "points" > 0));
ALTER TABLE "SyllabusPlanDay" ADD CONSTRAINT "SyllabusPlanDay_day_week_check" CHECK ("dayNumber" >= 1 AND "weekNumber" >= 1 AND "estimatedMinutes" > 0);

