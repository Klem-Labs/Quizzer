import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { syncCohortDsaFromLeetcode } from "@/lib/dsa-sync";

export const dynamic = "force-dynamic";

function isAuthorized(request: Request, secret: string): boolean {
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const actualBuf = Buffer.from(header);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Daily cron endpoint (scheduled at 23:55 UTC / 5:25 AM IST in vercel.json).
 * Verifies cohort members' recent accepted LeetCode submissions before day rollover.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 503 });
  }
  if (!isAuthorized(request, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await syncCohortDsaFromLeetcode();
  if (summary.verifiedCount > 0) {
    revalidateTag("progress", { expire: 0 });
    revalidateTag("cohort", { expire: 0 });
  }
  return NextResponse.json({ ok: true, ...summary });
}
