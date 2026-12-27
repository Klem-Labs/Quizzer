import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchRecentAcceptedSubmissions, matchSolvedSlugs } from "./leetcode";

function mockResponse(body: unknown, status = 200): typeof fetch {
  return async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });
}

test("fetchRecentAcceptedSubmissions maps titleSlug to latest UTC day", async () => {
  const fetchImpl = mockResponse({
    data: {
      matchedUser: { username: "alice" },
      recentAcSubmissionList: [
        { titleSlug: "contiguous-array", timestamp: String(Date.parse("2026-12-27T01:00:00Z") / 1000) },
        { titleSlug: "contiguous-array", timestamp: String(Date.parse("2026-12-26T22:00:00Z") / 1000) },
        { titleSlug: "boats-to-save-people", timestamp: String(Date.parse("2026-12-26T23:59:59Z") / 1000) },
      ],
    },
  });

  const result = await fetchRecentAcceptedSubmissions("alice", { fetchImpl });
  assert.equal(result.status, "ok");
  assert.equal(result.submissions.get("contiguous-array"), "2026-12-27");
  assert.equal(result.submissions.get("boats-to-save-people"), "2026-12-26");
});

test("fetchRecentAcceptedSubmissions reports missing or invalid usernames", async () => {
  const notFound = await fetchRecentAcceptedSubmissions("ghost_user", {
    fetchImpl: mockResponse({ data: { matchedUser: null, recentAcSubmissionList: [] } }),
  });
  assert.equal(notFound.status, "user_not_found");

  const invalid = await fetchRecentAcceptedSubmissions("bad username!", {
    fetchImpl: mockResponse({}),
  });
  assert.equal(invalid.status, "user_not_found");
});

test("fetchRecentAcceptedSubmissions handles rate limits cleanly", async () => {
  const limited = await fetchRecentAcceptedSubmissions("alice", {
    fetchImpl: mockResponse({}, 429),
  });
  assert.equal(limited.status, "error");
  assert.match(limited.message, /rate-limiting/i);
});

test("matchSolvedSlugs filters to candidates and clamps future days", () => {
  const submissions = new Map([
    ["contiguous-array", "2026-12-27"],
    ["boats-to-save-people", "2026-12-29"],
    ["unrelated-problem", "2026-12-27"],
  ]);
  const matched = matchSolvedSlugs(["contiguous-array", "boats-to-save-people", "missing"], submissions, "2026-12-27");
  assert.deepEqual(matched, [
    { slug: "contiguous-array", day: "2026-12-27" },
    { slug: "boats-to-save-people", day: "2026-12-27" },
  ]);
});
