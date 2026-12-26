import fs from "node:fs";
import path from "node:path";
import type { SubjectSlug } from "./types";

/** One UTC day in content/schedule/daily.json. */
export interface ScheduleDay {
  date: string;
  quizzes: { subject: SubjectSlug; topics: string[]; questionIds: string[] }[];
  /** LeetCode slugs from content/dsa/problems.json. */
  dsa: string[];
}

const SCHEDULE_PATH = path.join(process.cwd(), "content", "schedule", "daily.json");

let _cached: Map<string, ScheduleDay> | null = null;

function getSchedule(): Map<string, ScheduleDay> {
  if (_cached) return _cached;
  const days = fs.existsSync(SCHEDULE_PATH)
    ? (JSON.parse(fs.readFileSync(SCHEDULE_PATH, "utf8")) as { days: ScheduleDay[] }).days
    : [];
  _cached = new Map(days.map((d) => [d.date, d]));
  return _cached;
}

export function getScheduleDay(day: string): ScheduleDay | null {
  return getSchedule().get(day) ?? null;
}

export function getScheduleDays(): ScheduleDay[] {
  return [...getSchedule().values()];
}
