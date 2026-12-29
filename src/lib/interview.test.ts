import assert from "node:assert/strict";
import { test } from "node:test";
import { enforceTurnGuardrails, runPrep, runReport, runTurn } from "./interview/engine";
import {
  extractJsonObject,
  generateStructuredJson,
  getAvailableProviders,
} from "./interview/providers";
import { PrepInputSchema, type InterviewLedger } from "./interview/schemas";
import {
  aggregateDeliveryMetrics,
  capBriefText,
  computeDeliveryMetrics,
  computeWeightedScore,
  countFillers,
  redactPII,
} from "./interview/telemetry";

test("PrepInputSchema validates bounds and defaults provider to auto", () => {
  const parsed = PrepInputSchema.parse({
    roleTitle: "Backend Engineer",
    level: "Mid-Level (2–5 yrs)",
    interviewType: "system_design",
    targetMinutes: 25,
    persona: "Crisp & Analytical",
  });
  assert.equal(parsed.preferredProvider, "auto");
  assert.equal(parsed.resumeText, "");
  assert.throws(() =>
    PrepInputSchema.parse({
      roleTitle: "X",
      level: "Junior",
      interviewType: "technical",
      targetMinutes: 3,
      persona: "Warm",
    }),
  );
});

test("telemetry counts fillers with word boundaries and computes WPM accurately", () => {
  const text = "Um I think like this is likely actually sort of faster, um you know.";
  const fillers = countFillers(text);
  assert.equal(fillers.um, 2);
  assert.equal(fillers.like, 1); // "likely" must not be counted
  assert.equal(fillers.actually, 1);
  assert.equal(fillers["sort of"], 1);
  assert.equal(fillers["you know"], 1);

  const metrics = computeDeliveryMetrics("one two three four five six seven eight nine ten", 6);
  assert.equal(metrics.wordCount, 10);
  assert.equal(metrics.wpm, 100);

  const agg = aggregateDeliveryMetrics([
    { speaker: "interviewer", text: "ignored prompt", durationSec: 10 },
    { speaker: "candidate", text: "um one two three four five", durationSec: 3 },
    { speaker: "candidate", text: "six seven eight nine ten uh", durationSec: 3 },
  ]);
  assert.equal(agg.turnCount, 2);
  assert.equal(agg.totalDurationSec, 6);
  assert.equal(agg.avgWpm, 120);
  assert.equal(agg.totalFillers, 2);
});

test("redactPII strips emails and phone numbers without stripping years or short numbers", () => {
  const raw = "Built APIs in 2025. Contact jane.doe@example.com or +91 98765 43210 on port 5432.";
  const redacted = redactPII(raw);
  assert.ok(!redacted.includes("jane.doe@example.com"));
  assert.ok(!redacted.includes("98765"));
  assert.ok(redacted.includes("[email redacted]"));
  assert.ok(redacted.includes("[phone redacted]"));
  assert.ok(redacted.includes("2025"));
  assert.ok(redacted.includes("5432"));
  assert.ok(capBriefText(raw, 40).length <= 40);
});

test("extractJsonObject handles raw JSON and fenced JSON blocks", () => {
  assert.deepEqual(extractJsonObject('{"ok":true}'), { ok: true });
  assert.deepEqual(extractJsonObject("Here is JSON:\n```json\n{\"score\":8}\n```"), { score: 8 });
});

test("weighted score calculation clamps scores and respects rubric weights", () => {
  const score = computeWeightedScore([
    { score: 10, weight: 50 },
    { score: 6, weight: 50 },
  ]);
  assert.equal(score, 8);
  assert.equal(
    computeWeightedScore([
      { score: 14, weight: 100 },
    ]),
    10,
  );
});

test("enforceTurnGuardrails caps followUpDepth and pivots or wraps up", () => {
  const baseLedger: InterviewLedger = {
    topicsPlanned: ["Processes", "Deadlocks", "Indexing"],
    topicsCovered: [],
    currentTopic: "Processes",
    followUpDepth: 2,
    currentDifficulty: "medium",
    weakSpots: [],
    strongSpots: [],
    targetQuestions: 7,
    questionsAsked: 3,
  };

  const pivoted = enforceTurnGuardrails({
    decision: {
      spokenPrompt: "Tell me more about fork.",
      decision: "follow_up",
      topic: "Processes",
      difficultyShift: "harder",
      weakSpotNote: "Missed copy-on-write",
    },
    ledger: baseLedger,
    elapsedSec: 300,
    targetMinutes: 20,
  });

  assert.equal(pivoted.decision, "pivot_topic");
  assert.equal(pivoted.nextLedger.currentTopic, "Deadlocks");
  assert.equal(pivoted.nextLedger.followUpDepth, 0);
  assert.deepEqual(pivoted.nextLedger.topicsCovered, ["Processes"]);
  assert.equal(pivoted.nextLedger.currentDifficulty, "hard");
  assert.deepEqual(pivoted.nextLedger.weakSpots, ["Missed copy-on-write"]);

  const wrapped = enforceTurnGuardrails({
    decision: {
      spokenPrompt: "One more question.",
      decision: "follow_up",
      topic: "Deadlocks",
      difficultyShift: "steady",
    },
    ledger: { ...baseLedger, questionsAsked: 7 },
    elapsedSec: 400,
    targetMinutes: 20,
  });
  assert.equal(wrapped.decision, "wrap_up");
});

test("multi-provider router fails over from Gemini 429 to Groq automatically", async () => {
  const calls: string[] = [];
  const fakeFetch: typeof fetch = async (input) => {
    const url = String(input);
    calls.push(url);
    if (url.includes("generativelanguage.googleapis.com")) {
      return new Response("rate limited", { status: 429 });
    }
    if (url.includes("api.groq.com")) {
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ hello: "from-groq" }) } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  const env = {
    GEMINI_API_KEY: "test-gemini",
    GROQ_API_KEY: "test-groq",
  } as unknown as NodeJS.ProcessEnv;

  const status = getAvailableProviders(env);
  assert.equal(status.defaultProvider, "gemini");
  assert.equal(status.whisperAvailable, true);

  const res = await generateStructuredJson(
    { tier: "turn", systemPrompt: "sys", userPrompt: "usr" },
    { env, fetchImpl: fakeFetch },
  );
  assert.equal(res.provider, "groq");
  assert.deepEqual(res.data, { hello: "from-groq" });
  assert.equal(calls.length, 2);
});

test("runPrep, runTurn, and runReport replay full context cleanly with mocked fetch", async () => {
  const env = { GEMINI_API_KEY: "test-gemini" } as unknown as NodeJS.ProcessEnv;
  const mockFetch =
    (payload: unknown): typeof fetch =>
    async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );

  const prep = await runPrep(
    {
      roleTitle: "SDE Intern",
      level: "Intern / New Grad",
      interviewType: "technical",
      targetMinutes: 15,
      persona: "Warm & Encouraging",
      preferredProvider: "auto",
      resumeText: "Reach me at me@test.com. Built a B-Tree cache.",
      jobDescription: "OS, DBMS, SQL indexing",
    },
    {
      env,
      useGrounding: false,
      fetchImpl: mockFetch({
        openingQuestion: "Welcome! Walk me through how a B+ tree helps range queries in SQL.",
        topicsPlanned: ["Indexing", "Transactions", "Virtual Memory"],
        initialTopic: "Indexing",
        initialDifficulty: "easy",
      }),
    },
  );
  assert.equal(prep.resumeSummary?.includes("me@test.com"), false);
  assert.equal(prep.ledger.questionsAsked, 1);

  const turn = await runTurn(
    {
      session: {
        roleTitle: "SDE Intern",
        level: "Intern / New Grad",
        interviewType: "technical",
        persona: "Warm & Encouraging",
        targetMinutes: 15,
        resumeSummary: prep.resumeSummary,
        jobDescription: prep.jobDescription,
      },
      ledger: prep.ledger,
      transcript: [
        { index: 0, speaker: "interviewer", text: prep.openingQuestion, topic: "Indexing" },
        { index: 1, speaker: "candidate", text: "Leaf nodes are linked sequentially for range scans.", durationSec: 5, wpm: 96 },
      ],
    },
    {
      env,
      fetchImpl: mockFetch({
        spokenPrompt: "Good point. How does that affect write amplification when inserting random keys?",
        decision: "probe_deeper",
        topic: "Indexing",
        difficultyShift: "harder",
        strongSpotNote: "Linked leaves explained clearly",
      }),
    },
  );
  assert.equal(turn.decision, "probe_deeper");
  assert.equal(turn.ledger.followUpDepth, 1);

  const report = await runReport(
    {
      session: {
        roleTitle: "SDE Intern",
        level: "Intern / New Grad",
        interviewType: "technical",
        persona: "Warm & Encouraging",
        targetMinutes: 15,
        resumeSummary: prep.resumeSummary,
        jobDescription: prep.jobDescription,
        turnModel: turn.model,
      },
      ledger: turn.ledger,
      transcript: [
        { index: 0, speaker: "interviewer", text: prep.openingQuestion, topic: "Indexing" },
        { index: 1, speaker: "candidate", text: "Leaf nodes are linked sequentially.", durationSec: 5, wpm: 60 },
      ],
    },
    {
      env,
      useGrounding: false,
      fetchImpl: mockFetch({
        hireReadiness: "Hire",
        executiveSummary: "Solid explanation of B+ tree leaf chaining with room to go deeper on writes.",
        topStrengths: ["Clear mental model of B+ trees"],
        priorityGrowthAreas: ["Discuss write amplification and page splits"],
        criteria: [
          { key: "technical_knowledge", score: 8, rationale: "Accurate.", evidenceQuotes: ["linked sequentially"] },
          { key: "communication_skills", score: 7, rationale: "Concise.", evidenceQuotes: [] },
          { key: "problem_solving", score: 7, rationale: "Good.", evidenceQuotes: [] },
          { key: "structure_clarity", score: 8, rationale: "Clear.", evidenceQuotes: [] },
          { key: "role_alignment", score: 8, rationale: "Fits.", evidenceQuotes: [] },
          { key: "listening_adaptability", score: 7, rationale: "Direct.", evidenceQuotes: [] },
        ],
        deliveryCoachingNote: "Good measured pace.",
        questionReviews: [],
        studyPlan: [{ topic: "Indexing", priority: "high", action: "Compare B+ tree splits vs LSM trees." }],
      }),
    },
  );

  assert.equal(report.report.overallScore, 7.5);
  assert.equal(report.report.hireReadiness, "Hire");
  assert.equal(report.report.criteria.length, 6);
});

test("DSA interviews use the DSA master prompt and 1-follow-up default directive", async () => {
  const env = { GEMINI_API_KEY: "test-gemini" } as unknown as NodeJS.ProcessEnv;
  const capturedBodies: { systemInstruction?: { parts?: { text?: string }[] }; contents?: { parts?: { text?: string }[] }[] }[] = [];

  const mockFetch =
    (payload: unknown): typeof fetch =>
    async (_input, init) => {
      capturedBodies.push(JSON.parse(String(init?.body ?? "{}")));
      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

  const prep = await runPrep(
    {
      roleTitle: "Software Engineer — DSA Round",
      level: "Intern / New Grad",
      interviewType: "dsa",
      targetMinutes: 20,
      persona: "Crisp & Analytical",
      preferredProvider: "auto",
      resumeText: "",
      jobDescription: "sliding window, monotonic stack, graphs, dynamic programming",
    },
    {
      env,
      useGrounding: false,
      fetchImpl: mockFetch({
        openingQuestion: "Let's start with a graph scenario. How would you detect a cycle in a directed dependency graph?",
        topicsPlanned: ["Graphs", "Monotonic Stack", "Dynamic Programming"],
        initialTopic: "Graphs",
        initialDifficulty: "medium",
      }),
    },
  );

  const prepSys = capturedBodies[0]?.systemInstruction?.parts?.[0]?.text ?? "";
  assert.ok(prepSys.includes("TOPIC SELECTION (DSA PLAYBOOK)"));
  assert.ok(prepSys.includes("do NOT automatically open with the first topic mentioned in the JD"));
  assert.ok(prepSys.includes("Mini-problem scenarios"));
  assert.ok(prepSys.includes("Pattern & trade-off questions"));

  await runTurn(
    {
      session: {
        roleTitle: "Software Engineer — DSA Round",
        level: "Intern / New Grad",
        interviewType: "dsa",
        persona: "Crisp & Analytical",
        targetMinutes: 20,
      },
      ledger: { ...prep.ledger, followUpDepth: 1 },
      transcript: [
        { index: 0, speaker: "interviewer", text: prep.openingQuestion, topic: "Graphs" },
        { index: 1, speaker: "candidate", text: "Use Kahn's topological sort in O(V+E) time and space.", durationSec: 8, wpm: 90 },
      ],
    },
    {
      env,
      fetchImpl: mockFetch({
        spokenPrompt: "Good. Let's pivot to monotonic stack.",
        decision: "pivot_topic",
        topic: "Monotonic Stack",
        difficultyShift: "steady",
      }),
    },
  );

  const turnSys = capturedBodies[1]?.systemInstruction?.parts?.[0]?.text ?? "";
  const turnUser = capturedBodies[1]?.contents?.[0]?.parts?.[0]?.text ?? "";
  assert.ok(turnSys.includes("ANTI-REDUNDANCY GATE"));
  assert.ok(turnSys.includes("Default cap: at most 1 follow-up per topic."));
  assert.ok(turnSys.includes("Persona overlay (Crisp & Analytical)"));
  assert.ok(turnUser.includes("already asked 1 follow-up on 'Graphs' (the default cap)"));

  // Non-DSA interviews should remain untouched
  await runPrep(
    {
      roleTitle: "Backend Engineer",
      level: "Mid-Level (2–5 yrs)",
      interviewType: "technical",
      targetMinutes: 20,
      persona: "Warm & Encouraging",
      preferredProvider: "auto",
      resumeText: "",
      jobDescription: "OS, DBMS",
    },
    {
      env,
      useGrounding: false,
      fetchImpl: mockFetch({
        openingQuestion: "Walk me through how virtual memory works.",
        topicsPlanned: ["Virtual Memory", "Transactions", "Indexing"],
        initialTopic: "Virtual Memory",
        initialDifficulty: "medium",
      }),
    },
  );
  const techPrepSys = capturedBodies[2]?.systemInstruction?.parts?.[0]?.text ?? "";
  assert.ok(!techPrepSys.includes("DSA PLAYBOOK"));
  assert.ok(techPrepSys.includes("TECHNICAL PLAYBOOK"));
});

test("technical, system_design, behavioral, and mixed use tailored playbooks and behavioral skips CS grounding", async () => {
  const env = { GEMINI_API_KEY: "test-gemini" } as unknown as NodeJS.ProcessEnv;
  const captured: {
    type: string;
    phase: "prep" | "turn";
    sys: string;
    user: string;
  }[] = [];

  const mockFetch =
    (type: string, phase: "prep" | "turn", payload: unknown): typeof fetch =>
    async (_input, init) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        systemInstruction?: { parts?: { text?: string }[] };
        contents?: { parts?: { text?: string }[] }[];
      };
      captured.push({
        type,
        phase,
        sys: body.systemInstruction?.parts?.[0]?.text ?? "",
        user: body.contents?.[0]?.parts?.[0]?.text ?? "",
      });
      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

  const cases = [
    {
      type: "system_design" as const,
      persona: "Crisp & Analytical",
      expectedPrep: "SYSTEM DESIGN PLAYBOOK",
      expectedTurn: "SYSTEM DESIGN COMPLETENESS CHECK",
      expectedDirective: "unexamined buzzword",
      topics: ["Requirements & Scale", "Schema & Write Path", "Failure Modes"],
    },
    {
      type: "behavioral" as const,
      persona: "Bar-Raiser",
      expectedPrep: "BEHAVIORAL PLAYBOOK",
      expectedTurn: "BEHAVIORAL COMPLETENESS CHECK (STAR + REFLECTION)",
      expectedDirective: "respectfully press for concrete ownership",
      topics: ["Ownership", "Conflict Resolution", "Debugging Under Pressure"],
    },
    {
      type: "mixed" as const,
      persona: "Warm & Encouraging",
      expectedPrep: "MIXED PLAYBOOK",
      expectedTurn: "MODE-AWARE COMPLETENESS CHECK",
      expectedDirective: "smooth transition if changing modes",
      topics: ["Project Story", "DBMS Indexing", "Graph Shortest Paths"],
    },
  ];

  for (const c of cases) {
    const prep = await runPrep(
      {
        roleTitle: "Software Engineer",
        level: "Mid-Level (2–5 yrs)",
        interviewType: c.type,
        targetMinutes: 30,
        persona: c.persona,
        preferredProvider: "auto",
        resumeText: "Used Postgres SQL indexing, Linux threads, and TCP sockets.",
        jobDescription: "Backend, DBMS, OS, collaboration",
      },
      {
        env,
        fetchImpl: mockFetch(c.type, "prep", {
          openingQuestion: "Welcome! Let's get started with our first topic.",
          topicsPlanned: c.topics,
          initialTopic: c.topics[0],
          initialDifficulty: "medium",
        }),
      },
    );

    if (c.type === "behavioral") {
      assert.equal(prep.matchedNotes.length, 0);
      const behavioralPrep = captured.find((x) => x.type === "behavioral" && x.phase === "prep")!;
      assert.ok(!behavioralPrep.user.includes("Relevant Quizzer CS Study Notes"));
      assert.ok(behavioralPrep.sys.includes("never adversarial"));
    }

    await runTurn(
      {
        session: {
          roleTitle: "Software Engineer",
          level: "Mid-Level (2–5 yrs)",
          interviewType: c.type,
          persona: c.persona,
          targetMinutes: 30,
        },
        ledger: { ...prep.ledger, followUpDepth: 1 },
        transcript: [
          { index: 0, speaker: "interviewer", text: prep.openingQuestion, topic: c.topics[0] },
          { index: 1, speaker: "candidate", text: "Here is my response.", durationSec: 8, wpm: 90 },
        ],
      },
      {
        env,
        fetchImpl: mockFetch(c.type, "turn", {
          spokenPrompt: "Thanks, let's keep going.",
          decision: "pivot_topic",
          topic: c.topics[1],
          difficultyShift: "steady",
        }),
      },
    );

    const prepCall = captured.find((x) => x.type === c.type && x.phase === "prep")!;
    const turnCall = captured.find((x) => x.type === c.type && x.phase === "turn")!;
    assert.ok(prepCall.sys.includes(c.expectedPrep));
    assert.ok(turnCall.sys.includes(c.expectedTurn));
    assert.ok(turnCall.user.includes(c.expectedDirective));
  }
});
