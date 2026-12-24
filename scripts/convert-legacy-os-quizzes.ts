import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  type CanonicalQuestion,
  type QuestionBankFile,
  QuestionBankFileSchema,
} from "./lib/content-schema";

const REPO_ROOT = process.cwd();
const LEGACY_QUIZZES_ROOT = path.join(REPO_ROOT, "quizzes", "os");
const NOTES_OS_ROOT = path.join(REPO_ROOT, "notes", "os");
const OUTPUT_ROOT = path.join(REPO_ROOT, "content", "questions", "os");

const OS_YIELD_TIER: Record<string, "P0" | "P1" | "P2"> = {
  processes: "P0",
  threads: "P0",
  "cpu-scheduling": "P0",
  synchronization: "P0",
  deadlocks: "P0",
  "memory-management": "P0",
  "virtual-memory": "P0",
  "os-fundamentals": "P1",
  "file-systems": "P1",
  "io-and-disk-scheduling": "P2",
  "protection-and-security": "P2",
};

function normalizePosix(p: string): string {
  return p.split(path.sep).join("/");
}

function getTopicNotePaths(topicSlug: string): string[] {
  const dir = path.join(NOTES_OS_ROOT, topicSlug);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => normalizePosix(path.join("notes", "os", topicSlug, entry.name)))
    .sort();
}

function extractNoteLinks(text: string, quizFileDir: string): string[] {
  const links: string[] = [];
  const regex = /\[[^\]]+\]\(([^)#]+\.md)(?:#[^)]*)?\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const resolved = path.resolve(quizFileDir, match[1].trim());
    const rel = normalizePosix(path.relative(REPO_ROOT, resolved));
    if (!existsSync(resolved)) {
      throw new Error(`Broken note link in legacy quiz: "${match[1]}" -> "${rel}"`);
    }
    if (!links.includes(rel)) links.push(rel);
  }
  return links;
}

function extractIntroAssumption(content: string): string | null {
  const beforePartA = content.split(/^##\s+Part A:/m)[0] ?? "";
  const lines = beforePartA
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 0 &&
        !l.startsWith("#") &&
        !l.startsWith("- **") &&
        !/^Interview preparation quiz based on/i.test(l),
    );
  return lines.length > 0 ? lines.join(" ") : null;
}

function parseMcqBlock(
  block: string,
  topicSlug: string,
  qNum: number,
  quizFileDir: string,
  assumption: string | null,
): CanonicalQuestion {
  const detailsIdx = block.indexOf("<details>");
  if (detailsIdx === -1) {
    throw new Error(`${topicSlug} Q${qNum}: missing <details> block`);
  }

  const head = block.slice(0, detailsIdx).trim();
  const detailsMatch = /<summary>Answer<\/summary>([\s\S]*?)<\/details>/i.exec(block);
  if (!detailsMatch) {
    throw new Error(`${topicSlug} Q${qNum}: missing <summary>Answer</summary> block`);
  }

  // Split stem vs "- A. ... - D. ..." option lines (last 4 contiguous option lines).
  const headLines = head.split(/\r?\n/);
  const optStartIdx = headLines.findIndex((line) => /^- A\.\s+/.test(line.trim()));
  if (optStartIdx === -1) {
    throw new Error(`${topicSlug} Q${qNum}: could not locate option A`);
  }

  const stemRaw = headLines.slice(0, optStartIdx).join("\n").trim();
  const optionLines = headLines.slice(optStartIdx).filter((l) => l.trim().length > 0);
  const options: Array<{ key: "A" | "B" | "C" | "D"; text: string }> = [];
  for (const line of optionLines) {
    const m = /^- ([ABCD])\.\s+([\s\S]+)$/.exec(line.trim());
    if (m) {
      options.push({ key: m[1] as "A" | "B" | "C" | "D", text: m[2].trim() });
    } else if (options.length > 0) {
      // Continuation line of the previous option.
      options[options.length - 1].text += ` ${line.trim()}`;
    } else {
      throw new Error(`${topicSlug} Q${qNum}: unexpected option line "${line}"`);
    }
  }
  if (options.length !== 4) {
    throw new Error(`${topicSlug} Q${qNum}: expected 4 options, got ${options.length}`);
  }

  const answerRaw = detailsMatch[1].trim();
  const correctMatch = /^\*\*([ABCD])\.\*\*\s*([\s\S]*)$/.exec(answerRaw);
  if (!correctMatch) {
    throw new Error(`${topicSlug} Q${qNum}: could not parse leading correct key in Answer`);
  }
  const correctKey = correctMatch[1] as "A" | "B" | "C" | "D";
  let body = correctMatch[2].trim();

  // Strip trailing "Notes: ..." line after extracting note links.
  const notesLineMatch = /(?:^|\n)Notes:\s*([\s\S]+)$/m.exec(body);
  let sourceNotes: string[] = [];
  if (notesLineMatch) {
    sourceNotes = extractNoteLinks(notesLineMatch[1], quizFileDir);
    body = body.slice(0, notesLineMatch.index).trim();
  }
  if (sourceNotes.length === 0) {
    sourceNotes = getTopicNotePaths(topicSlug);
  }

  const stemMarkdown = assumption ? `> *Assumption:* ${assumption}\n\n${stemRaw}` : stemRaw;
  const padded = String(qNum).padStart(3, "0");

  return {
    id: `os-${topicSlug}-med-${padded}`,
    type: "MCQ_SINGLE",
    difficulty: "MEDIUM",
    yieldTier: OS_YIELD_TIER[topicSlug] ?? "P1",
    interviewStyle: /calculate|average|time|size|bits|how many|utilization|page faults|head movement|seek|available|safe sequence/i.test(
      stemRaw,
    )
      ? "NUMERICAL_GATE"
      : "FUNDAMENTALS",
    tracks:
      (OS_YIELD_TIER[topicSlug] ?? "P1") === "P2"
        ? ["CORE_SYSTEMS", "GATE"]
        : ["SERVICE_OA", "PRODUCT_SDE", "CORE_SYSTEMS", "GATE"],
    groundedIn: "REPO_NOTES",
    sourceNotes,
    includeInQuizScore: true,
    estimatedSec: 90,
    stemMarkdown,
    options,
    answer: { correctKeys: [correctKey] },
    explanationMarkdown: body,
    distractorRationales: {},
    trapTag: `legacy-${topicSlug}-q${padded}`,
    tags: [topicSlug, "legacy-medium"],
    status: "IN_REVIEW",
    legacyImport: true,
  };
}

function parseOralBlock(
  block: string,
  topicSlug: string,
  qNum: number,
  assumption: string | null,
): CanonicalQuestion {
  const detailsIdx = block.indexOf("<details>");
  if (detailsIdx === -1) {
    throw new Error(`${topicSlug} oral Q${qNum}: missing <details> block`);
  }
  const stemRaw = block.slice(0, detailsIdx).trim();
  const detailsMatch = /<summary>Marking points<\/summary>([\s\S]*?)<\/details>/i.exec(block);
  if (!detailsMatch) {
    throw new Error(`${topicSlug} oral Q${qNum}: missing <summary>Marking points</summary> block`);
  }

  let body = detailsMatch[1].trim();
  let followUpQuestion = "Can you defend the key trade-off in your answer with a concrete example?";
  let followUpDirection = "Tie the answer back to the core invariants covered in the marking points.";

  const followUpMatch =
    /\*\*Likely follow-up:\*\*\s*"([^"]+)"\s*([\s\S]*)$/i.exec(body) ??
    /\*\*Likely follow-up:\*\*\s*([\s\S]+)$/i.exec(body);

  if (followUpMatch) {
    if (followUpMatch.length >= 3 && followUpMatch[2] !== undefined) {
      followUpQuestion = followUpMatch[1].trim();
      followUpDirection = followUpMatch[2].trim() || followUpDirection;
    } else {
      followUpQuestion = followUpMatch[1].trim();
    }
    body = body.slice(0, followUpMatch.index).trim();
  }

  const markingPoints: string[] = [];
  let current = "";
  for (const line of body.split(/\r?\n/)) {
    const numMatch = /^\d+\.\s+([\s\S]+)$/.exec(line.trim());
    if (numMatch) {
      if (current) markingPoints.push(current.trim());
      current = numMatch[1].trim();
    } else if (line.trim().length > 0 && current) {
      current += ` ${line.trim()}`;
    }
  }
  if (current) markingPoints.push(current.trim());

  if (markingPoints.length === 0) {
    throw new Error(`${topicSlug} oral Q${qNum}: parsed zero marking points`);
  }

  const stemMarkdown = assumption ? `> *Assumption:* ${assumption}\n\n${stemRaw}` : stemRaw;
  const padded = String(qNum).padStart(3, "0");

  return {
    id: `os-${topicSlug}-oral-${padded}`,
    type: "INTERVIEW_ORAL",
    difficulty: "MEDIUM",
    yieldTier: OS_YIELD_TIER[topicSlug] ?? "P1",
    interviewStyle: "SYSTEM_TRADEOFF",
    tracks:
      (OS_YIELD_TIER[topicSlug] ?? "P1") === "P2"
        ? ["CORE_SYSTEMS", "GATE"]
        : ["PRODUCT_SDE", "CORE_SYSTEMS"],
    groundedIn: "REPO_NOTES",
    sourceNotes: getTopicNotePaths(topicSlug),
    includeInQuizScore: false,
    estimatedSec: 150,
    targetSpeakSec: 120,
    stemMarkdown,
    answer: {
      markingPoints,
      redFlags: [],
      followUps: [
        {
          condition: "GENERAL",
          question: followUpQuestion,
          expectedDirection: followUpDirection,
        },
      ],
      modelAnswerSummary: markingPoints.join(" "),
    },
    explanationMarkdown: markingPoints.map((p, i) => `${i + 1}. ${p}`).join("\n"),
    trapTag: `legacy-${topicSlug}-oral-${padded}`,
    tags: [topicSlug, "legacy-medium", "oral"],
    status: "IN_REVIEW",
    legacyImport: true,
  };
}

function splitQuestionBlocks(section: string): Array<{ qNum: number; body: string }> {
  const blocks: Array<{ qNum: number; body: string }> = [];
  const regex = /^###\s+Question\s+(\d+)\s*$/gm;
  const matches: Array<{ qNum: number; start: number; bodyStart: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(section)) !== null) {
    matches.push({
      qNum: Number(m[1]),
      start: m.index,
      bodyStart: m.index + m[0].length,
    });
  }
  for (let i = 0; i < matches.length; i++) {
    const end = i + 1 < matches.length ? matches[i + 1].start : section.length;
    blocks.push({
      qNum: matches[i].qNum,
      body: section.slice(matches[i].bodyStart, end).trim(),
    });
  }
  return blocks;
}

function main(): void {
  if (!existsSync(LEGACY_QUIZZES_ROOT)) {
    throw new Error(`Legacy quizzes directory not found: ${LEGACY_QUIZZES_ROOT}`);
  }

  const topicDirs = readdirSync(LEGACY_QUIZZES_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  let totalMcq = 0;
  let totalOral = 0;

  for (const topicSlug of topicDirs) {
    const quizFile = path.join(LEGACY_QUIZZES_ROOT, topicSlug, "medium.md");
    if (!existsSync(quizFile)) continue;

    const raw = readFileSync(quizFile, "utf8");
    const assumption = extractIntroAssumption(raw);

    const partAMatch = /^##\s+Part A:[^\r\n]*\r?\n([\s\S]*?)^##\s+Part B:/m.exec(raw);
    const partBMatch = /^##\s+Part B:[^\r\n]*\r?\n([\s\S]*?)^##\s+Scoring/m.exec(raw);
    if (!partAMatch || !partBMatch) {
      throw new Error(`Could not locate Part A / Part B / Scoring sections in ${quizFile}`);
    }

    const mcqQuestions = splitQuestionBlocks(partAMatch[1]).map((b) =>
      parseMcqBlock(b.body, topicSlug, b.qNum, path.dirname(quizFile), assumption),
    );
    const oralQuestions = splitQuestionBlocks(partBMatch[1]).map((b) =>
      parseOralBlock(b.body, topicSlug, b.qNum, assumption),
    );

    const mediumFile: QuestionBankFile = {
      schemaVersion: 1,
      subject: "os",
      topic: topicSlug,
      difficulty: "MEDIUM",
      questions: mcqQuestions,
    };
    const oralFile: QuestionBankFile = {
      schemaVersion: 1,
      subject: "os",
      topic: topicSlug,
      difficulty: "MEDIUM",
      questions: oralQuestions,
    };

    // Validate immediately before writing.
    QuestionBankFileSchema.parse(mediumFile);
    QuestionBankFileSchema.parse(oralFile);

    const outDir = path.join(OUTPUT_ROOT, topicSlug);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, "medium.json"), `${JSON.stringify(mediumFile, null, 2)}\n`, "utf8");
    writeFileSync(path.join(outDir, "oral.json"), `${JSON.stringify(oralFile, null, 2)}\n`, "utf8");

    totalMcq += mcqQuestions.length;
    totalOral += oralQuestions.length;
    console.log(`Converted os/${topicSlug}: ${mcqQuestions.length} MCQ, ${oralQuestions.length} oral`);
  }

  console.log(`\nDone — converted ${totalMcq} MCQs + ${totalOral} oral = ${totalMcq + totalOral} questions.`);
  if (totalMcq !== 132 || totalOral !== 33) {
    throw new Error(`Unexpected legacy question totals: expected 132 MCQs + 33 oral, got ${totalMcq} + ${totalOral}`);
  }
}

main();
