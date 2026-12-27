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
  DAILY_CURRENT_COUNT,
  DAILY_REVIEW_COUNT,
  DsaFileSchema,
  QuestionBankFileSchema,
  ScheduleFileSchema,
  MIN_QUESTIONS_PER_TOPIC,
  sha256Hex,
  type ScheduleFile,
} from "./lib/content-schema";

const ROOT = process.cwd();
const SCHEDULE_FILE = path.join(ROOT, "content", "schedule", "daily.json");
/** Rotation order. A subject joins once every topic has enough questions. */
const SUBJECTS = ["os", "dbms", "cn", "oops"];
/** Recent window of prior topics that supply the first half of review questions. */
const RECENT_TOPIC_WINDOW = 3;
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
  const topicOfQuestion = new Map<string, string>();
  const topicIndex = new Map<string, number>();
  for (const [subject, topics] of subjects) {
    topics.forEach((t, idx) => {
      topicIndex.set(`${subject}/${t.slug}`, idx);
      for (const id of t.questionIds) topicOfQuestion.set(id, `${subject}/${t.slug}`);
    });
  }

  const seenTopics = new Map<string, Set<string>>();
  const recentOrder = new Map<string, string[]>();
  const touchTopic = (subject: string, slug: string) => {
    let seen = seenTopics.get(subject);
    if (!seen) {
      seen = new Set();
      seenTopics.set(subject, seen);
    }
    seen.add(slug);
    let order = recentOrder.get(subject);
    if (!order) {
      order = [];
      recentOrder.set(subject, order);
    }
    const existing = order.indexOf(slug);
    if (existing !== -1) order.splice(existing, 1);
    order.push(slug);
  };

  const recordDay = (day: ScheduleFile["days"][number]) => {
    for (const quiz of day.quizzes) {
      used.add(quiz.subject);
      if (quiz.topics.length > 0) {
        used.add(`current:${quiz.subject}/${quiz.topics[0]}`);
      }
      quiz.topics.forEach((t) => {
        used.add(`${quiz.subject}/${t}`);
        touchTopic(quiz.subject, t);
      });
      quiz.questionIds.forEach((id) => {
        used.add(id);
        const tk = topicOfQuestion.get(id);
        if (tk) used.add(`draw:${tk}`);
      });
    }
    for (const slug of day.dsa) {
      used.add(slug);
      used.add(`concept:${conceptOf.get(slug)}`);
    }
  };
  schedule.days.forEach(recordDay);

  const pickReviewQuestions = (
    subject: string,
    pool: Topic[],
    quota: number,
    alreadyPicked: Set<string>,
    pickedPerTopic: Map<string, number>,
    shuffleKey: (id: string) => string,
  ): { questionIds: string[]; topics: string[] } => {
    const questionIds: string[] = [];
    const usedTopicSet = new Set<string>();
    for (let i = 0; i < quota && pool.length > 0; i++) {
      const candidates = pool
        .map((t) => {
          const available = t.questionIds.filter((id) => !alreadyPicked.has(id));
          return { topic: t, available };
        })
        .filter((c) => c.available.length > 0);
      if (candidates.length === 0) break;
      const rankedTopics = sortBy(
        candidates,
        (c) => (pickedPerTopic.get(c.topic.slug) ?? 0) >= 2 ? 1 : 0,
        (c) => used.get(`draw:${subject}/${c.topic.slug}`) + (pickedPerTopic.get(c.topic.slug) ?? 0),
        (c) => topicIndex.get(`${subject}/${c.topic.slug}`) ?? 0,
        (c) => shuffleKey(c.topic.slug),
      );
      const chosen = rankedTopics[0];
      const nextId = sortBy(chosen.available, (id) => used.get(id), shuffleKey)[0];
      alreadyPicked.add(nextId);
      pickedPerTopic.set(chosen.topic.slug, (pickedPerTopic.get(chosen.topic.slug) ?? 0) + 1);
      questionIds.push(nextId);
      usedTopicSet.add(chosen.topic.slug);
    }
    return { questionIds, topics: [...usedTopicSet] };
  };

  const today = new Date().toISOString().slice(0, 10);
  const lastDay = schedule.days.at(-1);
  let date = lastDay ? nextDay(lastDay.date) : today;
  let previousConcepts = new Set((lastDay?.dsa ?? []).map((slug) => conceptOf.get(slug)));

  for (let i = 0; i < count; i++, date = nextDay(date)) {
    const shuffleKey = (id: string) => sha256Hex(`${date}:${id}`);

    const quizzes = sortBy([...subjects.keys()], (s) => used.get(s), (s) => SUBJECTS.indexOf(s))
      .slice(0, 2)
      .map((subject) => {
        const subjectTopics = subjects.get(subject)!;
        const currentTopic = sortBy(
          subjectTopics,
          (t) => used.get(`current:${subject}/${t.slug}`),
          (t) => used.get(`draw:${subject}/${t.slug}`),
          (t) => topicIndex.get(`${subject}/${t.slug}`) ?? 0,
        )[0];

        const currentQuestionIds = sortBy(
          currentTopic.questionIds,
          (id) => used.get(id),
          shuffleKey,
        ).slice(0, DAILY_CURRENT_COUNT);
        const alreadyPicked = new Set(currentQuestionIds);
        const pickedPerTopic = new Map<string, number>();

        const covered = seenTopics.get(subject) ?? new Set<string>();
        const prevTopics = subjectTopics.filter(
          (t) => covered.has(t.slug) && t.slug !== currentTopic.slug,
        );

        // Day 1 of a subject has no prior topics to review: cap to current quota so Topic 1 is not over-drained.
        if (prevTopics.length === 0) {
          return { subject, topics: [currentTopic.slug], questionIds: currentQuestionIds };
        }

        const prevBySlug = new Map(prevTopics.map((t) => [t.slug, t]));
        const orderedPrev = (recentOrder.get(subject) ?? [])
          .filter((slug) => prevBySlug.has(slug))
          .reverse();
        const recentSlugs = new Set(orderedPrev.slice(0, RECENT_TOPIC_WINDOW));
        const recentPool = prevTopics.filter((t) => recentSlugs.has(t.slug));
        const olderPool = prevTopics.filter((t) => !recentSlugs.has(t.slug));

        const recentTarget =
          olderPool.length > 0
            ? Math.min(Math.floor(DAILY_REVIEW_COUNT / 2), recentPool.length > 0 ? DAILY_REVIEW_COUNT : 0)
            : DAILY_REVIEW_COUNT;
        const recentPick = pickReviewQuestions(
          subject,
          recentPool,
          recentTarget,
          alreadyPicked,
          pickedPerTopic,
          shuffleKey,
        );
        const olderTarget = DAILY_REVIEW_COUNT - recentPick.questionIds.length;
        const olderPick = pickReviewQuestions(
          subject,
          olderPool.length > 0 ? olderPool : recentPool,
          olderTarget,
          alreadyPicked,
          pickedPerTopic,
          shuffleKey,
        );

        const reviewTopics = [...new Set([...recentPick.topics, ...olderPick.topics])];
        return {
          subject,
          topics: [currentTopic.slug, ...reviewTopics],
          questionIds: [...currentQuestionIds, ...recentPick.questionIds, ...olderPick.questionIds],
        };
      });

    // Pure DSA rotation: prefer unused problems, then rarer concepts (do not bias toward OS/CN/DBMS notes).
    const ranked = sortBy(
      problems.filter((p) => !previousConcepts.has(p.concept)),
      (p) => used.get(p.slug),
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
