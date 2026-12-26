/**
 * Appends days to content/schedule/daily.json. Existing days are never changed,
 * so past quizzes and scores keep their meaning when content is added.
 *
 *   npm run schedule:extend                  add 30 days
 *   npm run schedule:extend -- --days 60     add 60 days
 *
 * The result depends only on the content and the existing days.
 */
import fs from "node:fs";
import path from "node:path";
import {
  DAILY_QUIZ_SIZE,
  DsaFileSchema,
  QuestionBankFileSchema,
  ScheduleFileSchema,
  sha256Hex,
  type ScheduleFile,
} from "./lib/content-schema";

const ROOT = process.cwd();
const SCHEDULE_FILE = path.join(ROOT, "content", "schedule", "daily.json");
/** Rotation order. A subject joins once every topic has enough questions. */
const SUBJECTS = ["os", "dbms", "cn", "oops"];
const MIN_QUESTIONS_PER_TOPIC = 25;
const TOPICS_PER_QUIZ = 2;
/** Types the quiz screen can show. */
const QUIZ_TYPES = new Set(["MCQ_SINGLE", "MSQ_MULTI", "NUMERICAL", "CODE_OUTPUT"]);

interface Topic {
  slug: string;
  questionIds: string[];
}

function loadSubjects(): Map<string, Topic[]> {
  const subjects = new Map<string, Topic[]>();
  for (const subject of SUBJECTS) {
    const subjectFile = path.join(ROOT, "notes", subject, "_subject.json");
    if (!fs.existsSync(subjectFile)) continue;
    const { topics } = JSON.parse(fs.readFileSync(subjectFile, "utf8")) as {
      topics: { slug: string }[];
    };
    const loaded = topics.map(({ slug }) => {
      const dir = path.join(ROOT, "content", "questions", subject, slug);
      const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
      const questionIds = files
        .flatMap((f) => QuestionBankFileSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))).questions)
        .filter((q) => QUIZ_TYPES.has(q.type))
        .map((q) => q.id);
      return { slug, questionIds };
    });
    const short = loaded.filter((t) => t.questionIds.length < MIN_QUESTIONS_PER_TOPIC);
    if (short.length > 0) {
      console.warn(`Skipping ${subject}: too few questions in ${short.map((t) => t.slug).join(", ")}`);
    } else {
      subjects.set(subject, loaded);
    }
  }
  return subjects;
}

class Usage {
  private readonly counts = new Map<string, number>();
  add(key: string) {
    this.counts.set(key, this.get(key) + 1);
  }
  get(key: string) {
    return this.counts.get(key) ?? 0;
  }
}

/** Stable sort by each key function in turn. */
function sortBy<T>(items: T[], ...keys: ((item: T) => number | string)[]): T[] {
  return [...items].sort((a, b) => {
    for (const key of keys) {
      const [x, y] = [key(a), key(b)];
      if (x !== y) return x < y ? -1 : 1;
    }
    return 0;
  });
}

function nextDay(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
}

function main() {
  const daysFlag = process.argv.indexOf("--days");
  const count = daysFlag === -1 ? 30 : Number(process.argv[daysFlag + 1]);
  if (!Number.isInteger(count) || count < 1 || count > 366) throw new Error("--days must be 1 to 366");

  const subjects = loadSubjects();
  if (subjects.size < 2) throw new Error("At least two subjects need complete question banks");
  const problems = DsaFileSchema.parse(
    JSON.parse(fs.readFileSync(path.join(ROOT, "content", "dsa", "problems.json"), "utf8")),
  ).problems;
  const schedule: ScheduleFile = fs.existsSync(SCHEDULE_FILE)
    ? ScheduleFileSchema.parse(JSON.parse(fs.readFileSync(SCHEDULE_FILE, "utf8")))
    : { schemaVersion: 1, days: [] };

  const used = new Usage();
  const conceptOf = new Map(problems.map((p) => [p.slug, p.concept]));
  const recordDay = (day: ScheduleFile["days"][number]) => {
    for (const quiz of day.quizzes) {
      used.add(quiz.subject);
      quiz.topics.forEach((t) => used.add(`${quiz.subject}/${t}`));
      quiz.questionIds.forEach((id) => used.add(id));
    }
    for (const slug of day.dsa) {
      used.add(slug);
      used.add(`concept:${conceptOf.get(slug)}`);
    }
  };
  schedule.days.forEach(recordDay);

  const today = new Date().toISOString().slice(0, 10);
  const lastDay = schedule.days.at(-1);
  let date = lastDay ? nextDay(lastDay.date) : today;
  let previousConcepts = new Set((lastDay?.dsa ?? []).map((slug) => conceptOf.get(slug)));

  for (let i = 0; i < count; i++, date = nextDay(date)) {
    const shuffleKey = (id: string) => sha256Hex(`${date}:${id}`);

    const quizzes = sortBy([...subjects.keys()], (s) => used.get(s), (s) => SUBJECTS.indexOf(s))
      .slice(0, 2)
      .map((subject) => {
        const topics = sortBy(subjects.get(subject)!, (t) => used.get(`${subject}/${t.slug}`)).slice(0, TOPICS_PER_QUIZ);
        const questionIds = topics.flatMap((t) =>
          sortBy(t.questionIds, (id) => used.get(id), shuffleKey).slice(0, DAILY_QUIZ_SIZE / TOPICS_PER_QUIZ),
        );
        return { subject, topics: topics.map((t) => t.slug), questionIds };
      });

    // Prefer unused problems, then ones whose note matches today's topics, then rarer concepts.
    const todaysTopics = quizzes.flatMap((q) => q.topics.map((t) => `notes/${q.subject}/${t}/`));
    const ranked = sortBy(
      problems.filter((p) => !previousConcepts.has(p.concept)),
      (p) => used.get(p.slug),
      (p) => (todaysTopics.some((t) => p.note?.startsWith(t)) ? 0 : 1),
      (p) => used.get(`concept:${p.concept}`),
      (p) => shuffleKey(p.slug),
    );
    const first = ranked[0];
    const second = ranked.find(
      (p) => p.concept !== first.concept && !(p.difficulty === "Hard" && first.difficulty === "Hard"),
    );
    if (!second) throw new Error("Not enough DSA problems to fill a day");

    const day = { date, quizzes, dsa: [first.slug, second.slug] };
    schedule.days.push(day);
    recordDay(day);
    previousConcepts = new Set([first.concept, second.concept]);
  }

  fs.mkdirSync(path.dirname(SCHEDULE_FILE), { recursive: true });
  fs.writeFileSync(SCHEDULE_FILE, `${JSON.stringify(ScheduleFileSchema.parse(schedule), null, 1)}\n`);
  console.log(`schedule:extend OK: ${count} days added, ${schedule.days[0].date} to ${schedule.days.at(-1)!.date}.`);
}

main();
