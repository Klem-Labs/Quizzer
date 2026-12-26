/**
 * Quizzer days are UTC days: they roll over at 00:00 GMT, which is 5:30 AM IST.
 * Days are passed around as "YYYY-MM-DD" strings.
 */
const DAY_MS = 86_400_000;

export function utcDay(at: Date = new Date()): string {
  return at.toISOString().slice(0, 10);
}

/** The value Prisma expects for a DATE column. */
export function dayToDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}

export function addDays(day: string, count: number): string {
  return utcDay(new Date(dayToDate(day).getTime() + count * DAY_MS));
}

export function formatDay(day: string, withWeekday = false): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    ...(withWeekday ? { weekday: "long" as const } : {}),
  }).format(dayToDate(day));
}

/** Monday of the week that contains the day. */
export function startOfWeek(day: string): string {
  const weekday = dayToDate(day).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

export function startOfMonth(day: string): string {
  return `${day.slice(0, 7)}-01`;
}
