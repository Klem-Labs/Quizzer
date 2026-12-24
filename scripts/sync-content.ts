import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { config as loadEnv } from "dotenv";
import {
  canonicalStringify,
  OfficialQuizzesFileSchema,
  type OfficialQuizzesFile,
  QuestionBankFileSchema,
  type QuestionBankFile,
  sha256Hex,
  SyllabusFileSchema,
  type SyllabusFile,
  ThirtyDayPlanFileSchema,
  type ThirtyDayPlanFile,
} from "./lib/content-schema";
import { extractNoteMetadata } from "./lib/markdown-notes";

loadEnv({ path: [".env.local", ".env"], quiet: true });

const REPO_ROOT = process.cwd();
const NOTES_ROOT = path.join(REPO_ROOT, "notes");
const QUESTIONS_ROOT = path.join(REPO_ROOT, "content", "questions");
const SYLLABUS_FILE = path.join(REPO_ROOT, "content", "syllabus", "syllabus.json");
const PLAN_FILE = path.join(REPO_ROOT, "content", "syllabus", "30-day-plan.json");
const QUIZZES_FILE = path.join(REPO_ROOT, "content", "quizzes", "official-quizzes.json");
const DRY_RUN = process.argv.includes("--dry-run");

interface SubjectMeta {
  slug: string;
  name: string;
  description?: string;
  sortOrder: number;
  topics: Array<{
    slug: string;
    name: string;
    sortOrder: number;
    yieldTier: "P0" | "P1" | "P2";
    isPostMonthOne: boolean;
  }>;
}

function getGitCommitSha(): string | null {
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString("utf8")
      .trim();
  } catch {
    return null;
  }
}

function walkJsonFiles(dir: string, results: string[] = []): string[] {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJsonFiles(full, results);
    else if (entry.isFile() && entry.name.endsWith(".json")) results.push(full);
  }
  return results.sort();
}

function walkNoteMarkdownFiles(dir: string, results: string[] = []): string[] {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "assets") continue;
      walkNoteMarkdownFiles(full, results);
    } else if (entry.isFile() && entry.name.endsWith(".md") && full !== path.join(NOTES_ROOT, "README.md")) {
      results.push(full);
    }
  }
  return results.sort();
}

function loadSubjects(syllabus: SyllabusFile | null): SubjectMeta[] {
  if (syllabus) {
    return syllabus.subjects;
  }

  const subjects: SubjectMeta[] = [];
  if (!existsSync(NOTES_ROOT)) return subjects;

  const subjectDirs = readdirSync(NOTES_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  subjectDirs.forEach((dirName, idx) => {
    const metaFile = path.join(NOTES_ROOT, dirName, "_subject.json");
    if (!existsSync(metaFile)) return;
    const raw = JSON.parse(readFileSync(metaFile, "utf8")) as {
      slug: string;
      name: string;
      description?: string;
      topics: Array<{ slug: string; name: string }>;
    };
    subjects.push({
      slug: raw.slug,
      name: raw.name,
      description: raw.description,
      sortOrder: idx,
      topics: raw.topics.map((t, tIdx) => ({
        slug: t.slug,
        name: t.name,
        sortOrder: tIdx,
        yieldTier: "P1",
        isPostMonthOne: false,
      })),
    });
  });

  return subjects;
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

async function main(): Promise<void> {
  const gitCommitSha = getGitCommitSha();

  const syllabus: SyllabusFile | null = existsSync(SYLLABUS_FILE)
    ? SyllabusFileSchema.parse(JSON.parse(readFileSync(SYLLABUS_FILE, "utf8")))
    : null;
  const plan: ThirtyDayPlanFile | null = existsSync(PLAN_FILE)
    ? ThirtyDayPlanFileSchema.parse(JSON.parse(readFileSync(PLAN_FILE, "utf8")))
    : null;
  const quizzesFile: OfficialQuizzesFile | null = existsSync(QUIZZES_FILE)
    ? OfficialQuizzesFileSchema.parse(JSON.parse(readFileSync(QUIZZES_FILE, "utf8")))
    : null;

  const subjects = loadSubjects(syllabus);
  const noteFiles = walkNoteMarkdownFiles(NOTES_ROOT);
  const questionBanks: QuestionBankFile[] = walkJsonFiles(QUESTIONS_ROOT).map((fp) =>
    QuestionBankFileSchema.parse(JSON.parse(readFileSync(fp, "utf8"))),
  );

  // Ensure any subject/topic referenced by question banks exists in the subject list.
  const subjectMap = new Map(subjects.map((s) => [s.slug, s]));
  for (const bank of questionBanks) {
    let subj = subjectMap.get(bank.subject);
    if (!subj) {
      subj = {
        slug: bank.subject,
        name: titleFromSlug(bank.subject),
        sortOrder: subjects.length,
        topics: [],
      };
      subjects.push(subj);
      subjectMap.set(bank.subject, subj);
    }
    if (!subj.topics.some((t) => t.slug === bank.topic)) {
      const inferredTier = bank.questions[0]?.yieldTier ?? "P1";
      subj.topics.push({
        slug: bank.topic,
        name: titleFromSlug(bank.topic),
        sortOrder: subj.topics.length,
        yieldTier: inferredTier,
        isPostMonthOne: inferredTier === "P2",
      });
    }
  }

  const allQuestions = questionBanks.flatMap((bank) =>
    bank.questions.map((q) => ({ subject: bank.subject, topic: bank.topic, q })),
  );

  if (DRY_RUN) {
    const counts = new Map<string, number>();
    for (const { subject, q } of allQuestions) {
      const key = `${subject} | ${q.type} | ${q.difficulty} | scored=${q.includeInQuizScore}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    console.log("content:sync --dry-run summary:");
    console.log(`  gitCommitSha: ${gitCommitSha ?? "(unknown)"}`);
    console.log(`  subjects:     ${subjects.length}`);
    console.log(`  topics:       ${subjects.reduce((acc, s) => acc + s.topics.length, 0)}`);
    console.log(`  notes:        ${noteFiles.length}`);
    console.log(`  questions:    ${allQuestions.length}`);
    console.log(`  quizzes:      ${quizzesFile?.quizzes.length ?? 0}`);
    console.log(`  syllabusPlan: ${plan ? `${plan.slug} (${plan.days.length} days)` : "(none)"}`);
    if (counts.size > 0) {
      console.log("\n  Question breakdown:");
      for (const [k, v] of [...counts.entries()].sort()) {
        console.log(`    ${k}: ${v}`);
      }
    }
    return;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local or pass --dry-run.");
  }

  const { prisma } = await import("../src/lib/db");

  let notesCreated = 0;
  let noteVersionsCreated = 0;
  let questionsCreated = 0;
  let questionVersionsCreated = 0;
  let questionsUnchanged = 0;

  try {
    // 1. Upsert Subjects and Topics.
    const topicIdByKey = new Map<string, string>();
    const subjectIdBySlug = new Map<string, string>();

    for (const subj of subjects) {
      const upsertedSubj = await prisma.subject.upsert({
        where: { slug: subj.slug },
        update: { name: subj.name, sortOrder: subj.sortOrder },
        create: { slug: subj.slug, name: subj.name, sortOrder: subj.sortOrder },
      });
      subjectIdBySlug.set(subj.slug, upsertedSubj.id);

      for (const topic of subj.topics) {
        const existingTopic = await prisma.topic.findFirst({
          where: { subjectId: upsertedSubj.id, parentId: null, slug: topic.slug },
        });
        const upsertedTopic = existingTopic
          ? await prisma.topic.update({
              where: { id: existingTopic.id },
              data: {
                name: topic.name,
                sortOrder: topic.sortOrder,
                yieldTier: topic.yieldTier,
                isPostMonthOne: topic.isPostMonthOne,
              },
            })
          : await prisma.topic.create({
              data: {
                subjectId: upsertedSubj.id,
                parentId: null,
                slug: topic.slug,
                name: topic.name,
                sortOrder: topic.sortOrder,
                yieldTier: topic.yieldTier,
                isPostMonthOne: topic.isPostMonthOne,
              },
            });
        topicIdByKey.set(`${subj.slug}/${topic.slug}`, upsertedTopic.id);
      }
    }

    // 2. Sync Notes + NoteVersions (with extracted revision metadata).
    for (const noteFile of noteFiles) {
      const relPath = path.relative(REPO_ROOT, noteFile).split(path.sep).join("/");
      const segments = relPath.split("/"); // notes/<subject>/<topic>/.../<slug>.md
      if (segments.length < 4) continue;
      const subjectSlug = segments[1];
      const topicSlug = segments[2];
      const topicId = topicIdByKey.get(`${subjectSlug}/${topicSlug}`);
      if (!topicId) continue;

      const content = readFileSync(noteFile, "utf8");
      const contentHash = sha256Hex(content);
      const meta = extractNoteMetadata(content, relPath);
      const slug = path.posix.basename(relPath, ".md");

      const existingNote = await prisma.note.findUnique({
        where: { sourcePath: relPath },
        include: { publishedVersion: true },
      });

      if (!existingNote) {
        await prisma.$transaction(async (tx) => {
          const note = await tx.note.create({
            data: { topicId, slug, title: meta.title, sourcePath: relPath, status: meta.status },
          });
          const version = await tx.noteVersion.create({
            data: {
              noteId: note.id,
              versionNumber: 1,
              content,
              contentHash,
              gitCommitSha,
              keyFacts: meta.keyFacts,
              commonlyConfused: meta.commonlyConfused,
              prerequisitePaths: meta.prerequisitePaths,
            },
          });
          await tx.note.update({
            where: { id: note.id },
            data: { publishedVersionId: version.id },
          });
        });
        notesCreated += 1;
        noteVersionsCreated += 1;
      } else if (existingNote.publishedVersion?.contentHash !== contentHash) {
        await prisma.$transaction(async (tx) => {
          const latest = await tx.noteVersion.findFirst({
            where: { noteId: existingNote.id },
            orderBy: { versionNumber: "desc" },
            select: { versionNumber: true },
          });
          const version = await tx.noteVersion.create({
            data: {
              noteId: existingNote.id,
              versionNumber: (latest?.versionNumber ?? 0) + 1,
              content,
              contentHash,
              gitCommitSha,
              keyFacts: meta.keyFacts,
              commonlyConfused: meta.commonlyConfused,
              prerequisitePaths: meta.prerequisitePaths,
            },
          });
          await tx.note.update({
            where: { id: existingNote.id },
            data: {
              topicId,
              slug,
              title: meta.title,
              status: meta.status,
              publishedVersionId: version.id,
            },
          });
        });
        noteVersionsCreated += 1;
      } else {
        await prisma.note.update({
          where: { id: existingNote.id },
          data: { title: meta.title, status: meta.status },
        });
      }
    }

    // 3. Sync Questions + QuestionVersions (immutable snapshots).
    const currentVersionIdByExternalKey = new Map<string, string>();
    const questionTypeByExternalKey = new Map<string, string>();

    const BATCH_SIZE = 25;
    for (let i = 0; i < allQuestions.length; i += BATCH_SIZE) {
      const slice = allQuestions.slice(i, i + BATCH_SIZE);
      for (const { subject, topic, q } of slice) {
        const topicId = topicIdByKey.get(`${subject}/${topic}`);
        if (!topicId) {
          throw new Error(`Topic not found for ${subject}/${topic} (question ${q.id})`);
        }
        const includeInQuizScore = q.type === "INTERVIEW_ORAL" ? false : true;
        const contentHash = sha256Hex(canonicalStringify(q));
        questionTypeByExternalKey.set(q.id, q.type);

        const existing = await prisma.question.findUnique({
          where: { externalKey: q.id },
          include: { currentVersion: true },
        });

        if (!existing) {
          const versionId = await prisma.$transaction(async (tx) => {
            const created = await tx.question.create({
              data: {
                externalKey: q.id,
                topicId,
                type: q.type,
                difficulty: q.difficulty,
                yieldTier: q.yieldTier,
                interviewStyle: q.interviewStyle,
                tracks: q.tracks,
                groundedIn: q.groundedIn,
                includeInQuizScore,
                status: q.status,
                scope: "OFFICIAL",
              },
            });
            const version = await tx.questionVersion.create({
              data: {
                questionId: created.id,
                versionNumber: 1,
                contentHash,
                payload: q,
                gitCommitSha,
              },
            });
            await tx.question.update({
              where: { id: created.id },
              data: { currentVersionId: version.id },
            });
            return version.id;
          });
          currentVersionIdByExternalKey.set(q.id, versionId);
          questionsCreated += 1;
          questionVersionsCreated += 1;
        } else if (existing.currentVersion?.contentHash !== contentHash) {
          const versionId = await prisma.$transaction(async (tx) => {
            const latest = await tx.questionVersion.findFirst({
              where: { questionId: existing.id },
              orderBy: { versionNumber: "desc" },
              select: { versionNumber: true },
            });
            const version = await tx.questionVersion.create({
              data: {
                questionId: existing.id,
                versionNumber: (latest?.versionNumber ?? 0) + 1,
                contentHash,
                payload: q,
                gitCommitSha,
              },
            });
            await tx.question.update({
              where: { id: existing.id },
              data: {
                topicId,
                type: q.type,
                difficulty: q.difficulty,
                yieldTier: q.yieldTier,
                interviewStyle: q.interviewStyle,
                tracks: q.tracks,
                groundedIn: q.groundedIn,
                includeInQuizScore,
                status: q.status,
                currentVersionId: version.id,
              },
            });
            return version.id;
          });
          currentVersionIdByExternalKey.set(q.id, versionId);
          questionVersionsCreated += 1;
        } else {
          if (existing.currentVersionId) {
            currentVersionIdByExternalKey.set(q.id, existing.currentVersionId);
          }
          questionsUnchanged += 1;
        }
      }
    }

    // 4. Sync optional official quizzes.
    const quizIdBySlug = new Map<string, string>();
    if (quizzesFile) {
      for (const quiz of quizzesFile.quizzes) {
        const subjectId = quiz.subjectSlug ? (subjectIdBySlug.get(quiz.subjectSlug) ?? null) : null;
        const topicId =
          quiz.subjectSlug && quiz.topicSlug
            ? (topicIdByKey.get(`${quiz.subjectSlug}/${quiz.topicSlug}`) ?? null)
            : null;

        const upsertedQuiz = await prisma.quizDefinition.upsert({
          where: { slug: quiz.slug },
          update: {
            title: quiz.title,
            description: quiz.description ?? null,
            subjectId,
            topicId,
            quizKind: quiz.quizKind,
            scope: "OFFICIAL",
            durationMinutes: quiz.durationMinutes ?? null,
            negativeMarkingFactor: quiz.negativeMarkingFactor,
            tracks: quiz.tracks,
          },
          create: {
            slug: quiz.slug,
            title: quiz.title,
            description: quiz.description ?? null,
            subjectId,
            topicId,
            quizKind: quiz.quizKind,
            scope: "OFFICIAL",
            durationMinutes: quiz.durationMinutes ?? null,
            negativeMarkingFactor: quiz.negativeMarkingFactor,
            tracks: quiz.tracks,
          },
        });
        quizIdBySlug.set(quiz.slug, upsertedQuiz.id);

        await prisma.$transaction(async (tx) => {
          await tx.quizDefinitionQuestion.deleteMany({
            where: { quizDefinitionId: upsertedQuiz.id },
          });
          await tx.quizDefinitionQuestion.createMany({
            data: quiz.items.map((item) => {
              const versionId = currentVersionIdByExternalKey.get(item.questionId);
              if (!versionId) {
                throw new Error(`Quiz "${quiz.slug}" references missing question "${item.questionId}"`);
              }
              const isOral = questionTypeByExternalKey.get(item.questionId) === "INTERVIEW_ORAL";
              return {
                quizDefinitionId: upsertedQuiz.id,
                questionVersionId: versionId,
                sortOrder: item.sortOrder,
                isScored: isOral ? false : item.isScored,
                points: isOral || !item.isScored ? 0 : item.points,
                section: item.section,
              };
            }),
          });
        });
      }
    }

    // 5. Sync optional syllabus plan.
    if (plan) {
      const upsertedPlan = await prisma.syllabusPlan.upsert({
        where: { slug: plan.slug },
        update: {
          name: plan.name,
          description: plan.description ?? null,
          durationDays: plan.durationDays,
          track: plan.track,
          isDefault: plan.isDefault,
        },
        create: {
          slug: plan.slug,
          name: plan.name,
          description: plan.description ?? null,
          durationDays: plan.durationDays,
          track: plan.track,
          isDefault: plan.isDefault,
        },
      });

      for (const day of plan.days) {
        const quizDefinitionId = day.quizSlug ? (quizIdBySlug.get(day.quizSlug) ?? null) : null;
        await prisma.syllabusPlanDay.upsert({
          where: {
            syllabusPlanId_dayNumber: {
              syllabusPlanId: upsertedPlan.id,
              dayNumber: day.dayNumber,
            },
          },
          update: {
            weekNumber: day.weekNumber,
            title: day.title,
            isMilestone: day.isMilestone,
            estimatedMinutes: day.estimatedMinutes,
            minimumViableSummary: day.minimumViableSummary ?? null,
            topicSlugs: day.topicSlugs,
            focusSummary: day.focusSummary,
            quizDefinitionId,
          },
          create: {
            syllabusPlanId: upsertedPlan.id,
            dayNumber: day.dayNumber,
            weekNumber: day.weekNumber,
            title: day.title,
            isMilestone: day.isMilestone,
            estimatedMinutes: day.estimatedMinutes,
            minimumViableSummary: day.minimumViableSummary ?? null,
            topicSlugs: day.topicSlugs,
            focusSummary: day.focusSummary,
            quizDefinitionId,
          },
        });
      }
    }

    console.log(
      `content:sync complete — notesCreated: ${notesCreated}, noteVersionsCreated: ${noteVersionsCreated}, questionsCreated: ${questionsCreated}, questionVersionsCreated: ${questionVersionsCreated}, questionsUnchanged: ${questionsUnchanged}, quizzesSynced: ${quizIdBySlug.size}, syllabusPlanSynced: ${plan ? plan.slug : "none"}.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
