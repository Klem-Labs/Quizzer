import { revalidatePath, revalidateTag } from "next/cache";
import { getVerifiedUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getUserInterview } from "@/lib/interview/store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }
  const { id } = await context.params;
  const session = await getUserInterview(user.id, id);
  if (!session) {
    return Response.json({ error: "Interview session not found." }, { status: 404 });
  }
  return Response.json({ session });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "Invalid session ID." }, { status: 400 });
  }

  let body: { status?: string };
  try {
    body = (await request.json()) as { status?: string };
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (body.status !== "ABANDONED") {
    return Response.json({ error: "Unsupported status transition." }, { status: 400 });
  }

  const updated = await prisma.interviewSession.updateMany({
    where: { id, userId: user.id, status: "ACTIVE" },
    data: { status: "ABANDONED" },
  });
  if (updated.count === 0) {
    return Response.json({ error: "Active session not found." }, { status: 404 });
  }
  revalidateTag(`interviews-${user.id}`, { expire: 0 });
  revalidateTag(`progress-${user.id}`, { expire: 0 });
  revalidateTag("cohort", { expire: 0 });
  revalidatePath("/interview");
  return Response.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getVerifiedUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "Invalid session ID." }, { status: 400 });
  }

  const deleted = await prisma.interviewSession.deleteMany({
    where: { id, userId: user.id },
  });
  if (deleted.count === 0) {
    return Response.json({ error: "Interview session not found." }, { status: 404 });
  }
  revalidateTag(`interviews-${user.id}`, { expire: 0 });
  revalidateTag(`progress-${user.id}`, { expire: 0 });
  revalidateTag("cohort", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
