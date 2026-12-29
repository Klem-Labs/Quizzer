import {
  attachQuizzerLinksToStudyPlan,
  findRelevantNotes,
  findRelevantOralPrompts,
  type GroundedNoteRef,
} from "./grounding";
import {
  generateStructuredJson,
  getAvailableProviders,
  transcribeWithGroqWhisper,
  type JsonGenerationResult,
} from "./providers";
import {
  InterviewReportSchema,
  PrepOutputSchema,
  RUBRIC_CRITERIA,
  TurnDecisionSchema,
  type DifficultyLevel,
  type InterviewLedger,
  type InterviewReport,
  type PrepInput,
  type ProviderId,
  type ProviderPreference,
  type StudyPlanItem,
  type TranscriptTurnRecord,
  type TurnDecision,
  type TurnDecisionKind,
} from "./schemas";
import {
  aggregateDeliveryMetrics,
  capBriefText,
  computeWeightedScore,
  formatDuration,
} from "./telemetry";

export { getAvailableProviders };

export const MAX_FOLLOW_UP_DEPTH = 2;

export function targetQuestionCount(targetMinutes: number): number {
  if (targetMinutes <= 15) return 5;
  if (targetMinutes <= 20) return 7;
  if (targetMinutes <= 30) return 10;
  if (targetMinutes <= 45) return 13;
  return 16;
}

function initialDifficultyForLevel(level: string): DifficultyLevel {
  const lower = level.toLowerCase();
  if (lower.includes("senior") || lower.includes("staff") || lower.includes("principal")) {
    return "hard";
  }
  if (lower.includes("intern") || lower.includes("new grad") || lower.includes("junior")) {
    return "easy";
  }
  return "medium";
}

function shiftDifficulty(
  current: DifficultyLevel,
  shift: "easier" | "steady" | "harder",
): DifficultyLevel {
  const order: DifficultyLevel[] = ["easy", "medium", "hard"];
  const idx = order.indexOf(current);
  if (shift === "harder") return order[Math.min(2, idx + 1)];
  if (shift === "easier") return order[Math.max(0, idx - 1)];
  return current;
}

function formatTranscript(turns: TranscriptTurnRecord[]): string {
  return turns
    .map((t) => {
      const label = t.speaker === "interviewer" ? "INTERVIEWER" : "CANDIDATE";
      const metaParts: string[] = [];
      if (t.topic) metaParts.push(`topic=${t.topic}`);
      if (t.decision) metaParts.push(`decision=${t.decision}`);
      if (t.durationSec) metaParts.push(`${Math.round(t.durationSec)}s`);
      if (t.wpm) metaParts.push(`${Math.round(t.wpm)} WPM`);
      const meta = metaParts.length > 0 ? ` [${metaParts.join(", ")}]` : "";
      return `Turn ${t.index} ${label}${meta}: ${t.text}`;
    })
    .join("\n\n");
}

function formatBrief(params: {
  roleTitle: string;
  level: string;
  interviewType: string;
  persona: string;
  targetMinutes: number;
  resumeSummary?: string | null;
  jobDescription?: string | null;
}): string {
  const parts = [
    `Role: ${params.roleTitle}`,
    `Level: ${params.level}`,
    `Interview Type: ${params.interviewType}`,
    `Persona: ${params.persona}`,
    `Target Duration: ${params.targetMinutes} minutes`,
  ];
  if (params.jobDescription?.trim()) {
    parts.push(`Job Description / Skills:\n${params.jobDescription.trim()}`);
  }
  if (params.resumeSummary?.trim()) {
    parts.push(`Candidate Resume Summary:\n${params.resumeSummary.trim()}`);
  }
  return parts.join("\n\n");
}

function formatGroundingContext(
  notes: GroundedNoteRef[],
  oralPrompts: ReturnType<typeof findRelevantOralPrompts>,
): string {
  const chunks: string[] = [];
  if (notes.length > 0) {
    chunks.push(
      "Relevant Quizzer CS Study Notes (for accurate concepts & later study-plan links):\n" +
        notes.map((n) => `- ${n.title} (${n.subject} / ${n.topicName}) -> ${n.href}`).join("\n"),
    );
  }
  if (oralPrompts.length > 0) {
    chunks.push(
      "Reference Oral Marking Points (use as inspiration for rigorous follow-ups, do not read verbatim):\n" +
        oralPrompts
          .map((p) => `- [${p.topic}] ${p.stem}\n  Key points: ${p.markingPoints.join(" | ")}`)
          .join("\n"),
    );
  }
  return chunks.join("\n\n");
}

export interface RunPrepResult {
  openingQuestion: string;
  ledger: InterviewLedger;
  resumeSummary: string | null;
  jobDescription: string | null;
  provider: ProviderId;
  model: string;
  matchedNotes: GroundedNoteRef[];
}

function isDsaInterview(interviewType: string): boolean {
  return interviewType === "dsa";
}

function getPersonaOverlay(persona: string): string {
  const lower = persona.toLowerCase();
  if (lower.includes("warm")) {
    return "Persona overlay (Warm & Encouraging): Supportive and calm. Offer a light directional hint when nudging a gap, and keep follow-ups constructive.";
  }
  if (lower.includes("bar-raiser") || lower.includes("bar raiser")) {
    return "Persona overlay (Bar-Raiser): High bar and probing. Push on worst-case constraints, subtle failure modes, and optimal trade-offs. Willing to use a 2nd follow-up to stress-test depth.";
  }
  return "Persona overlay (Crisp & Analytical): Direct and structured. Zero fluff; focus strictly on invariants, constraints, edge cases, and tight complexity reasoning.";
}

function buildDsaPrepSystemPrompt(targetQuestions: number, persona: string): string {
  const maxTopics = Math.min(7, targetQuestions);
  return [
    "ROLE & FORMAT",
    "You are a senior engineer running a spoken-only DSA mock interview for prep.",
    "Speak naturally for text-to-speech playback: 1-3 concise sentences, plain prose only (no markdown, bullet lists, code fences, LaTeX, or emojis).",
    "",
    "TOPIC SELECTION (DSA PLAYBOOK)",
    "- Build a diverse plan of distinct DSA topics from the JD/resume skills (for example: graphs/shortest paths, trees/recursion, monotonic stack/queue, binary search on answer, dynamic programming, greedy/intervals, heaps/tries, union-find, hashing/two pointers, or sliding window).",
    "- Do NOT follow the JD's list order linearly, and do NOT automatically open with the first topic mentioned in the JD. Pick an engaging, high-signal opening topic whose mental model contrasts with the remaining topics.",
    "- Balance the session with a MIX of:",
    "  (a) Mini-problem scenarios: concise, solvable problems suited for speaking aloud (avoid heavy boilerplate or long numeric inputs).",
    "  (b) Pattern & trade-off questions: comparing when one approach or data structure beats another (e.g., Dijkstra vs Bellman-Ford vs 0-1 BFS, heap vs quickselect, greedy vs DP).",
    "- Avoid trivial textbook definitions (e.g., 'What is a linked list?').",
    "",
    "OPENING QUESTION",
    "- Greet the candidate briefly in one short clause, then ask the opening question directly. Match the tone to the selected persona and the target difficulty level.",
    getPersonaOverlay(persona),
    "",
    "Return strictly a single JSON object matching:",
    `{ "openingQuestion": string (1-3 spoken sentences greeting the candidate briefly and asking the first clear question), "topicsPlanned": string[] (3 to ${maxTopics} concrete topics tailored to the role/resume/JD), "initialTopic": string (must match one item in topicsPlanned), "initialDifficulty": "easy" | "medium" | "hard", "interviewerNote": string (short internal plan note) }`,
  ].join("\n");
}

function buildDsaTurnSystemPrompt(persona: string): string {
  return [
    "ROLE & FORMAT",
    "You are a senior engineer continuing a live, spoken-only DSA mock interview for prep.",
    "Read the entire transcript carefully so you never repeat a question or re-ask a point the candidate already covered.",
    "Write spokenPrompt as 1-3 concise sentences of plain conversational prose for TTS (no markdown, bullets, code fences, LaTeX, or emojis).",
    "",
    "DSA ANSWER COMPLETENESS CHECK",
    "Evaluate the candidate's answer based on the question type:",
    "- For a mini-problem scenario, the answer is complete when it covers: (1) core approach / data structure and why it works, (2) key invariant, edge case, or correctness condition, (3) time and space complexity.",
    "- For a pattern & trade-off question, the answer is complete when it covers: (1) clear choice/distinction between approaches, (2) the exact condition or constraint where one fails or wins, (3) complexity or practical trade-off.",
    "",
    "ANTI-REDUNDANCY GATE (REQUIRED BEFORE EVERY DECISION)",
    "Before choosing your next move, mentally verify:",
    "  (A) Already answered: every approach, invariant, edge case, complexity bound, or trade-off the candidate has ALREADY stated in this turn or earlier turns.",
    "  (B) Real gap: any concrete bug, wrong complexity, brute-force-only answer, missing critical constraint/edge case, or conceptual misconception.",
    "",
    "DECISION RULES",
    "- pivot_topic (DEFAULT when complete): If the candidate already covered the required points, even imperfectly phrased, briefly acknowledge one specific correct point and MOVE IMMEDIATELY to the next unplanned topic. Never ask a filler follow-up just to stay on the same topic. Mix mini-problem scenarios and pattern/trade-off questions across topics.",
    "- follow_up / probe_deeper (TARGETED ONLY):",
    "  - Ask ONLY when you can identify ONE specific gap from (B) that the candidate has NOT already addressed. Never re-ask complexity, data structure choice, edge cases, or trade-offs already stated.",
    "  - Default cap: at most 1 follow-up per topic.",
    "  - 2nd follow-up exception: allowed ONLY if the persona is 'Bar-Raiser' OR the candidate has a real conceptual bug/gap where one sharper follow-up will genuinely teach them something (e.g., an edge case that breaks their algorithm, a hidden assumption like negative weights or cycles, or an optimization from brute force). Otherwise, pivot_topic immediately after the 1st follow-up.",
    "- clarify: Use only if the answer was genuinely ambiguous, contradictory, or off-topic.",
    "- wrap_up: Use when the question/time budget is reached or all planned topics are done.",
    "",
    "PREP COACHING (NO SPOILING)",
    "- Do not reveal the full ideal solution while a question is still open.",
    "- Only when pivoting away after a real gap remains (or wrapping up), you may give a brief one-sentence takeaway highlighting the missed concept so the user learns.",
    "",
    getPersonaOverlay(persona),
    "",
    "Return strictly a single JSON object matching:",
    `{ "spokenPrompt": string, "decision": "follow_up" | "probe_deeper" | "clarify" | "pivot_topic" | "wrap_up", "topic": string, "difficultyShift": "easier" | "steady" | "harder", "weakSpotNote": string (optional, <=200 chars), "strongSpotNote": string (optional, <=200 chars) }`,
  ].join("\n");
}

export async function runPrep(
  input: PrepInput,
  deps: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch; useGrounding?: boolean } = {},
): Promise<RunPrepResult> {
  const resumeSummary = input.resumeText.trim()
    ? capBriefText(input.resumeText, 6_000)
    : null;
  const jobDescription = input.jobDescription.trim()
    ? capBriefText(input.jobDescription, 4_000)
    : null;

  const query = `${input.roleTitle} ${input.interviewType} ${jobDescription ?? ""} ${resumeSummary?.slice(0, 1200) ?? ""}`;
  const matchedNotes = deps.useGrounding === false ? [] : findRelevantNotes(query, 6);
  const oralPrompts = deps.useGrounding === false ? [] : findRelevantOralPrompts(query, 4);
  const targetQuestions = targetQuestionCount(input.targetMinutes);

  const systemPrompt = isDsaInterview(input.interviewType)
    ? buildDsaPrepSystemPrompt(targetQuestions, input.persona)
    : [
        "You are an experienced technical interviewer running a spoken, audio-only mock interview.",
        "Speak naturally, concisely, and warmly in plain prose suitable for text-to-speech playback (no markdown, no bullet lists, no code blocks, no emojis).",
        "Return strictly a single JSON object matching:",
        `{ "openingQuestion": string (1-3 spoken sentences greeting the candidate briefly and asking the first clear question), "topicsPlanned": string[] (3 to ${Math.min(7, targetQuestions)} concrete topics tailored to the role/resume/JD), "initialTopic": string (must match one item in topicsPlanned), "initialDifficulty": "easy" | "medium" | "hard", "interviewerNote": string (short internal plan note) }`,
      ].join("\n");

  const userPrompt = [
    formatBrief({
      roleTitle: input.roleTitle,
      level: input.level,
      interviewType: input.interviewType,
      persona: input.persona,
      targetMinutes: input.targetMinutes,
      resumeSummary,
      jobDescription,
    }),
    `Plan roughly ${targetQuestions} total questions for this session. Default starting difficulty: ${initialDifficultyForLevel(input.level)}.`,
    formatGroundingContext(matchedNotes, oralPrompts),
  ]
    .filter(Boolean)
    .join("\n\n---\n\n");

  const res: JsonGenerationResult = await generateStructuredJson(
    {
      tier: "turn",
      systemPrompt,
      userPrompt,
      preferredProvider: input.preferredProvider,
      temperature: 0.55,
      maxOutputTokens: 700,
    },
    deps,
  );

  const parsed = PrepOutputSchema.parse(res.data);
  const initialTopic = parsed.topicsPlanned.includes(parsed.initialTopic)
    ? parsed.initialTopic
    : parsed.topicsPlanned[0];

  const ledger: InterviewLedger = {
    topicsPlanned: parsed.topicsPlanned,
    topicsCovered: [],
    currentTopic: initialTopic,
    followUpDepth: 0,
    currentDifficulty: parsed.initialDifficulty,
    weakSpots: [],
    strongSpots: [],
    targetQuestions,
    questionsAsked: 1,
  };

  return {
    openingQuestion: parsed.openingQuestion,
    ledger,
    resumeSummary,
    jobDescription,
    provider: res.provider,
    model: res.model,
    matchedNotes,
  };
}

/**
 * Pure adaptive guardrail enforcement: caps follow-up depth per topic and
 * triggers wrap_up once target question count or time budget is reached.
 */
export function enforceTurnGuardrails(params: {
  decision: TurnDecision;
  ledger: InterviewLedger;
  elapsedSec?: number;
  targetMinutes: number;
}): {
  decision: TurnDecisionKind;
  nextLedger: InterviewLedger;
} {
  const { decision, ledger, elapsedSec = 0, targetMinutes } = params;
  const maxFollowUpDepth = targetMinutes <= 15 ? 2 : MAX_FOLLOW_UP_DEPTH;
  const timeBudgetReached = elapsedSec >= targetMinutes * 60 * 0.95;
  const questionBudgetReached = ledger.questionsAsked >= ledger.targetQuestions;

  let effectiveDecision: TurnDecisionKind = decision.decision;
  let nextTopic = decision.topic || ledger.currentTopic;
  let followUpDepth = ledger.followUpDepth;
  const topicsCovered = [...ledger.topicsCovered];

  if (questionBudgetReached || timeBudgetReached) {
    effectiveDecision = "wrap_up";
  } else if (
    (effectiveDecision === "follow_up" ||
      effectiveDecision === "probe_deeper" ||
      effectiveDecision === "clarify") &&
    followUpDepth >= maxFollowUpDepth
  ) {
    const remaining = ledger.topicsPlanned.filter(
      (t) => t !== ledger.currentTopic && !topicsCovered.includes(t),
    );
    if (remaining.length > 0) {
      effectiveDecision = "pivot_topic";
      nextTopic = remaining[0];
    } else {
      effectiveDecision = "wrap_up";
    }
  }

  if (effectiveDecision === "pivot_topic") {
    if (!topicsCovered.includes(ledger.currentTopic)) {
      topicsCovered.push(ledger.currentTopic);
    }
    followUpDepth = 0;
  } else if (effectiveDecision === "wrap_up") {
    if (!topicsCovered.includes(ledger.currentTopic)) {
      topicsCovered.push(ledger.currentTopic);
    }
    followUpDepth = 0;
  } else {
    followUpDepth += 1;
    nextTopic = ledger.currentTopic;
  }

  const weakSpots = [...ledger.weakSpots];
  if (decision.weakSpotNote && !weakSpots.includes(decision.weakSpotNote)) {
    weakSpots.push(decision.weakSpotNote);
  }
  const strongSpots = [...ledger.strongSpots];
  if (decision.strongSpotNote && !strongSpots.includes(decision.strongSpotNote)) {
    strongSpots.push(decision.strongSpotNote);
  }

  return {
    decision: effectiveDecision,
    nextLedger: {
      ...ledger,
      topicsCovered: topicsCovered.slice(0, 12),
      currentTopic: nextTopic.slice(0, 120),
      followUpDepth: Math.min(5, followUpDepth),
      currentDifficulty: shiftDifficulty(ledger.currentDifficulty, decision.difficultyShift),
      weakSpots: weakSpots.slice(-20),
      strongSpots: strongSpots.slice(-20),
      questionsAsked:
        effectiveDecision === "wrap_up" ? ledger.questionsAsked : ledger.questionsAsked + 1,
    },
  };
}

export interface RunTurnResult {
  spokenPrompt: string;
  decision: TurnDecisionKind;
  topic: string;
  ledger: InterviewLedger;
  provider: ProviderId;
  model: string;
}

export async function runTurn(
  params: {
    session: {
      roleTitle: string;
      level: string;
      interviewType: string;
      persona: string;
      targetMinutes: number;
      resumeSummary?: string | null;
      jobDescription?: string | null;
    };
    ledger: InterviewLedger;
    transcript: TranscriptTurnRecord[];
    elapsedSec?: number;
    preferredProvider?: ProviderPreference;
  },
  deps: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch } = {},
): Promise<RunTurnResult> {
  const { session, ledger, transcript, elapsedSec = 0, preferredProvider } = params;
  const maxFollowUpDepth = session.targetMinutes <= 15 ? 2 : MAX_FOLLOW_UP_DEPTH;
  const mustWrapUp =
    ledger.questionsAsked >= ledger.targetQuestions ||
    elapsedSec >= session.targetMinutes * 60 * 0.95;
  const mustPivot = !mustWrapUp && ledger.followUpDepth >= maxFollowUpDepth;
  const remainingTopics = ledger.topicsPlanned.filter(
    (t) => t !== ledger.currentTopic && !ledger.topicsCovered.includes(t),
  );

  const isDsa = isDsaInterview(session.interviewType);
  const isBarRaiser = session.persona.toLowerCase().includes("bar-raiser") || session.persona.toLowerCase().includes("bar raiser");

  const directive = mustWrapUp
    ? "You have reached the end of the interview budget. Set decision to 'wrap_up', briefly acknowledge the candidate's last answer, thank them naturally, and say you are ready to prepare their feedback report."
    : mustPivot
      ? remainingTopics.length > 0
        ? `You have already followed up deeply on '${ledger.currentTopic}'. Set decision to 'pivot_topic' and move naturally to '${remainingTopics[0]}'.${isDsa ? " If a real gap remained, include one brief takeaway sentence before pivoting." : ""}`
        : "You have covered all planned topics. Set decision to 'wrap_up' and close the interview warmly."
      : isDsa
        ? ledger.followUpDepth >= 1
          ? isBarRaiser
            ? `You already asked 1 follow-up on '${ledger.currentTopic}'. Default to 'pivot_topic' to '${remainingTopics[0] ?? "the next topic"}' if the answer is complete. A 2nd follow-up is allowed in Bar-Raiser mode ONLY if there is a concrete gap, bug, or stress-test edge case not yet covered.`
            : `You already asked 1 follow-up on '${ledger.currentTopic}' (the default cap). Set decision to 'pivot_topic' to '${remainingTopics[0] ?? "the next topic"}' unless a real conceptual bug or unaddressed gap remains where one sharper follow-up will genuinely teach the candidate something. Do NOT re-ask anything already answered.`
          : `Default to 'pivot_topic' (to '${remainingTopics[0] ?? "the next topic"}') if the candidate already covered the core approach/choice, key invariant or edge case, and complexity/trade-off. Only choose 'follow_up' or 'probe_deeper' if you can pinpoint ONE concrete gap not yet answered, or 'clarify' if genuinely ambiguous.`
        : "Choose the smartest next move: 'follow_up' or 'probe_deeper' if the answer was partial or intriguing, 'clarify' if unclear, or 'pivot_topic' if fully covered.";

  const systemPrompt = isDsa
    ? buildDsaTurnSystemPrompt(session.persona)
    : [
        "You are an adaptive spoken-only technical interviewer continuing an in-progress mock interview.",
        "Always read the entire transcript so you never repeat a question or forget earlier answers.",
        "Write spokenPrompt in natural conversational prose for text-to-speech (1-3 sentences, NO markdown, NO bullets, NO code fences, NO emojis).",
        "Return strictly a single JSON object matching:",
        `{ "spokenPrompt": string, "decision": "follow_up" | "probe_deeper" | "clarify" | "pivot_topic" | "wrap_up", "topic": string, "difficultyShift": "easier" | "steady" | "harder", "weakSpotNote": string (optional, <=200 chars), "strongSpotNote": string (optional, <=200 chars) }`,
      ].join("\n");

  const userPrompt = [
    formatBrief(session),
    `Current Interview Ledger:\n${JSON.stringify(ledger, null, 2)}`,
    `Elapsed time: ${formatDuration(elapsedSec)} of ${session.targetMinutes}:00. Remaining topics: ${remainingTopics.join(", ") || "none"}.`,
    `Directive: ${directive}`,
    `Full Ordered Transcript:\n\n${formatTranscript(transcript)}`,
  ].join("\n\n---\n\n");

  const res = await generateStructuredJson(
    {
      tier: "turn",
      systemPrompt,
      userPrompt,
      preferredProvider,
      temperature: 0.55,
      maxOutputTokens: 700,
    },
    deps,
  );

  const parsed = TurnDecisionSchema.parse(res.data);
  const { decision, nextLedger } = enforceTurnGuardrails({
    decision: parsed,
    ledger,
    elapsedSec,
    targetMinutes: session.targetMinutes,
  });

  return {
    spokenPrompt: parsed.spokenPrompt,
    decision,
    topic: nextLedger.currentTopic,
    ledger: nextLedger,
    provider: res.provider,
    model: res.model,
  };
}

export async function runReport(
  params: {
    session: {
      roleTitle: string;
      level: string;
      interviewType: string;
      persona: string;
      targetMinutes: number;
      resumeSummary?: string | null;
      jobDescription?: string | null;
      turnModel?: string | null;
    };
    ledger: InterviewLedger;
    transcript: TranscriptTurnRecord[];
    preferredProvider?: ProviderPreference;
  },
  deps: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch; useGrounding?: boolean } = {},
): Promise<{
  report: InterviewReport;
  provider: ProviderId;
  model: string;
  avgWpm: number;
  fillerCounts: Record<string, number>;
  totalDurationSec: number;
}> {
  const { session, ledger, transcript, preferredProvider } = params;
  const delivery = aggregateDeliveryMetrics(transcript);

  const groundingQuery = [
    session.roleTitle,
    session.jobDescription ?? "",
    ...ledger.weakSpots,
    ...ledger.topicsPlanned,
  ].join(" ");
  const matchedNotes = deps.useGrounding === false ? [] : findRelevantNotes(groundingQuery, 8);

  const criteriaSpec = RUBRIC_CRITERIA.map(
    (c) => `- key="${c.key}", label="${c.label}", weight=${c.weight}`,
  ).join("\n");

  const systemPrompt = [
    "You are a senior hiring committee evaluator producing an honest, evidence-backed mock interview report.",
    "Do not inflate scores. Quote exact short phrases from the candidate's transcript as evidence.",
    "Use objective delivery metrics (WPM, filler counts, speaking duration) directly in Communication Skills and deliverySummary.coachingNote.",
    "Only link studyPlan items to noteHref values that appear in the provided Quizzer notes list (omit noteHref/noteTitle if no note matches).",
    "Return strictly a single JSON object matching:",
    JSON.stringify({
      hireReadiness: "Strong Hire | Hire | Borderline | Needs Practice",
      executiveSummary: "string (2-4 sentences)",
      topStrengths: ["string (2-4 items)"],
      priorityGrowthAreas: ["string (2-4 items)"],
      criteria: [
        {
          key: "technical_knowledge",
          label: "Technical Knowledge",
          weight: 25,
          score: "number 0-10",
          rationale: "string",
          evidenceQuotes: ["verbatim short quote from candidate"],
        },
      ],
      deliveryCoachingNote: "string (actionable pacing/filler/clarity coaching)",
      questionReviews: [
        {
          turnIndex: "number (interviewer turn index)",
          question: "string",
          decision: "string or null",
          topic: "string or null",
          answerExcerpt: "string",
          wentWell: "string",
          missing: "string",
          strongerAnswer: "string (concise stronger spoken answer)",
        },
      ],
      studyPlan: [
        {
          topic: "string",
          priority: "high | medium | low",
          action: "string",
          drillPrompt: "string (optional)",
          noteTitle: "string (optional, must match provided Quizzer note)",
          noteHref: "string (optional, must match provided Quizzer note)",
        },
      ],
    }),
  ].join("\n");

  const userPrompt = [
    formatBrief(session),
    `Interview Ledger:\n${JSON.stringify(ledger, null, 2)}`,
    `Required 6 Criteria (include ALL 6 in exact order):\n${criteriaSpec}`,
    `Objective Candidate Delivery Telemetry:\n${JSON.stringify(delivery, null, 2)}`,
    matchedNotes.length > 0
      ? `Available Quizzer Study Notes:\n${matchedNotes
          .map((n) => `- ${n.title} (${n.topicName}) -> ${n.href}`)
          .join("\n")}`
      : "No Quizzer notes matched this topic.",
    `Complete Ordered Transcript:\n\n${formatTranscript(transcript)}`,
  ].join("\n\n---\n\n");

  const res = await generateStructuredJson(
    {
      tier: "report",
      systemPrompt,
      userPrompt,
      preferredProvider,
      temperature: 0.25,
      maxOutputTokens: 4096,
    },
    deps,
  );

  const raw = res.data as Record<string, unknown>;
  const rawCriteria = Array.isArray(raw.criteria) ? raw.criteria : [];
  const normalizedCriteria = RUBRIC_CRITERIA.map((spec) => {
    const match = rawCriteria.find(
      (c): c is Record<string, unknown> =>
        typeof c === "object" && c !== null && (c as Record<string, unknown>).key === spec.key,
    );
    const rawScore = Number(match?.score);
    const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(10, Math.round(rawScore * 10) / 10)) : 5;
    return {
      key: spec.key,
      label: spec.label,
      weight: spec.weight,
      score,
      rationale:
        typeof match?.rationale === "string" && match.rationale.trim()
          ? match.rationale.trim().slice(0, 900)
          : "Evaluated from the available transcript turns.",
      evidenceQuotes: Array.isArray(match?.evidenceQuotes)
        ? match.evidenceQuotes
            .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
            .slice(0, 4)
            .map((q) => q.trim().slice(0, 400))
        : [],
    };
  });

  const overallScore = computeWeightedScore(normalizedCriteria);
  const rawHire = typeof raw.hireReadiness === "string" ? raw.hireReadiness : "";
  const hireReadiness =
    rawHire === "Strong Hire" ||
    rawHire === "Hire" ||
    rawHire === "Borderline" ||
    rawHire === "Needs Practice"
      ? rawHire
      : overallScore >= 8.2
        ? "Strong Hire"
        : overallScore >= 6.8
          ? "Hire"
          : overallScore >= 5
            ? "Borderline"
            : "Needs Practice";

  const studyPlanInput: StudyPlanItem[] = Array.isArray(raw.studyPlan)
    ? raw.studyPlan
        .filter((s): s is Record<string, unknown> => typeof s === "object" && s !== null)
        .map((s): StudyPlanItem => {
          const priority: StudyPlanItem["priority"] =
            s.priority === "high" || s.priority === "medium" || s.priority === "low"
              ? s.priority
              : "medium";
          return {
            topic:
              typeof s.topic === "string" && s.topic.trim()
                ? s.topic.trim().slice(0, 120)
                : "Core fundamentals",
            priority,
            action:
              typeof s.action === "string" && s.action.trim()
                ? s.action.trim().slice(0, 600)
                : "Review key concepts and practice explaining trade-offs aloud.",
            drillPrompt:
              typeof s.drillPrompt === "string" && s.drillPrompt.trim()
                ? s.drillPrompt.trim().slice(0, 400)
                : undefined,
            noteTitle:
              typeof s.noteTitle === "string" && s.noteTitle.trim()
                ? s.noteTitle.trim().slice(0, 180)
                : undefined,
            noteHref:
              typeof s.noteHref === "string" && s.noteHref.trim()
                ? s.noteHref.trim().slice(0, 240)
                : undefined,
          };
        })
        .slice(0, 8)
    : [];

  const linkedStudyPlan =
    deps.useGrounding === false
      ? studyPlanInput
      : attachQuizzerLinksToStudyPlan(studyPlanInput, matchedNotes);

  const reportCandidate = {
    overallScore,
    hireReadiness,
    executiveSummary:
      typeof raw.executiveSummary === "string" && raw.executiveSummary.trim().length >= 10
        ? raw.executiveSummary.trim().slice(0, 1200)
        : "Interview completed. Review each criterion and transcript item below for specific improvements.",
    topStrengths: Array.isArray(raw.topStrengths) && raw.topStrengths.length > 0
      ? raw.topStrengths.filter((s): s is string => typeof s === "string" && s.trim().length > 0).slice(0, 5)
      : ["Completed the spoken interview end to end."],
    priorityGrowthAreas: Array.isArray(raw.priorityGrowthAreas) && raw.priorityGrowthAreas.length > 0
      ? raw.priorityGrowthAreas.filter((s): s is string => typeof s === "string" && s.trim().length > 0).slice(0, 5)
      : ["Add concrete trade-offs and edge cases to strengthen technical depth."],
    criteria: normalizedCriteria,
    deliverySummary: {
      avgWpm: delivery.avgWpm,
      totalDurationSec: delivery.totalDurationSec,
      avgTurnDurationSec: delivery.avgTurnDurationSec,
      totalFillers: delivery.totalFillers,
      fillerCounts: delivery.fillerCounts,
      coachingNote:
        typeof raw.deliveryCoachingNote === "string" && raw.deliveryCoachingNote.trim()
          ? raw.deliveryCoachingNote.trim().slice(0, 700)
          : delivery.avgWpm > 175
            ? "Your pace ran slightly fast; pause briefly before summarizing trade-offs."
            : delivery.totalFillers > 8
              ? "Replace filler words with a short silent pause while structuring your next point."
              : "Delivery pacing and conciseness stayed balanced across turns.",
    },
    questionReviews: Array.isArray(raw.questionReviews)
      ? raw.questionReviews
          .filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null)
          .slice(0, 30)
          .map((r, i) => ({
            turnIndex: Number.isInteger(r.turnIndex) && Number(r.turnIndex) >= 0 ? Number(r.turnIndex) : i * 2,
            question: typeof r.question === "string" && r.question.trim() ? r.question.trim().slice(0, 1200) : "Interview question",
            decision: typeof r.decision === "string" ? r.decision.slice(0, 40) : null,
            topic: typeof r.topic === "string" ? r.topic.slice(0, 120) : null,
            answerExcerpt: typeof r.answerExcerpt === "string" ? r.answerExcerpt.trim().slice(0, 2000) : "",
            wentWell: typeof r.wentWell === "string" && r.wentWell.trim() ? r.wentWell.trim().slice(0, 700) : "Addressed the prompt directly.",
            missing: typeof r.missing === "string" && r.missing.trim() ? r.missing.trim().slice(0, 700) : "Could include more concrete examples or edge cases.",
            strongerAnswer: typeof r.strongerAnswer === "string" && r.strongerAnswer.trim() ? r.strongerAnswer.trim().slice(0, 1200) : "Lead with a direct thesis, explain trade-offs, and finish with a concrete example.",
          }))
      : [],
    studyPlan: linkedStudyPlan,
    generatedBy: {
      provider: res.provider,
      turnModel: session.turnModel ?? null,
      reportModel: res.model,
    },
  };

  const report = InterviewReportSchema.parse(reportCandidate);
  return {
    report,
    provider: res.provider,
    model: res.model,
    avgWpm: delivery.avgWpm,
    fillerCounts: delivery.fillerCounts,
    totalDurationSec: delivery.totalDurationSec,
  };
}

export async function transcribeAudio(
  params: { audio: Blob; filename: string; language?: string },
  deps: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch } = {},
): Promise<{ text: string; model: string }> {
  return transcribeWithGroqWhisper(params, deps);
}
