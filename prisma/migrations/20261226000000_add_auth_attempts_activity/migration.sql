-- CreateEnum
CREATE TYPE "AttemptMode" AS ENUM ('PRACTICE', 'TIMED');

-- CreateEnum
CREATE TYPE "ActivityKind" AS ENUM ('NOTE_READ', 'CARD_REVIEWED', 'DSA_SOLVED');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "leetcodeUsername" TEXT,
ADD COLUMN     "passwordHash" TEXT;

-- CreateTable
CREATE TABLE "Session" (
    "tokenHash" CHAR(64) NOT NULL,
    "userId" UUID NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "QuizAttempt" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "quizId" TEXT NOT NULL,
    "subjectSlug" TEXT NOT NULL,
    "mode" "AttemptMode" NOT NULL,
    "isRanked" BOOLEAN NOT NULL DEFAULT false,
    "questionIds" TEXT[],
    "responses" JSONB,
    "score" INTEGER,
    "total" INTEGER NOT NULL,
    "startedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3),
    "submittedAt" TIMESTAMPTZ(3),
    "day" DATE,

    CONSTRAINT "QuizAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyActivity" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "kind" "ActivityKind" NOT NULL,
    "refId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "QuizAttempt_userId_quizId_idx" ON "QuizAttempt"("userId", "quizId");

-- CreateIndex
CREATE INDEX "QuizAttempt_day_idx" ON "QuizAttempt"("day");

-- CreateIndex
CREATE INDEX "StudyActivity_day_idx" ON "StudyActivity"("day");

-- CreateIndex
CREATE UNIQUE INDEX "StudyActivity_userId_kind_refId_day_key" ON "StudyActivity"("userId", "kind", "refId", "day");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyActivity" ADD CONSTRAINT "StudyActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- SQL-only constraints (see docs/architecture.md)

-- Only one attempt per member and quiz can count for the leaderboard.
CREATE UNIQUE INDEX "QuizAttempt_one_ranked_per_quiz_key" ON "QuizAttempt"("userId", "quizId") WHERE "isRanked";

-- A submitted attempt has a score and a day; an open attempt has neither.
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_submission_check"
  CHECK (("submittedAt" IS NULL) = ("score" IS NULL) AND ("submittedAt" IS NULL) = ("day" IS NULL));
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_score_range_check"
  CHECK ("total" > 0 AND ("score" IS NULL OR ("score" >= 0 AND "score" <= "total")));

ALTER TABLE "User" ADD CONSTRAINT "User_leetcodeUsername_check"
  CHECK ("leetcodeUsername" ~ '^[A-Za-z0-9_-]{1,40}$');
