import { getVerifiedUser } from "@/lib/auth";
import { listUserInterviews } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const type = (searchParams.get("type") ?? "").trim();

  let sessions = await listUserInterviews(user.id);
  if (type && type !== "all") {
    sessions = sessions.filter((s) => s.interviewType === type);
  }
  if (q) {
    sessions = sessions.filter(
      (s) =>
        s.roleTitle.toLowerCase().includes(q) ||
        s.level.toLowerCase().includes(q) ||
        s.persona.toLowerCase().includes(q),
    );
  }

  return Response.json({ sessions });
}
