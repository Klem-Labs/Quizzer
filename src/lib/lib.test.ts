import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, startOfWeek, utcDay } from "./day";
import { isAnswerCorrect } from "./grading";
import { hashPassword, verifyPassword } from "./password";
import {
  POINTS_PER_CORRECT,
  POINTS_PER_INTERVIEW_MAX,
  activityLevel,
  computeStreaks,
  dailyQuizDay,
  interviewPoints,
  isCompensatedDailyAttempt,
  isLateDailyAttempt,
  quizAttemptPoints,
} from "./scoring";

test("days roll over at 5:30 AM IST", () => {
  assert.equal(utcDay(new Date("2026-12-26T05:29:59+05:30")), "2026-12-25");
  assert.equal(utcDay(new Date("2026-12-26T05:30:00+05:30")), "2026-12-26");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(startOfWeek("2026-12-27"), "2026-12-21");
  assert.equal(startOfWeek("2026-12-28"), "2026-12-28");
});

test("multi-select needs exactly the correct set", () => {
  const q = { type: "MSQ_MULTI" as const, correctKeys: ["A", "C"] };
  assert.equal(isAnswerCorrect(q, { keys: ["C", "A"] }), true);
  assert.equal(isAnswerCorrect(q, { keys: ["A"] }), false);
  assert.equal(isAnswerCorrect(q, { keys: ["A", "A"] }), false);
  assert.equal(isAnswerCorrect(q, { keys: ["A", "B", "C"] }), false);
  assert.equal(isAnswerCorrect(q, undefined), false);
});

test("numerical answers use the tolerance and reject blanks", () => {
  const q = { type: "NUMERICAL" as const, numericAnswer: 0.3, numericTolerance: 0 };
  assert.equal(isAnswerCorrect(q, { value: " 0.3 " }), true);
  assert.equal(isAnswerCorrect(q, { value: "0.31" }), false);
  assert.equal(isAnswerCorrect({ ...q, numericTolerance: 0.01 }, { value: "0.31" }), true);
  assert.equal(isAnswerCorrect({ ...q, numericAnswer: 0 }, { value: "" }), false);
  assert.equal(isAnswerCorrect(q, { value: "abc" }), false);
});

test("a streak survives until the end of the current day", () => {
  const days = ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-24", "2026-12-25"];
  assert.deepEqual(computeStreaks(days, "2026-12-26"), { current: 2, longest: 3 });
  assert.deepEqual(computeStreaks([...days, "2026-12-26"], "2026-12-26"), { current: 3, longest: 3 });
  assert.deepEqual(computeStreaks(days, "2026-12-27"), { current: 0, longest: 3 });
  assert.deepEqual(computeStreaks([], "2026-12-26"), { current: 0, longest: 0 });
});

test("passwords verify only against their own hash", async () => {
  const stored = await hashPassword("correct horse");
  assert.equal(await verifyPassword("correct horse", stored), true);
  assert.equal(await verifyPassword("wrong horse", stored), false);
  assert.equal(await verifyPassword("anything", null), false);
});

test("expired daily quizzes award 50% marks at most based on start day", () => {
  const quizId = "daily-2026-12-26-os";
  assert.equal(dailyQuizDay(quizId), "2026-12-26");
  assert.equal(dailyQuizDay("os-threads"), null);

  // Started before the day rolled over (05:25 AM IST on Dec 27 = 23:55 UTC on Dec 26)
  const onTimeStart = new Date("2026-12-26T23:55:00Z");
  assert.equal(isLateDailyAttempt(quizId, onTimeStart), false);
  assert.equal(quizAttemptPoints({ quizId, score: 10, total: 10, startedAt: onTimeStart }), 50);

  // Started after expiry (05:30 AM IST on Dec 27 = 00:00 UTC on Dec 27)
  const lateStart = new Date("2026-12-27T00:00:00Z");
  assert.equal(isLateDailyAttempt(quizId, lateStart), true);
  assert.equal(quizAttemptPoints({ quizId, score: 10, total: 10, startedAt: lateStart }), 25);
  assert.equal(quizAttemptPoints({ quizId, score: 8, total: 10, startedAt: lateStart }), 20);
  // 15/15 full marks = 75; floor(75 * 0.5) = 37 (strictly <= 50%)
  assert.equal(quizAttemptPoints({ quizId, score: 15, total: 15, startedAt: lateStart }), 37);
  // Topic quizzes are never penalized
  assert.equal(quizAttemptPoints({ quizId: "os-threads", score: 10, total: 10, startedAt: lateStart }), 50);

  // Replaced/compensated daily attempts retain exactly 50% credit even on the same day
  const compId = "daily-2026-12-31-dbms-compensated";
  assert.equal(isCompensatedDailyAttempt(compId), true);
  assert.equal(isCompensatedDailyAttempt("daily-2026-12-31-dbms"), false);
  assert.equal(
    quizAttemptPoints({
      quizId: compId,
      score: 8,
      total: 15,
      startedAt: new Date("2026-12-31T08:59:46Z"),
    }),
    20,
  );
});

test("completed interviews scale to a max score of two 15-question quizzes", () => {
  assert.equal(POINTS_PER_INTERVIEW_MAX, 2 * 15 * POINTS_PER_CORRECT);
  assert.equal(POINTS_PER_INTERVIEW_MAX, 150);
  assert.equal(interviewPoints(10), 150);
  assert.equal(interviewPoints(8), 120);
  assert.equal(interviewPoints(7.5), 113);
  assert.equal(interviewPoints(5), 75);
  assert.equal(interviewPoints(0), 0);
  assert.equal(interviewPoints(12), 150);
  assert.equal(interviewPoints(-2), 0);
  assert.equal(interviewPoints(null), 0);
  assert.equal(interviewPoints(undefined), 0);
  assert.ok(activityLevel({ quizzes: 0, dsa: 0, interviews: 1, cards: 0, notes: 0 }) > 0);
});
