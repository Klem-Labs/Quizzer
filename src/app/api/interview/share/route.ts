import { revalidateTag } from "next/cache";
import { getVerifiedUser } from "@/lib/auth";
import { ShareCreateSchema } from "@/lib/interview/schemas";
import { createOrUpdateShare } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ShareCreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid share request." }, { status: 400 });
  }

  const share = await createOrUpdateShare(
    user.id,
    parsed.data.sessionId,
    parsed.data.includeBrief,
  );
  if (!share) {
    return Response.json(
      { error: "Completed interview report not found." },
      { status: 404 },
    );
  }

  revalidateTag(`interviews-${user.id}`, { expire: 0 });

  return Response.json({
    slug: share.slug,
    path: `/interview/share/${share.slug}`,
  });
}
