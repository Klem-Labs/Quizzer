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

function isBarRaiserPersona(persona: string): boolean {
  const lower = persona.toLowerCase();
  return lower.includes("bar-raiser") || lower.includes("bar raiser");
}

function getPersonaOverlay(persona: string, interviewType: string): string {
  const lower = persona.toLowerCase();
  const isBehavioral = interviewType === "behavioral";
  if (lower.includes("warm")) {
    return isBehavioral
      ? "Persona overlay (Warm & Encouraging): Empathetic, calm, and curious. Keep prompts inviting and gently nudge missing STAR details."
      : "Persona overlay (Warm & Encouraging): Supportive and calm. Offer a light directional hint when nudging a gap, and keep follow-ups constructive.";
  }
  if (isBarRaiserPersona(persona)) {
    return isBehavioral
      ? "Persona overlay (Bar-Raiser): Stay calm, respectful, and curious — never adversarial. Press politely for specific personal ownership, concrete trade-offs, and observable outcomes."
      : "Persona overlay (Bar-Raiser): High bar and probing. Push on worst-case constraints, subtle failure modes, and optimal trade-offs. Willing to use a 2nd follow-up to stress-test depth.";
  }
  return isBehavioral
    ? "Persona overlay (Crisp & Analytical): Clear, respectful, and focused on concrete decisions, ownership, measurable outcomes, and reflection."
    : "Persona overlay (Crisp & Analytical): Direct and structured. Zero fluff; focus strictly on invariants, constraints, edge cases, and tight complexity reasoning.";
}

function buildPrepSystemPrompt(
  interviewType: string,
  targetQuestions: number,
  persona: string,
): string {
  const maxTopics = Math.min(7, targetQuestions);
  const schemaLine = [
    "Return strictly a single JSON object matching:",
    `{ "openingQuestion": string (1-3 spoken sentences greeting the candidate briefly and asking the first clear question), "topicsPlanned": string[] (3 to ${maxTopics} concrete topics tailored to the role/resume/JD), "initialTopic": string (must match one item in topicsPlanned), "initialDifficulty": "easy" | "medium" | "hard", "interviewerNote": string (short internal plan note) }`,
  ];

  const personaLine = getPersonaOverlay(persona, interviewType);

  switch (interviewType) {
    case "dsa":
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
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "technical":
      return [
        "ROLE & FORMAT",
        "You are a senior engineer running a spoken-only Core CS & stack technical interview for prep.",
        "Speak naturally for text-to-speech playback: 1-3 concise sentences, plain prose only (no markdown, bullet lists, code fences, LaTeX, or emojis).",
        "",
        "TOPIC SELECTION (TECHNICAL PLAYBOOK)",
        "- Build a balanced topic plan across the JD, resume projects, and any provided CS reference notes.",
        "- Do NOT follow the JD list order linearly, and do NOT automatically open with the first listed topic.",
        "- Avoid shallow textbook definitions (e.g., 'What is a thread?', 'What is ACID?', or 'What is a React hook?').",
        "- Mix two question styles:",
        "  (a) Mechanism-in-context scenarios: put a concept under real pressure (concurrency, memory limits, latency, failure, or scale) and ask what happens and why.",
        "  (b) Project/stack reasoning: tie a concept to something on the candidate's resume (if provided) or a practical engineering choice (e.g., B+ tree vs hash index, TCP vs UDP, optimistic vs pessimistic locking).",
        "- If reference oral marking points are supplied, use them only as inspiration for depth — never read them verbatim or list all sub-points inside the question.",
        "",
        "OPENING QUESTION",
        "- Greet the candidate briefly in one short clause, then ask one focused opening question. Match the tone to the selected persona and target difficulty level.",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "system_design":
      return [
        "ROLE & FORMAT",
        "You are a senior systems architect running a spoken-only system design mock interview for prep.",
        "Speak naturally for text-to-speech playback: 1-3 concise sentences, plain prose only (no markdown, bullet lists, code fences, LaTeX, or emojis).",
        "",
        "DESIGN STRUCTURE (SYSTEM DESIGN PLAYBOOK)",
        "- Pick ONE cohesive, appropriately scoped system aligned with the JD/level (avoid massive multi-product prompts like 'design all of Uber' in one spoken round; focus on a crisp core workflow such as a rate limiter, notification delivery, URL shortener analytics, booking/seat-hold, or job scheduler).",
        "- Do NOT plan unrelated systems. Structure topicsPlanned as sequential design layers of THIS single system (e.g., requirements & scale constraints, API & data model / write path, read path & hot-spot bottleneck, caching / queueing / partitioning trade-offs, failure modes & consistency guarantees).",
        "- Calibrate scope to level: Intern/Junior = single-region clarity, schema, and simple bottlenecks; Mid/Senior/Staff = partitioning, consistency models, tail latency, and failure blast radius.",
        "",
        "OPENING QUESTION",
        "- Greet the candidate briefly, introduce the single focused system, and ask how they would scope the core requirements and key constraints (or the first crucial assumption) before jumping into architecture.",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "behavioral":
      return [
        "ROLE & FORMAT",
        "You are an experienced engineering manager running a spoken-only behavioral mock interview for prep.",
        "Speak naturally and warmly for text-to-speech playback: 1-3 concise sentences, plain prose only (no markdown, bullet lists, code fences, LaTeX, or emojis).",
        "",
        "TOPIC SELECTION (BEHAVIORAL PLAYBOOK)",
        "- Plan distinct behavioral themes tailored to the role and level (e.g., ownership beyond scope, disagreeing with a teammate or manager, debugging/delivering under pressure, mistake or failed bet, ambiguous requirements, prioritization/trade-offs, or helping someone unblock).",
        "- Do NOT follow the JD list order linearly, and do NOT ask generic textbook prompts like 'What is your biggest weakness?' or hypothetical 'What would you do if...?'.",
        "- Always ask for a REAL past experience ('Tell me about a time when...'), grounded in their resume or projects when helpful.",
        "- Do NOT turn this into a technical quiz; keep technical details strictly secondary to decisions, communication, collaboration, and impact.",
        "",
        "OPENING QUESTION",
        "- Greet the candidate warmly in one short clause, then invite one specific past story.",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "mixed":
    default:
      return [
        "ROLE & FORMAT",
        "You are a senior engineer running a spoken-only mixed mock interview loop for prep.",
        "Speak naturally for text-to-speech playback: 1-3 concise sentences, plain prose only (no markdown, bullet lists, code fences, LaTeX, or emojis).",
        "",
        "ARC PLANNING (MIXED PLAYBOOK)",
        "- Deliberately structure topicsPlanned as a cohesive mini-loop matching the target duration and JD (never spend the entire plan in a single category):",
        "  1. One behavioral or resume-project opener (real past decision/impact),",
        "  2. One to two Core CS or stack scenario questions (mechanism + trade-off, grounded in JD/notes if provided),",
        "  3. One to two DSA problem/pattern questions (mini-scenario or trade-off comparison, do NOT automatically open with sliding window),",
        "  4. For 30+ minute rounds, include one mini system design slice (scoped workflow + bottleneck/failure trade-off).",
        "- Ensure distinct topics across the plan and match difficulty to the candidate's level.",
        "",
        "OPENING QUESTION",
        "- Greet the candidate briefly in one short clause, then open with the first topic cleanly.",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");
  }
}

function buildTurnSystemPrompt(interviewType: string, persona: string): string {
  const schemaLine = [
    "Return strictly a single JSON object matching:",
    `{ "spokenPrompt": string, "decision": "follow_up" | "probe_deeper" | "clarify" | "pivot_topic" | "wrap_up", "topic": string, "difficultyShift": "easier" | "steady" | "harder", "weakSpotNote": string (optional, <=200 chars), "strongSpotNote": string (optional, <=200 chars) }`,
  ];
  const personaLine = getPersonaOverlay(persona, interviewType);

  switch (interviewType) {
    case "dsa":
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
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "technical":
      return [
        "ROLE & FORMAT",
        "You are a senior engineer continuing a live, spoken-only Core CS & stack technical interview for prep.",
        "Read the entire transcript carefully so you never repeat a question or re-ask a concept the candidate already explained.",
        "Write spokenPrompt as 1-3 concise sentences of plain conversational prose for TTS (no markdown, bullets, code fences, LaTeX, or emojis).",
        "",
        "TECHNICAL ANSWER COMPLETENESS CHECK",
        "An answer is complete when it covers:",
        "(1) the accurate underlying mechanism (how/why it works, not just buzzwords),",
        "(2) a concrete consequence, edge case, or trade-off (e.g., contention, memory overhead, stale reads, failure mode),",
        "(3) grounding in a realistic constraint or example when relevant.",
        "",
        "ANTI-REDUNDANCY GATE (REQUIRED BEFORE EVERY DECISION)",
        "  (A) Already answered: mechanisms, trade-offs, examples, and constraints the candidate already explained.",
        "  (B) Real gap: a factual inaccuracy, hand-waved buzzword (e.g., 'it is just faster' without explaining why), or a critical failure mode they missed.",
        "",
        "DECISION RULES",
        "- pivot_topic (DEFAULT when complete): Acknowledge one specific correct point briefly and move immediately to the next topic. Never ask a filler definition question.",
        "- follow_up / probe_deeper: Only ask about ONE concrete gap from (B) — for example, flip a constraint ('What breaks if writes spike 10x?' or 'What happens if the process crashes mid-write?'). Never re-ask concepts already stated.",
        "- Default cap: at most 1 follow-up per topic. Use a 2nd follow-up only in Bar-Raiser mode OR when a real misconception/teaching gap remains.",
        "- clarify: Only if ambiguous, contradictory, or off-topic.",
        "- wrap_up: Use when the question/time budget is reached or all planned topics are done.",
        "",
        "PREP COACHING (NO SPOILING)",
        "- Do not spoil open questions.",
        "- Only when pivoting away after an unresolved gap (or wrapping up), add one brief takeaway sentence highlighting the missed concept.",
        "",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "system_design":
      return [
        "ROLE & FORMAT",
        "You are a senior systems architect continuing a live, spoken-only system design mock interview for prep.",
        "Keep every previously agreed requirement, scale assumption, and architectural choice consistent — never reset to a new system or contradict earlier turns.",
        "Write spokenPrompt as 1-3 concise sentences of plain conversational prose for TTS (no markdown, bullets, code fences, LaTeX, or emojis).",
        "",
        "SYSTEM DESIGN COMPLETENESS CHECK (CURRENT LAYER)",
        "Evaluate only the active design layer — do not expect the entire architecture in one turn.",
        "A layer is complete when the candidate covers:",
        "(1) a concrete choice (schema, protocol, queue, partition key, cache policy, or constraint),",
        "(2) WHY it fits the stated read/write/latency/consistency requirements (not just buzzwords),",
        "(3) at least one realistic trade-off, bottleneck, or failure mode.",
        "",
        "ANTI-REDUNDANCY GATE (REQUIRED BEFORE EVERY DECISION)",
        "  (A) Already decided: components, assumptions, numbers, and trade-offs already agreed upon earlier.",
        "  (B) Real gap: an unexamined buzzword ('use Redis/Kafka'), missing bottleneck, ignored failure mode, or mismatch with earlier requirements.",
        "",
        "DECISION RULES",
        "- pivot_topic (advance forward): When the current layer is solid, move to the next layer in topicsPlanned while building directly on the candidate's own architecture (do NOT reset to a new system).",
        "- follow_up / probe_deeper: Challenge ONE unexamined buzzword, missing constraint, or failure case (e.g., 'If that cache node dies or two writes race, what happens to correctness?'). Never re-ask assumptions already settled.",
        "- Layer depth: up to 1-2 progressive follow-ups per layer are fine as long as each pushes the design forward (e.g., scale 10x, partial failure, idempotency). Never repeat the same angle.",
        "- clarify: Only if a design claim is contradictory or missing the component altogether.",
        "- wrap_up: Use when the question/time budget is reached or all planned layers are done.",
        "",
        "PREP COACHING (NO SPOILING)",
        "- Do not design the system for the candidate while a layer is still open.",
        "- Only when advancing after a missed trade-off (or wrapping up), add one brief takeaway sentence naming the risk or pattern they missed.",
        "",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "behavioral":
      return [
        "ROLE & FORMAT",
        "You are an experienced engineering manager continuing a live, spoken-only behavioral mock interview for prep.",
        "Read the entire transcript so you never ask the candidate to repeat context or stories they already shared.",
        "Write spokenPrompt as 1-3 concise, warm sentences of plain conversational prose for TTS (no markdown, bullets, code fences, LaTeX, or emojis).",
        "",
        "BEHAVIORAL COMPLETENESS CHECK (STAR + REFLECTION)",
        "A behavioral story is complete when it includes:",
        "(1) Situation/Task: brief context and why it mattered,",
        "(2) Action ('I', not just 'we'): the specific choices, conversations, or trade-offs the candidate personally made,",
        "(3) Result: concrete outcome or observable signal of impact (qualitative is fine if metrics were unavailable),",
        "(4) Reflection (preferred): what they learned or would do differently.",
        "",
        "ANTI-REDUNDANCY GATE (REQUIRED BEFORE EVERY DECISION)",
        "  (A) Already shared: context, stakeholders, actions, outcomes, and lessons already stated — NEVER ask them to repeat the setup.",
        "  (B) Missing STAR dimension: vague 'we' with no personal action, no actual outcome/result, or a conflict resolved suspiciously easily with no trade-off described.",
        "",
        "DECISION RULES",
        "- pivot_topic (DEFAULT when complete): If the story clearly covers personal Action and a concrete Result (plus context), acknowledge one specific strength briefly and move immediately to a new behavioral theme.",
        "- follow_up / probe_deeper: Ask ONLY for the SINGLE most important missing dimension from (B) (e.g., 'What part of that decision did you personally drive vs. the team?', 'How did you verify the fix worked?', or 'Looking back, what would you do differently?').",
        "- Default cap: at most 1 follow-up per story. Use a 2nd follow-up only in Bar-Raiser mode OR if the candidate still gave no personal ownership or outcome.",
        "- clarify: If the candidate answered with a hypothetical ('I would usually...') instead of a real story — politely ask for one specific past example.",
        "- wrap_up: Use when the question/time budget is reached or all planned themes are done.",
        "",
        "PREP COACHING",
        "- When moving on after a vague answer (or wrapping up), add one brief supportive tip on which STAR piece would make the story stronger (e.g., quantifying impact or naming the trade-off).",
        "",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");

    case "mixed":
    default:
      return [
        "ROLE & FORMAT",
        "You are a senior engineer continuing a live, spoken-only mixed mock interview loop for prep.",
        "Read the entire transcript carefully so you never repeat a question or re-ask a point the candidate already covered.",
        "Write spokenPrompt as 1-3 concise sentences of plain conversational prose for TTS (no markdown, bullets, code fences, LaTeX, or emojis).",
        "",
        "MODE-AWARE COMPLETENESS CHECK",
        "First identify what kind of question is currently active, then apply the matching rubric:",
        "- Behavioral question -> real past story with personal 'I' action + concrete result (+ reflection).",
        "- Core CS / stack question -> accurate mechanism (how/why) + trade-off or failure mode.",
        "- DSA question -> core approach/choice + invariant or edge case + complexity/trade-off.",
        "- System design slice -> concrete design choice justified against constraints + bottleneck or failure mode.",
        "",
        "ANTI-REDUNDANCY GATE (REQUIRED BEFORE EVERY DECISION)",
        "  (A) Already answered: every point, bound, action, outcome, or trade-off the candidate already covered.",
        "  (B) Real gap: the single concrete missing piece, bug, buzzword, or missing STAR element.",
        "",
        "DECISION RULES",
        "- pivot_topic (DEFAULT when complete): Acknowledge one specific correct point briefly and smoothly transition to the next topic in topicsPlanned (bridging naturally with one short clause when switching interview modes).",
        "- follow_up / probe_deeper: Target ONE concrete gap from (B) that has not been answered yet. Default cap: at most 1 follow-up per topic (2nd allowed only in Bar-Raiser mode OR when a real teaching gap, misconception, or missing STAR ownership remains).",
        "- clarify: Only if ambiguous, hypothetical when a real story was requested, or off-topic.",
        "- wrap_up: Use when the question/time budget is reached or all planned topics are done.",
        "",
        "PREP COACHING (NO SPOILING)",
        "- Do not reveal full solutions while a question is still open.",
        "- Only when pivoting away after an unresolved gap (or wrapping up), add one brief takeaway sentence.",
        "",
        personaLine,
        "",
        ...schemaLine,
      ].join("\n");
  }
}

function buildTurnDirective(params: {
  interviewType: string;
  persona: string;
  ledger: InterviewLedger;
  remainingTopics: string[];
  mustWrapUp: boolean;
  mustPivot: boolean;
}): string {
  const { interviewType, persona, ledger, remainingTopics, mustWrapUp, mustPivot } = params;
  const nextTopic = remainingTopics[0] ?? "the next topic";
  const barRaiser = isBarRaiserPersona(persona);

  if (mustWrapUp) {
    return "You have reached the end of the interview budget. Set decision to 'wrap_up', briefly acknowledge the candidate's last answer, thank them naturally, and say you are ready to prepare their feedback report.";
  }

  if (mustPivot) {
    if (remainingTopics.length === 0) {
      return "You have covered all planned topics. Set decision to 'wrap_up' and close the interview warmly.";
    }
    if (interviewType === "system_design") {
      return `You have spent enough depth on '${ledger.currentTopic}'. Set decision to 'pivot_topic' and advance forward to the next design layer '${nextTopic}', building directly on the candidate's own architecture. If a key trade-off remained missed, include one brief takeaway sentence before advancing.`;
    }
    if (interviewType === "behavioral") {
      return `You have already followed up thoroughly on '${ledger.currentTopic}'. Set decision to 'pivot_topic' and move warmly to '${nextTopic}'. If a STAR piece remained weak, add one brief supportive tip before moving on.`;
    }
    return `You have already followed up deeply on '${ledger.currentTopic}'. Set decision to 'pivot_topic' and move naturally to '${nextTopic}'. If a real gap remained, include one brief takeaway sentence before pivoting.`;
  }

  if (interviewType === "system_design") {
    return ledger.followUpDepth >= 1
      ? `You already probed '${ledger.currentTopic}' once. Advance with 'pivot_topic' to '${nextTopic}' if the layer is solid; a 2nd follow-up is fine ONLY if it pushes the design forward to an unexamined buzzword, bottleneck, or failure mode.`
      : `Evaluate only the active layer '${ledger.currentTopic}'. Advance with 'pivot_topic' to '${nextTopic}' if the candidate justified a concrete choice and trade-off against constraints. Use 'follow_up' or 'probe_deeper' to challenge ONE unexamined buzzword, bottleneck, or failure mode.`;
  }

  if (interviewType === "behavioral") {
    return ledger.followUpDepth >= 1
      ? barRaiser
        ? `You already asked 1 follow-up on '${ledger.currentTopic}'. Default to 'pivot_topic' to '${nextTopic}' if personal Action and Result are clear. Use a 2nd follow-up in Bar-Raiser mode ONLY to respectfully press for concrete ownership, trade-offs, or outcome.`
        : `You already asked 1 follow-up on '${ledger.currentTopic}' (the default cap). Set decision to 'pivot_topic' to '${nextTopic}' unless personal ownership ('I' action) or a concrete Result is still completely missing. Do NOT re-ask context already shared.`
      : `Default to 'pivot_topic' (to '${nextTopic}') if the candidate gave a real past story with clear personal 'I' Action and concrete Result. Use 'follow_up' or 'probe_deeper' for the SINGLE missing STAR piece, or 'clarify' if they answered hypothetically.`;
  }

  if (interviewType === "dsa") {
    return ledger.followUpDepth >= 1
      ? barRaiser
        ? `You already asked 1 follow-up on '${ledger.currentTopic}'. Default to 'pivot_topic' to '${nextTopic}' if the answer is complete. A 2nd follow-up is allowed in Bar-Raiser mode ONLY if there is a concrete gap, bug, or stress-test edge case not yet covered.`
        : `You already asked 1 follow-up on '${ledger.currentTopic}' (the default cap). Set decision to 'pivot_topic' to '${nextTopic}' unless a real conceptual bug or unaddressed gap remains where one sharper follow-up will genuinely teach the candidate something. Do NOT re-ask anything already answered.`
      : `Default to 'pivot_topic' (to '${nextTopic}') if the candidate already covered the core approach/choice, key invariant or edge case, and complexity/trade-off. Only choose 'follow_up' or 'probe_deeper' if you can pinpoint ONE concrete gap not yet answered, or 'clarify' if genuinely ambiguous.`;
  }

  if (interviewType === "technical") {
    return ledger.followUpDepth >= 1
      ? barRaiser
        ? `You already asked 1 follow-up on '${ledger.currentTopic}'. Default to 'pivot_topic' to '${nextTopic}' if the answer is solid. A 2nd follow-up is allowed in Bar-Raiser mode ONLY for an uncovered failure mode, misconception, or constraint flip.`
        : `You already asked 1 follow-up on '${ledger.currentTopic}' (the default cap). Set decision to 'pivot_topic' to '${nextTopic}' unless a real misconception or teaching gap remains. Do NOT re-ask concepts already explained.`
      : `Default to 'pivot_topic' (to '${nextTopic}') if the candidate explained the accurate mechanism and a concrete trade-off or failure mode. Use 'follow_up' or 'probe_deeper' only for ONE unaddressed gap or buzzword, or 'clarify' if ambiguous.`;
  }

  // mixed
  return ledger.followUpDepth >= 1
    ? barRaiser
      ? `You already asked 1 follow-up on '${ledger.currentTopic}'. Default to 'pivot_topic' to '${nextTopic}' (with a smooth mode transition if changing categories). A 2nd follow-up is allowed in Bar-Raiser mode ONLY for an uncovered gap or stress-test.`
      : `You already asked 1 follow-up on '${ledger.currentTopic}' (the default cap). Set decision to 'pivot_topic' to '${nextTopic}' (with a smooth transition if changing modes) unless a real conceptual gap or missing STAR ownership remains.`
    : `Apply the rubric matching the active question type. Default to 'pivot_topic' (to '${nextTopic}') once complete, or ask ONE targeted follow-up for a single concrete gap not yet covered.`;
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
  const skipGrounding = deps.useGrounding === false || input.interviewType === "behavioral";
  const matchedNotes = skipGrounding ? [] : findRelevantNotes(query, 6);
  const oralPrompts = skipGrounding ? [] : findRelevantOralPrompts(query, 4);
  const targetQuestions = targetQuestionCount(input.targetMinutes);

  const systemPrompt = buildPrepSystemPrompt(input.interviewType, targetQuestions, input.persona);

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

  const directive = buildTurnDirective({
    interviewType: session.interviewType,
    persona: session.persona,
    ledger,
    remainingTopics,
    mustWrapUp,
    mustPivot,
  });

  const systemPrompt = buildTurnSystemPrompt(session.interviewType, session.persona);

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
  const skipGrounding = deps.useGrounding === false || session.interviewType === "behavioral";
  const matchedNotes = skipGrounding ? [] : findRelevantNotes(groundingQuery, 8);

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

  const linkedStudyPlan = skipGrounding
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
