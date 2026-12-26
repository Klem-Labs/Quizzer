import { getCurrentUser } from "@/lib/auth";
import { getAvailableProviders } from "@/lib/interview/providers";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }
  return Response.json(getAvailableProviders());
}
