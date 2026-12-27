import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getRevisionCards } from "@/lib/content";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { cards: getRevisionCards() },
    {
      headers: {
        "Cache-Control": "private, max-age=3600, stale-while-revalidate=86400",
      },
    },
  );
}
