import type { SubjectSlug } from "./types";

/** Display details for each subject that has notes, in navigation order. */
export const SUBJECT_META: Record<
  SubjectSlug,
  { name: string; short: string; color: string; badgeClass: string }
> = {
  os: {
    name: "Operating Systems",
    short: "OS",
    color: "var(--accent)",
    badgeClass: "badge badge-blue",
  },
  dbms: {
    name: "Database Management Systems",
    short: "DBMS",
    color: "var(--success)",
    badgeClass: "badge badge-green",
  },
  cn: {
    name: "Computer Networks",
    short: "CN",
    color: "var(--teal-text)",
    badgeClass: "badge badge-teal",
  },
};

export const SUBJECT_SLUGS = Object.keys(SUBJECT_META) as SubjectSlug[];

export function isSubjectSlug(value: unknown): value is SubjectSlug {
  return typeof value === "string" && Object.hasOwn(SUBJECT_META, value);
}
