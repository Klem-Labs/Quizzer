import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, startOfWeek, utcDay } from "./day";
import { isAnswerCorrect } from "./grading";
import { hashPassword, verifyPassword } from "./password";
import { computeStreaks } from "./scoring";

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
