import type { DeliveryMetrics, InterviewReport, InterviewType } from "./schemas";
import { interviewTypeLabel } from "./schemas";

/** Filler phrases tracked deterministically during live spoken answers. */
export const FILLER_WORDS = [
  "um",
  "uh",
  "er",
  "ah",
  "like",
  "basically",
  "actually",
  "literally",
  "you know",
  "sort of",
  "kind of",
  "i mean",
] as const;

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function countFillers(text: string): Record<string, number> {
  const lower = text.toLowerCase();
  const counts: Record<string, number> = {};
  for (const filler of FILLER_WORDS) {
    const pattern = new RegExp(`\\b${escapeRegExp(filler)}\\b`, "g");
    const matches = lower.match(pattern);
    if (matches && matches.length > 0) {
      counts[filler] = matches.length;
    }
  }
  return counts;
}

export function totalFillerCount(counts: Record<string, number> | null | undefined): number {
  if (!counts) return 0;
  return Object.values(counts).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0);
}

export function computeDeliveryMetrics(text: string, durationSec: number): DeliveryMetrics {
  const wordCount = countWords(text);
  const safeDuration = Math.max(0, Math.min(3600, Math.round(durationSec * 10) / 10));
  const effectiveSec = safeDuration >= 2 ? safeDuration : 0;
  const wpm =
    effectiveSec > 0 ? Math.min(400, Math.round((wordCount / effectiveSec) * 60)) : 0;
  return {
    durationSec: safeDuration,
    wpm,
    wordCount,
    fillerCounts: countFillers(text),
  };
}

export interface AggregatedDelivery {
  avgWpm: number;
  totalDurationSec: number;
  avgTurnDurationSec: number;
  totalFillers: number;
  fillerCounts: Record<string, number>;
  turnCount: number;
  totalWords: number;
}

export function aggregateDeliveryMetrics(
  turns: {
    speaker?: string;
    text: string;
    durationSec?: number | null;
    wpm?: number | null;
    fillerCounts?: Record<string, number> | null;
  }[],
): AggregatedDelivery {
  const candidateTurns = turns.filter((t) => !t.speaker || t.speaker === "candidate");
  const fillerCounts: Record<string, number> = {};
  let totalDurationSec = 0;
  let timedDurationSec = 0;
  let timedWords = 0;
  let totalWords = 0;

  for (const turn of candidateTurns) {
    const words = countWords(turn.text);
    totalWords += words;
    const dur = Math.max(0, turn.durationSec ?? 0);
    totalDurationSec += dur;
    if (dur >= 2) {
      timedDurationSec += dur;
      timedWords += words;
    }
    const turnFillers = turn.fillerCounts ?? countFillers(turn.text);
    for (const [k, v] of Object.entries(turnFillers)) {
      if (v > 0) fillerCounts[k] = (fillerCounts[k] ?? 0) + v;
    }
  }

  const avgWpm =
    timedDurationSec > 0 ? Math.min(400, Math.round((timedWords / timedDurationSec) * 60)) : 0;
  const avgTurnDurationSec =
    candidateTurns.length > 0 ? Math.round((totalDurationSec / candidateTurns.length) * 10) / 10 : 0;

  return {
    avgWpm,
    totalDurationSec: Math.round(totalDurationSec),
    avgTurnDurationSec,
    totalFillers: totalFillerCount(fillerCounts),
    fillerCounts,
    turnCount: candidateTurns.length,
    totalWords,
  };
}

/**
 * Strips emails and phone numbers before sending resume/JD text to free-tier LLMs
 * or storing summaries in Postgres.
 */
export function redactPII(text: string): string {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email redacted]")
    .replace(
      /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,5}\)|\d{2,5})[\s.-]?\d{3,5}[\s.-]?\d{3,5}\b/g,
      (match) => {
        const digits = match.replace(/\D/g, "");
        // Avoid stripping years (2024), port numbers, or short metric numbers
        if (digits.length >= 10 && digits.length <= 15) {
          return "[phone redacted]";
        }
        return match;
      },
    );
}

export function capBriefText(text: string, maxChars: number): string {
  const cleaned = redactPII(text.replace(/\r\n/g, "\n").trim());
  if (cleaned.length <= maxChars) return cleaned;
  const slice = cleaned.slice(0, maxChars);
  const lastBreak = Math.max(slice.lastIndexOf("\n"), slice.lastIndexOf(" "));
  return (lastBreak > maxChars * 0.7 ? slice.slice(0, lastBreak) : slice).trim();
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function computeWeightedScore(
  criteria: { score: number; weight: number }[],
): number {
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight <= 0) return 0;
  const weighted = criteria.reduce(
    (sum, c) => sum + Math.max(0, Math.min(10, c.score)) * c.weight,
    0,
  );
  return Math.round((weighted / totalWeight) * 10) / 10;
}

export function formatReportMarkdown(params: {
  roleTitle: string;
  level: string;
  interviewType: InterviewType;
  persona: string;
  completedAt: string;
  report: InterviewReport;
}): string {
  const { roleTitle, level, interviewType, persona, completedAt, report } = params;
  const lines: string[] = [
    `# Mock Interview Report — ${roleTitle}`,
    "",
    `- **Level:** ${level}`,
    `- **Focus:** ${interviewTypeLabel(interviewType)}`,
    `- **Persona:** ${persona}`,
    `- **Completed:** ${completedAt}`,
    `- **Overall Score:** ${report.overallScore.toFixed(1)} / 10 (${report.hireReadiness})`,
    `- **Model:** ${report.generatedBy.provider} (${report.generatedBy.reportModel})`,
    "",
    "## Executive Summary",
    report.executiveSummary,
    "",
    "### Top Strengths",
    ...report.topStrengths.map((s) => `- ${s}`),
    "",
    "### Priority Growth Areas",
    ...report.priorityGrowthAreas.map((s) => `- ${s}`),
    "",
    "## Rubric Breakdown",
    "| Criterion | Weight | Score |",
    "| --- | ---: | ---: |",
    ...report.criteria.map(
      (c) => `| ${c.label} | ${c.weight}% | ${c.score.toFixed(1)} / 10 |`,
    ),
    "",
    "## Delivery Metrics",
    `- **Average Pace:** ${report.deliverySummary.avgWpm} WPM`,
    `- **Speaking Time:** ${formatDuration(report.deliverySummary.totalDurationSec)}`,
    `- **Filler Words:** ${report.deliverySummary.totalFillers}`,
    `- **Coaching Note:** ${report.deliverySummary.coachingNote}`,
    "",
  ];

  if (report.studyPlan.length > 0) {
    lines.push("## Study Plan");
    for (const item of report.studyPlan) {
      const noteRef = item.noteTitle && item.noteHref ? ` — Note: ${item.noteTitle} (${item.noteHref})` : "";
      lines.push(`- **[${item.priority.toUpperCase()}] ${item.topic}:** ${item.action}${noteRef}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
