import { utcDay } from "./day";

export const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";
export const LEETCODE_USERNAME_RE = /^[A-Za-z0-9_-]{1,40}$/;
export const LEETCODE_RECENT_LIMIT = 20;

const RECENT_AC_QUERY = `
  query recentAcSubmissions($username: String!, $limit: Int!) {
    matchedUser(username: $username) { username }
    recentAcSubmissionList(username: $username, limit: $limit) {
      titleSlug
      timestamp
    }
  }
`;

export type LeetcodeLookupResult =
  | { status: "ok"; submissions: Map<string, string> }
  | { status: "user_not_found" }
  | { status: "error"; message: string };

interface RecentAcResponse {
  data?: {
    matchedUser: { username: string } | null;
    recentAcSubmissionList: Array<{ titleSlug?: unknown; timestamp?: unknown }> | null;
  } | null;
}

/**
 * Fetches a member's most recent accepted submissions from LeetCode's public GraphQL endpoint.
 * Returns a map of titleSlug -> UTC day ("YYYY-MM-DD") of the most recent accepted submission.
 */
export async function fetchRecentAcceptedSubmissions(
  username: string,
  options: { limit?: number; fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<LeetcodeLookupResult> {
  const trimmed = username.trim();
  if (!LEETCODE_USERNAME_RE.test(trimmed)) {
    return { status: "user_not_found" };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const limit = Math.min(Math.max(options.limit ?? LEETCODE_RECENT_LIMIT, 1), LEETCODE_RECENT_LIMIT);
  const timeoutMs = options.timeoutMs ?? 10_000;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetchImpl(LEETCODE_GRAPHQL_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          referer: "https://leetcode.com",
        },
        body: JSON.stringify({
          query: RECENT_AC_QUERY,
          variables: { username: trimmed, limit },
        }),
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });

      if (response.status >= 500 && attempt === 1) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      if (!response.ok) {
        return {
          status: "error",
          message:
            response.status === 429
              ? "LeetCode is rate-limiting requests right now. Wait a minute and try again."
              : `LeetCode returned HTTP ${response.status}. Try again shortly.`,
        };
      }

      const body = (await response.json()) as RecentAcResponse;
      if (!body.data) {
        return { status: "error", message: "Unexpected response from LeetCode." };
      }
      if (!body.data.matchedUser) {
        return { status: "user_not_found" };
      }

      const submissions = new Map<string, string>();
      for (const item of body.data.recentAcSubmissionList ?? []) {
        if (typeof item.titleSlug !== "string" || item.titleSlug.length === 0) continue;
        const sec = Number(item.timestamp);
        if (!Number.isFinite(sec) || sec <= 0) continue;
        const day = utcDay(new Date(sec * 1000));
        const prev = submissions.get(item.titleSlug);
        if (!prev || day > prev) {
          submissions.set(item.titleSlug, day);
        }
      }
      return { status: "ok", submissions };
    } catch (error) {
      if (attempt === 2) {
        const message =
          error instanceof Error && error.name === "TimeoutError"
            ? "LeetCode took too long to respond. Try again shortly."
            : "Could not reach LeetCode right now. Try again shortly.";
        return { status: "error", message };
      }
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  return { status: "error", message: "Could not reach LeetCode right now." };
}

/**
 * Matches candidate open slugs against verified accepted submissions.
 * Clamps recorded day to maxDay so clock skew cannot create future activity rows.
 */
export function matchSolvedSlugs(
  candidateSlugs: Iterable<string>,
  submissions: Map<string, string>,
  maxDay: string,
): Array<{ slug: string; day: string }> {
  const matched: Array<{ slug: string; day: string }> = [];
  for (const slug of candidateSlugs) {
    const solvedDay = submissions.get(slug);
    if (!solvedDay) continue;
    matched.push({ slug, day: solvedDay > maxDay ? maxDay : solvedDay });
  }
  return matched;
}
