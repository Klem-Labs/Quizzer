import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSearchIndex } from "@/lib/content";
import { utcDay } from "@/lib/day";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { day: utcDay(), items: getSearchIndex() },
    {
      headers: {
        "Cache-Control": "private, max-age=3600, stale-while-revalidate=86400",
      },
    },
  );
}
