import type {
  CohortMember,
  DsaChallenge,
  HeatmapDay,
  QuizQuestion,
} from "./types";

/**
 * Sample DBMS questions grounded strictly in real notes inside `notes/dbms/`.
 * Clearly labeled as sample items because `content/questions/dbms/` does not exist yet.
 */
export const DBMS_SAMPLE_QUESTIONS: QuizQuestion[] = [
  {
    id: "dbms-norm-sample-001",
    subject: "dbms",
    topic: "normalization",
    topicName: "Normalization",
    type: "MCQ_SINGLE",
    difficulty: "MEDIUM",
    stemMarkdown:
      "In the `COURSES_STUDENTS_TAs` relation with FDs `{CourseNum, Student} → TA` and `TA → CourseNum`, candidate keys are `{CourseNum, Student}` and `{Student, TA}`. What is the highest normal form satisfied?",
    options: [
      { key: "A", text: "1NF only" },
      { key: "B", text: "2NF only" },
      { key: "C", text: "3NF, but not BCNF" },
      { key: "D", text: "BCNF" },
    ],
    correctKeys: ["C"],
    explanationMarkdown:
      "Every attribute belongs to at least one candidate key (all attributes are prime), so the table satisfies **3NF**. However, `TA → CourseNum` has determinant `TA`, which is **not** a candidate key (super key), so it violates **BCNF**.",
    sourceNotePaths: ["notes/dbms/normalization/boyce-codd-normal-form.md"],
    sourceNoteLinks: [],
    estimatedSec: 90,
    isSample: true,
  },
  {
    id: "dbms-norm-sample-002",
    subject: "dbms",
    topic: "normalization",
    topicName: "Normalization",
    type: "MCQ_SINGLE",
    difficulty: "MEDIUM",
    stemMarkdown:
      "Which property comparison between **3NF** and **BCNF** decompositions is accurate?",
    options: [
      {
        key: "A",
        text: "BCNF always preserves both lossless join and all functional dependencies",
      },
      {
        key: "B",
        text: "3NF always allows lossless, dependency-preserving decomposition; BCNF may lose dependency preservation",
      },
      {
        key: "C",
        text: "3NF cannot guarantee lossless join decomposition",
      },
      {
        key: "D",
        text: "Neither 3NF nor BCNF eliminates FD-driven redundancy",
      },
    ],
    correctKeys: ["B"],
    explanationMarkdown:
      "Both 3NF and BCNF always admit a **lossless-join** decomposition. Only **3NF** always guarantees dependency preservation; decomposing into BCNF can split a functional dependency across two tables (such as `{CourseNum, Student} → TA`).",
    sourceNotePaths: ["notes/dbms/normalization/boyce-codd-normal-form.md"],
    sourceNoteLinks: [],
    estimatedSec: 75,
    isSample: true,
  },
  {
    id: "dbms-cc-sample-001",
    subject: "dbms",
    topic: "concurrency-control",
    topicName: "Concurrency Control",
    type: "MCQ_SINGLE",
    difficulty: "MEDIUM",
    stemMarkdown:
      "Which variant of **two-phase locking (2PL)** guarantees both freedom from **deadlock** and freedom from **cascading rollback**?",
    options: [
      { key: "A", text: "Basic 2PL" },
      { key: "B", text: "Strict 2PL" },
      { key: "C", text: "Conservative (static) 2PL" },
      { key: "D", text: "None of Basic, Conservative, or Strict 2PL alone — only Conservative + Strict (all locks acquired before start and held until commit/abort)" },
    ],
    correctKeys: ["D"],
    explanationMarkdown:
      "**Conservative 2PL** acquires all locks before execution starts, so it prevents deadlocks — but it can still suffer cascading rollback if locks are released early. **Strict** and **Rigorous** 2PL prevent cascading rollbacks by holding locks until commit/abort, but still allow deadlocks. Combining them eliminates both.",
    sourceNotePaths: ["notes/dbms/concurrency-control/two-phase-locking.md"],
    sourceNoteLinks: [],
    estimatedSec: 90,
    isSample: true,
  },
  {
    id: "dbms-cc-sample-002",
    subject: "dbms",
    topic: "concurrency-control",
    topicName: "Concurrency Control",
    type: "MCQ_SINGLE",
    difficulty: "MEDIUM",
    stemMarkdown:
      "In the **wait-die** deadlock prevention scheme, a younger transaction $T_k$ requests a lock held in a conflicting mode by an older transaction $T_L$ ($TS(T_L) < TS(T_k)$). What happens?",
    options: [
      { key: "A", text: "$T_k$ waits until $T_L$ releases the lock" },
      { key: "B", text: "$T_L$ is aborted (wounded) and restarted with the same timestamp" },
      { key: "C", text: "$T_k$ is aborted (dies) and restarted later with the same timestamp" },
      { key: "D", text: "$T_k$ is aborted and assigned a brand-new, larger timestamp" },
    ],
    correctKeys: ["C"],
    explanationMarkdown:
      "In **wait-die** (non-pre-emptive): **older waits, younger dies**. Because $T_k$ is younger, it aborts and restarts with the **same** original timestamp so it eventually becomes the oldest transaction and avoids starvation.",
    sourceNotePaths: ["notes/dbms/concurrency-control/deadlocks.md"],
    sourceNoteLinks: [],
    estimatedSec: 75,
    isSample: true,
  },
  {
    id: "dbms-idx-sample-001",
    subject: "dbms",
    topic: "indexing",
    topicName: "Indexing",
    type: "MCQ_SINGLE",
    difficulty: "MEDIUM",
    stemMarkdown:
      "Compared with a standard **B-tree** storing the same dataset, why do modern DBMSs generally prefer a **B+ tree** for indexes?",
    options: [
      { key: "A", text: "B+ trees allow searches to stop early at internal nodes" },
      { key: "B", text: "B+ trees keep data pointers only in linked leaf nodes, giving higher fan-out (lower/equal height) and faster range queries" },
      { key: "C", text: "B+ trees never require splitting or merging nodes" },
      { key: "D", text: "B+ trees store every search key strictly once across the entire tree" },
    ],
    correctKeys: ["B"],
    explanationMarkdown:
      "In a **B+ tree**, data pointers live **only in the leaves**, which are connected in sorted order as a linked list. Internal nodes only hold routing keys and child pointers, so they fit more keys (reducing or matching height) and range scans simply walk the leaf list.",
    sourceNotePaths: ["notes/dbms/indexing/b-trees-and-b-plus-trees.md"],
    sourceNoteLinks: [],
    estimatedSec: 75,
    isSample: true,
  },
  {
    id: "dbms-df-sample-001",
    subject: "dbms",
    topic: "database-fundamentals",
    topicName: "Database Fundamentals",
    type: "MCQ_SINGLE",
    difficulty: "EASY",
    stemMarkdown:
      "In the **three-schema architecture**, which schema level defines physical storage structures and access paths, and which property lets you change it without modifying the conceptual schema?",
    options: [
      { key: "A", text: "Conceptual level; logical data independence" },
      { key: "B", text: "External level; logical data independence" },
      { key: "C", text: "Internal level; physical data independence" },
      { key: "D", text: "Internal level; logical data independence" },
    ],
    correctKeys: ["C"],
    explanationMarkdown:
      "The **internal (physical) schema** describes storage structures and access paths. Changing it without affecting the conceptual schema is **physical data independence** — which is easier to achieve than logical data independence.",
    sourceNotePaths: [
      "notes/dbms/database-fundamentals/three-schema-architecture.md",
    ],
    sourceNoteLinks: [],
    estimatedSec: 60,
    isSample: true,
  },
  {
    id: "dbms-cc-sample-003",
    subject: "dbms",
    topic: "concurrency-control",
    topicName: "Concurrency Control",
    type: "MCQ_SINGLE",
    difficulty: "EASY",
    stemMarkdown:
      "Two transactions both want to update **different rows stored on the same disk page** concurrently. What is the coarsest lock granularity that allows them to run in parallel?",
    options: [
      { key: "A", text: "Table-level lock" },
      { key: "B", text: "Page-level lock" },
      { key: "C", text: "Row-level lock" },
      { key: "D", text: "Database-level lock" },
    ],
    correctKeys: ["C"],
    explanationMarkdown:
      "A **page-level lock** locks the entire disk block, blocking a second writer targeting another row on that same page. **Row-level locking** lets transactions update different rows even when they share a page.",
    sourceNotePaths: ["notes/dbms/concurrency-control/locks.md"],
    sourceNoteLinks: [],
    estimatedSec: 60,
    isSample: true,
  },
];

/**
 * Two daily DSA challenges (synthetic sample prompts because DSA notes are not in Git yet).
 */
export const DAILY_DSA_CHALLENGES: DsaChallenge[] = [
  {
    id: "lru-cache",
    title: "LRU Cache",
    difficulty: "Medium",
    estimatedMinutes: 25,
    patterns: ["Hash Map", "Doubly Linked List"],
    summary:
      "Design a fixed-capacity cache supporting O(1) get and put with least-recently-used eviction.",
    prompt:
      "Implement an `LRUCache(capacity)` supporting `get(key)` and `put(key, value)` in **O(1)** average time. When the cache exceeds `capacity`, evict the least recently used key before inserting the new entry.",
    examples: [
      {
        input: "capacity = 2; put(1,1), put(2,2), get(1), put(3,3), get(2)",
        output: "get(1) → 1, get(2) → -1",
        explanation:
          "Accessing key 1 moves it to the most-recently-used head, so key 2 is evicted when key 3 arrives.",
      },
    ],
    constraints: [
      "1 ≤ capacity ≤ 3000",
      "0 ≤ key ≤ 10⁴ and 0 ≤ value ≤ 10⁵",
      "Up to 2 × 10⁵ calls to get and put",
    ],
    hints: [
      "A hash map alone gives O(1) lookup, but cannot tell you eviction order in O(1).",
      "Store nodes in a doubly linked list with sentinel head/tail nodes so move-to-front and tail eviction take O(1) pointer updates.",
      "Compare directly with the stack implementation described in OS → Page Replacement Algorithms.",
    ],
    complexity: [
      { approach: "Hash Map + Doubly Linked List", time: "O(1) per op", space: "O(capacity)" },
      { approach: "Array + linear timestamp scan", time: "O(n) per op", space: "O(capacity)" },
    ],
    pairedNoteTitle: "Page Replacement Algorithms",
    pairedNoteHref: "/notes/os/virtual-memory/page-replacement",
    pairedTopicLabel: "OS · Virtual Memory",
    isSample: true,
  },
  {
    id: "task-scheduler",
    title: "Task Scheduler with Cooldown",
    difficulty: "Medium",
    estimatedMinutes: 20,
    patterns: ["Greedy", "Priority Queue"],
    summary:
      "Find the minimum CPU intervals required to execute all labeled tasks with a cooldown gap n.",
    prompt:
      "Given a list of CPU `tasks` (`'A'..'Z'`) and a non-negative integer cooldown `n`, each task takes 1 interval. Two identical tasks must be separated by at least `n` intervals. Return the **minimum total intervals** needed (including idle slots).",
    examples: [
      {
        input: "tasks = ['A','A','A','B','B','B'], n = 2",
        output: "8",
        explanation: "One optimal schedule is A → B → idle → A → B → idle → A → B.",
      },
    ],
    constraints: [
      "1 ≤ tasks.length ≤ 10⁴",
      "0 ≤ n ≤ 100",
      "tasks[i] is an uppercase English letter",
    ],
    hints: [
      "Always place the most frequent remaining task first to minimize idle gaps.",
      "If maxFreq is the highest task frequency and maxCount is how many tasks share maxFreq, try framing (maxFreq − 1) blocks of size (n + 1).",
      "Don't forget the case where enough distinct tasks exist to fill every gap — answer is max(tasks.length, frameLength).",
    ],
    complexity: [
      { approach: "Frequency frame formula", time: "O(T)", space: "O(1)" },
      { approach: "Max-heap + cooldown queue", time: "O(T log 26)", space: "O(1)" },
    ],
    pairedNoteTitle: "Round Robin & CPU Scheduling",
    pairedNoteHref: "/notes/os/cpu-scheduling/round-robin",
    pairedTopicLabel: "OS · CPU Scheduling",
    isSample: true,
  },
];

/**
 * Synthetic cohort members for prototype preview.
 * Explicitly labeled in the UI as sample cohort data; no invented placement claims.
 */
export const SAMPLE_COHORT_MEMBERS: CohortMember[] = [
  {
    id: "riya",
    name: "Riya Kulkarni",
    initials: "RK",
    streak: 12,
    longestStreak: 19,
    quizzesCompleted: 34,
    dsaSolved: 28,
    osAccuracy: 88,
    dbmsAccuracy: 86,
    weeklyPoints: 410,
    monthlyPoints: 1240,
    allTimePoints: 2890,
  },
  {
    id: "ananya",
    name: "Ananya Nair",
    initials: "AN",
    isCurrentUser: true,
    streak: 9,
    longestStreak: 14,
    quizzesCompleted: 29,
    dsaSolved: 24,
    osAccuracy: 84,
    dbmsAccuracy: 81,
    weeklyPoints: 365,
    monthlyPoints: 1115,
    allTimePoints: 2540,
  },
  {
    id: "kabir",
    name: "Kabir Mehta",
    initials: "KM",
    streak: 8,
    longestStreak: 12,
    quizzesCompleted: 25,
    dsaSolved: 26,
    osAccuracy: 79,
    dbmsAccuracy: 77,
    weeklyPoints: 320,
    monthlyPoints: 980,
    allTimePoints: 2260,
  },
  {
    id: "dev",
    name: "Dev Patel",
    initials: "DP",
    streak: 6,
    longestStreak: 11,
    quizzesCompleted: 22,
    dsaSolved: 19,
    osAccuracy: 76,
    dbmsAccuracy: 79,
    weeklyPoints: 275,
    monthlyPoints: 845,
    allTimePoints: 1975,
  },
  {
    id: "sneha",
    name: "Sneha Verma",
    initials: "SV",
    streak: 5,
    longestStreak: 10,
    quizzesCompleted: 21,
    dsaSolved: 20,
    osAccuracy: 81,
    dbmsAccuracy: 74,
    weeklyPoints: 260,
    monthlyPoints: 790,
    allTimePoints: 1840,
  },
  {
    id: "arjun",
    name: "Arjun Rao",
    initials: "AR",
    streak: 3,
    longestStreak: 8,
    quizzesCompleted: 17,
    dsaSolved: 15,
    osAccuracy: 72,
    dbmsAccuracy: 75,
    weeklyPoints: 195,
    monthlyPoints: 640,
    allTimePoints: 1490,
  },
];

/**
 * Deterministic LeetCode-style heatmap data (26 weeks ending 2026-12-25).
 * Clearly labeled as synthetic sample activity in the UI.
 */
export const TODAY_ISO = "2026-12-25";

function hashDay(idx: number): number {
  let x = (idx + 17) * 2654435761;
  x ^= x >>> 16;
  return Math.abs(x) % 100;
}

export function buildSampleHeatmap(): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  const end = new Date("2026-12-25T12:00:00Z");
  const totalDays = 182; // 26 weeks
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const label = `${d.getUTCDate()} ${monthNames[d.getUTCMonth()]}`;
    const r = hashDay(i);

    let quizzes = 0;
    let dsa = 0;
    let cards = 0;
    let notes = 0;

    // Guarantee a clean current 9-day streak ending yesterday (today starts light until user acts!)
    if (i === 0) {
      notes = 1;
      cards = 3;
    } else if (i <= 8) {
      quizzes = r % 3 === 0 ? 2 : 1;
      dsa = r % 2 === 0 ? 2 : 1;
      cards = 4 + (r % 8);
      notes = 1 + (r % 3);
    } else if (r < 24) {
      // Rest days
    } else if (r < 48) {
      quizzes = 1;
      notes = 1;
      cards = 2 + (r % 4);
    } else if (r < 76) {
      quizzes = r % 2 === 0 ? 2 : 1;
      dsa = 1;
      notes = 1 + (r % 2);
      cards = 4 + (r % 5);
    } else {
      quizzes = 2;
      dsa = 2;
      notes = 2 + (r % 3);
      cards = 6 + (r % 8);
    }

    const total = quizzes * 2 + dsa * 2 + notes + (cards >= 6 ? 2 : cards > 0 ? 1 : 0);
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (total === 0) level = 0;
    else if (total <= 3) level = 1;
    else if (total <= 6) level = 2;
    else if (total <= 9) level = 3;
    else level = 4;

    days.push({ date: iso, label, quizzes, dsa, cards, notes, level });
  }
  return days;
}
