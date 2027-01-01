import type { SubjectSlug } from "./types";

/** Display details for each subject that has notes, in navigation order. */
export const SUBJECT_META: Record<
  SubjectSlug,
  {
    name: string;
    short: string;
    color: string;
    badgeClass: string;
    hasQuizzes: boolean;
  }
> = {
  os: {
    name: "Operating Systems",
    short: "OS",
    color: "var(--accent)",
    badgeClass: "badge badge-blue",
    hasQuizzes: true,
  },
  dbms: {
    name: "Database Management Systems",
    short: "DBMS",
    color: "var(--success)",
    badgeClass: "badge badge-green",
    hasQuizzes: true,
  },
  cn: {
    name: "Computer Networks",
    short: "CN",
    color: "var(--teal-text)",
    badgeClass: "badge badge-teal",
    hasQuizzes: true,
  },
  "system-design": {
    name: "System Design",
    short: "SD",
    color: "var(--purple-text)",
    badgeClass: "badge badge-purple",
    hasQuizzes: false,
  },
};

export const SUBJECT_SLUGS = Object.keys(SUBJECT_META) as SubjectSlug[];

/** Subjects that have question banks and appear in quiz/leaderboard breakdowns. */
export const QUIZ_SUBJECT_SLUGS = SUBJECT_SLUGS.filter(
  (slug) => SUBJECT_META[slug].hasQuizzes,
);

export function isSubjectSlug(value: unknown): value is SubjectSlug {
  return typeof value === "string" && Object.hasOwn(SUBJECT_META, value);
}
