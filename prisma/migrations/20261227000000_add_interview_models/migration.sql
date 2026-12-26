-- CreateEnum
CREATE TYPE "InterviewType" AS ENUM ('technical', 'system_design', 'dsa', 'behavioral', 'mixed');

-- CreateEnum
CREATE TYPE "InterviewStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "InterviewSpeaker" AS ENUM ('interviewer', 'candidate');

-- CreateTable
CREATE TABLE "InterviewSession" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "roleTitle" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "interviewType" "InterviewType" NOT NULL,
    "targetMinutes" INTEGER NOT NULL,
    "persona" TEXT NOT NULL,
    "resumeSummary" TEXT,
    "jobDescription" TEXT,
    "status" "InterviewStatus" NOT NULL DEFAULT 'ACTIVE',
    "ledger" JSONB NOT NULL,
    "avgWpm" DOUBLE PRECISION,
    "fillerCounts" JSONB,
    "totalDurationSec" INTEGER,
    "overallScore" DOUBLE PRECISION,
    "categoryScores" JSONB,
    "report" JSONB,
    "providerUsed" TEXT,
    "turnModel" TEXT,
    "reportModel" TEXT,
    "day" DATE NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "InterviewSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterviewTurn" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "index" INTEGER NOT NULL,
    "speaker" "InterviewSpeaker" NOT NULL,
    "text" TEXT NOT NULL,
    "decision" TEXT,
    "topic" TEXT,
    "durationSec" DOUBLE PRECISION,
    "wpm" DOUBLE PRECISION,
    "fillerCounts" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InterviewTurn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SharedInterview" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "sessionId" UUID NOT NULL,
    "includeBrief" BOOLEAN NOT NULL DEFAULT false,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SharedInterview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InterviewSession_userId_createdAt_idx" ON "InterviewSession"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "InterviewSession_userId_day_idx" ON "InterviewSession"("userId", "day");

-- CreateIndex
CREATE INDEX "InterviewTurn_sessionId_index_idx" ON "InterviewTurn"("sessionId", "index");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewTurn_sessionId_index_key" ON "InterviewTurn"("sessionId", "index");

-- CreateIndex
CREATE UNIQUE INDEX "SharedInterview_slug_key" ON "SharedInterview"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "SharedInterview_sessionId_key" ON "SharedInterview"("sessionId");

-- AddForeignKey
ALTER TABLE "InterviewSession" ADD CONSTRAINT "InterviewSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewTurn" ADD CONSTRAINT "InterviewTurn_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "InterviewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SharedInterview" ADD CONSTRAINT "SharedInterview_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "InterviewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- SQL-only constraints (see docs/architecture.md)
ALTER TABLE "InterviewSession" ADD CONSTRAINT "InterviewSession_bounds_check"
  CHECK ("targetMinutes" >= 5 AND "targetMinutes" <= 90 AND ("overallScore" IS NULL OR ("overallScore" >= 0 AND "overallScore" <= 10)));
ALTER TABLE "InterviewTurn" ADD CONSTRAINT "InterviewTurn_index_check"
  CHECK ("index" >= 0);
