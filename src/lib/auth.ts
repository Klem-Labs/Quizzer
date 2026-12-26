import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";

const COOKIE_NAME = "quizzer_session";
const SESSION_DAYS = 60;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  leetcodeUsername: string | null;
  createdAt: Date;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  const { id, name, email, leetcodeUsername, createdAt } = session.user;
  return { id, name: name ?? email, email, leetcodeUsername, createdAt };
});

export async function requireUser(): Promise<SessionUser> {
  return (await getCurrentUser()) ?? redirect("/login");
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await prisma.$transaction([
    prisma.session.deleteMany({
      where: { userId, expiresAt: { lte: new Date() } },
    }),
    prisma.session.create({
      data: { tokenHash: hashToken(token), userId, expiresAt },
    }),
  ]);
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(COOKIE_NAME);
}
