import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  type CanonicalQuestion,
  DsaFileSchema,
  MIN_QUESTIONS_PER_TOPIC,
  normalizeStem,
  OfficialQuizzesFileSchema,
  QuestionBankFileSchema,
  ScheduleFileSchema,
  SyllabusFileSchema,
  ThirtyDayPlanFileSchema,
} from "./lib/content-schema";
import { validateSqlQueryQuestion } from "./lib/sql-grader";

const REPO_ROOT = process.cwd();
const CONTENT_ROOT = path.join(REPO_ROOT, "content");
const QUESTIONS_ROOT = path.join(CONTENT_ROOT, "questions");
const SYLLABUS_FILE = path.join(CONTENT_ROOT, "syllabus", "syllabus.json");
const PLAN_FILE = path.join(CONTENT_ROOT, "syllabus", "30-day-plan.json");
const QUIZZES_FILE = path.join(CONTENT_ROOT, "quizzes", "official-quizzes.json");
const NOTES_ROOT = path.join(REPO_ROOT, "notes");
const DSA_FILE = path.join(CONTENT_ROOT, "dsa", "problems.json");
const SCHEDULE_FILE = path.join(CONTENT_ROOT, "schedule", "daily.json");

function walkJsonFiles(dir: string, results: string[] = []): string[] {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkJsonFiles(full, results);
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      results.push(full);
    }
  }
  return results.sort();
}

function rel(p: string): string {
  return path.relative(REPO_ROOT, p).split(path.sep).join("/");
}

function readJson(filePath: string): unknown {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

async function main(): Promise<void> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const questionFiles = walkJsonFiles(QUESTIONS_ROOT);
  const questionsById = new Map<string, { file: string; question: CanonicalQuestion }>();
  const stemsByTopic = new Map<string, Map<string, string>>();
  let sqlCount = 0;
  let oralCount = 0;

  for (const filePath of questionFiles) {
    const fileRel = rel(filePath);
    let parsed;
    try {
      parsed = QuestionBankFileSchema.safeParse(readJson(filePath));
    } catch (err) {
      errors.push(`${fileRel}: invalid JSON (${err instanceof Error ? err.message : String(err)})`);
      continue;
    }

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${fileRel} [${issue.path.join(".")}]: ${issue.message}`);
      }
      continue;
    }

    const bank = parsed.data;
    const topicKey = `${bank.subject}/${bank.topic}`;
    const seenStems = stemsByTopic.get(topicKey) ?? new Map<string, string>();
    stemsByTopic.set(topicKey, seenStems);

    for (const q of bank.questions) {
      if (questionsById.has(q.id)) {
        errors.push(`${fileRel}: duplicate question id "${q.id}" (already in ${questionsById.get(q.id)!.file})`);
        continue;
      }
      questionsById.set(q.id, { file: fileRel, question: q });

      // Runtime invariant check (guards even if schema types widen later): INTERVIEW_ORAL <=> includeInQuizScore === false
      const isScoredFlag: boolean = q.includeInQuizScore;
      if (q.type === "INTERVIEW_ORAL") {
        oralCount += 1;
        if (isScoredFlag !== false) {
          errors.push(`${fileRel} (${q.id}): INTERVIEW_ORAL must have includeInQuizScore: false`);
        }
      } else if (isScoredFlag !== true) {
        errors.push(`${fileRel} (${q.id}): ${q.type} must have includeInQuizScore: true`);
      }

      // Check duplicate normalized stems within same topic.
      const normStem = normalizeStem(q.stemMarkdown);
      if (normStem.length > 0) {
        const dupId = seenStems.get(normStem);
        if (dupId) {
          errors.push(`${fileRel} (${q.id}): duplicate normalized stem matches "${dupId}" in ${topicKey}`);
        } else {
          seenStems.set(normStem, q.id);
        }
      }

      // Verify sourceNotes exist on disk.
      for (const notePath of q.sourceNotes) {
        const absNote = path.join(REPO_ROOT, ...notePath.split("/"));
        if (!existsSync(absNote)) {
          errors.push(`${fileRel} (${q.id}): missing sourceNote "${notePath}"`);
        }
      }

      // Verify assetPaths exist in public/content-assets/.
      for (const assetPath of q.assetPaths ?? []) {
        const absAsset = path.join(REPO_ROOT, "public", ...assetPath.replace(/^\//, "").split("/"));
        if (!existsSync(absAsset)) {
          errors.push(`${fileRel} (${q.id}): missing public asset "${assetPath}" (run npm run assets:sync)`);
        }
      }

      // Execute every SQL_QUERY question locally via sql.js.
      if (q.type === "SQL_QUERY") {
        sqlCount += 1;
        const failures = await validateSqlQueryQuestion(q);
        for (const f of failures) {
          errors.push(`${fileRel} (${q.id}) SQL testCase "${f.testCase}": ${f.reason}`);
        }
      }
    }
  }

  // Every topic with notes needs a full question bank.
  const scoredByTopic = new Map<string, number>();
  for (const { file, question } of questionsById.values()) {
    if (!question.includeInQuizScore) continue;
    const topicKey = file.split("/").slice(2, 4).join("/");
    scoredByTopic.set(topicKey, (scoredByTopic.get(topicKey) ?? 0) + 1);
  }
  for (const entry of readdirSync(NOTES_ROOT, { withFileTypes: true })) {
    const subjectFile = path.join(NOTES_ROOT, entry.name, "_subject.json");
    if (!entry.isDirectory() || !existsSync(subjectFile)) continue;
    const { topics } = readJson(subjectFile) as { topics: { slug: string }[] };
    for (const { slug } of topics) {
      const count = scoredByTopic.get(`${entry.name}/${slug}`) ?? 0;
      if (count < MIN_QUESTIONS_PER_TOPIC) {
        errors.push(
          `content/questions/${entry.name}/${slug}: ${count} scorable question(s), at least ${MIN_QUESTIONS_PER_TOPIC} needed`,
        );
      }
    }
  }

  // Optional: validate syllabus.json
  const knownTopicSlugs = new Set<string>();
  if (existsSync(SYLLABUS_FILE)) {
    const parsed = SyllabusFileSchema.safeParse(readJson(SYLLABUS_FILE));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${rel(SYLLABUS_FILE)} [${issue.path.join(".")}]: ${issue.message}`);
      }
    } else {
      for (const subj of parsed.data.subjects) {
        for (const topic of subj.topics) {
          knownTopicSlugs.add(topic.slug);
          knownTopicSlugs.add(`${subj.slug}/${topic.slug}`);
        }
      }
    }
  } else {
    warnings.push(`Optional file not present (skipped): ${rel(SYLLABUS_FILE)}`);
  }

  // Optional: validate official-quizzes.json
  const knownQuizSlugs = new Set<string>();
  if (existsSync(QUIZZES_FILE)) {
    const parsed = OfficialQuizzesFileSchema.safeParse(readJson(QUIZZES_FILE));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${rel(QUIZZES_FILE)} [${issue.path.join(".")}]: ${issue.message}`);
      }
    } else {
      for (const quiz of parsed.data.quizzes) {
        if (knownQuizSlugs.has(quiz.slug)) {
          errors.push(`${rel(QUIZZES_FILE)}: duplicate quiz slug "${quiz.slug}"`);
        }
        knownQuizSlugs.add(quiz.slug);
        const sortOrders = new Set<number>();
        for (const item of quiz.items) {
          if (sortOrders.has(item.sortOrder)) {
            errors.push(`${rel(QUIZZES_FILE)} (${quiz.slug}): duplicate sortOrder ${item.sortOrder}`);
          }
          sortOrders.add(item.sortOrder);

          const found = questionsById.get(item.questionId);
          if (!found) {
            errors.push(`${rel(QUIZZES_FILE)} (${quiz.slug}): unknown questionId "${item.questionId}"`);
            continue;
          }
          if (found.question.type === "INTERVIEW_ORAL") {
            if (item.isScored !== false || item.points !== 0) {
              errors.push(
                `${rel(QUIZZES_FILE)} (${quiz.slug}): oral question "${item.questionId}" must have isScored: false and points: 0`,
              );
            }
          } else if (item.isScored && item.points <= 0) {
            errors.push(
              `${rel(QUIZZES_FILE)} (${quiz.slug}): scored item "${item.questionId}" must have points > 0`,
            );
          } else if (!item.isScored && item.points !== 0) {
            errors.push(
              `${rel(QUIZZES_FILE)} (${quiz.slug}): unscored item "${item.questionId}" must have points: 0`,
            );
          }
        }
      }
    }
  } else {
    warnings.push(`Optional file not present (skipped): ${rel(QUIZZES_FILE)}`);
  }

  // Optional: validate 30-day-plan.json
  if (existsSync(PLAN_FILE)) {
    const parsed = ThirtyDayPlanFileSchema.safeParse(readJson(PLAN_FILE));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${rel(PLAN_FILE)} [${issue.path.join(".")}]: ${issue.message}`);
      }
    } else {
      const seenDays = new Set<number>();
      for (const day of parsed.data.days) {
        if (seenDays.has(day.dayNumber)) {
          errors.push(`${rel(PLAN_FILE)}: duplicate dayNumber ${day.dayNumber}`);
        }
        seenDays.add(day.dayNumber);
        if (knownTopicSlugs.size > 0) {
          for (const slug of day.topicSlugs) {
            if (!knownTopicSlugs.has(slug)) {
              errors.push(`${rel(PLAN_FILE)} (day ${day.dayNumber}): unknown topicSlug "${slug}"`);
            }
          }
        }
        if (day.quizSlug && knownQuizSlugs.size > 0 && !knownQuizSlugs.has(day.quizSlug)) {
          errors.push(`${rel(PLAN_FILE)} (day ${day.dayNumber}): unknown quizSlug "${day.quizSlug}"`);
        }
      }
    }
  } else {
    warnings.push(`Optional file not present (skipped): ${rel(PLAN_FILE)}`);
  }

  // Validate the DSA pool and the daily schedule.
  const dsaSlugs = new Set<string>();
  if (existsSync(DSA_FILE)) {
    const parsed = DsaFileSchema.safeParse(readJson(DSA_FILE));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${rel(DSA_FILE)} [${issue.path.join(".")}]: ${issue.message}`);
      }
    } else {
      for (const p of parsed.data.problems) {
        if (dsaSlugs.has(p.slug)) errors.push(`${rel(DSA_FILE)}: duplicate problem "${p.slug}"`);
        dsaSlugs.add(p.slug);
        if (p.note && !existsSync(path.join(REPO_ROOT, ...p.note.split("/")))) {
          errors.push(`${rel(DSA_FILE)} (${p.slug}): missing note "${p.note}"`);
        }
      }
    }
  }

  if (existsSync(SCHEDULE_FILE)) {
    const parsed = ScheduleFileSchema.safeParse(readJson(SCHEDULE_FILE));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${rel(SCHEDULE_FILE)} [${issue.path.join(".")}]: ${issue.message}`);
      }
    } else {
      let previousDate = "";
      for (const day of parsed.data.days) {
        const where = `${rel(SCHEDULE_FILE)} (${day.date})`;
        if (day.date <= previousDate) errors.push(`${where}: days must be unique and in order`);
        previousDate = day.date;
        if (day.quizzes[0].subject === day.quizzes[1].subject) {
          errors.push(`${where}: both quizzes are on ${day.quizzes[0].subject}`);
        }
        for (const quiz of day.quizzes) {
          if (new Set(quiz.questionIds).size !== quiz.questionIds.length) {
            errors.push(`${where}: repeated question in the ${quiz.subject} quiz`);
          }
          for (const id of quiz.questionIds) {
            const found = questionsById.get(id);
            const inTopic = quiz.topics.some((t) =>
              found?.file.includes(`content/questions/${quiz.subject}/${t}/`),
            );
            if (!found) errors.push(`${where}: unknown question "${id}"`);
            else if (!inTopic) errors.push(`${where}: question "${id}" is outside the quiz topics`);
            else if (!found.question.includeInQuizScore) errors.push(`${where}: "${id}" is not scorable`);
          }
        }
        for (const slug of day.dsa) {
          if (!dsaSlugs.has(slug)) errors.push(`${where}: unknown DSA problem "${slug}"`);
        }
      }
    }
  }

  for (const w of warnings) {
    console.warn(`WARN: ${w}`);
  }

  if (errors.length > 0) {
    console.error(`\ncontent:validate FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `content:validate OK — ${questionFiles.length} file(s), ${questionsById.size} question(s) (${questionsById.size - oralCount} scored, ${oralCount} oral unscored, ${sqlCount} SQL verified via sql.js), ${knownQuizSlugs.size} quiz(zes).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
