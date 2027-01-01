import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getPrismaTx, prisma } from "./db";

const COOKIE_NAME = "quizzer_session";
const USER_COOKIE_NAME = "quizzer_user";
const SESSION_DAYS = 60;
const USER_COOKIE_TTL_MS = 24 * 60 * 60_000;
const SESSION_CACHE_TTL_MS = 15 * 60_000;
const MAX_SESSION_CACHE = 500;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  leetcodeUsername: string | null;
  createdAt: Date;
}

interface SignedUserPayload {
  id: string;
  name: string;
  email: string;
  leetcodeUsername: string | null;
  createdAt: string;
  sid: string;
  exp: number;
}

// Per-instance fallback cache for existing sessions created before the companion
// signed cookie was issued, or after the short signed cookie expires.
const sessionCache = new Map<string, { user: SessionUser; expiresAt: number }>();

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function getSigningKey(): Buffer {
  const base = process.env.SESSION_SECRET ?? process.env.DATABASE_URL ?? "";
  if (!base) {
    throw new Error("SESSION_SECRET or DATABASE_URL must be set to sign session cookies.");
  }
  return createHash("sha256").update(`quizzer-user-cookie-v1:${base}`).digest();
}

function signPayload(payloadB64: string): Buffer {
  return createHmac("sha256", getSigningKey()).update(payloadB64).digest();
}

function encodeUserCookie(user: SessionUser, tokenHash: string): string {
  const payload: SignedUserPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    leetcodeUsername: user.leetcodeUsername,
    createdAt: user.createdAt.toISOString(),
    sid: tokenHash.slice(0, 16),
    exp: Date.now() + USER_COOKIE_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigB64 = signPayload(payloadB64).toString("base64url");
  return `${payloadB64}.${sigB64}`;
}

function verifyUserCookie(raw: string | undefined, tokenHash: string): SessionUser | null {
  if (!raw) return null;
  const dot = raw.indexOf(".");
  if (dot <= 0) return null;
  const payloadB64 = raw.slice(0, dot);
  const sigB64 = raw.slice(dot + 1);
  if (!sigB64) return null;

  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, "base64url");
  } catch {
    return null;
  }
  const expectedSig = signPayload(payloadB64);
  if (actualSig.length !== expectedSig.length || !timingSafeEqual(actualSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as SignedUserPayload;
    if (
      typeof parsed.id !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.createdAt !== "string" ||
      parsed.sid !== tokenHash.slice(0, 16) ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    const createdAt = new Date(parsed.createdAt);
    if (Number.isNaN(createdAt.getTime())) return null;
    return {
      id: parsed.id,
      name: parsed.name,
      email: parsed.email,
      leetcodeUsername: parsed.leetcodeUsername ?? null,
      createdAt,
    };
  } catch {
    return null;
  }
}

function cacheSessionUser(tokenHash: string, user: SessionUser, sessionExpiresAt: Date) {
  if (sessionCache.size >= MAX_SESSION_CACHE) {
    const oldest = sessionCache.keys().next().value;
    if (oldest) sessionCache.delete(oldest);
  }
  const expiresAt = Math.min(Date.now() + SESSION_CACHE_TTL_MS, sessionExpiresAt.getTime());
  sessionCache.set(tokenHash, { user, expiresAt });
}

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

/** Always verifies the session row against PostgreSQL. Use for mutations and privileged APIs. */
export const getVerifiedUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  const tokenHash = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });
  if (!session || session.expiresAt <= new Date()) {
    sessionCache.delete(tokenHash);
    return null;
  }
  const { id, name, email, leetcodeUsername, createdAt } = session.user;
  const user: SessionUser = { id, name: name ?? email, email, leetcodeUsername, createdAt };
  cacheSessionUser(tokenHash, user, session.expiresAt);
  return user;
});

/** Fast-path user lookup for read-only page renders. Checks the short-lived HMAC-signed
 * companion cookie and a bounded in-process cache before querying PostgreSQL. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const tokenHash = hashToken(token);

  const fromCookie = verifyUserCookie(store.get(USER_COOKIE_NAME)?.value, tokenHash);
  if (fromCookie) return fromCookie;

  const cached = sessionCache.get(tokenHash);
  if (cached && cached.expiresAt > Date.now()) return cached.user;
  if (cached) sessionCache.delete(tokenHash);

  return getVerifiedUser();
});

export async function requireUser(): Promise<SessionUser> {
  return (await getCurrentUser()) ?? redirect("/login");
}

export async function requireVerifiedUser(): Promise<SessionUser> {
  return (await getVerifiedUser()) ?? redirect("/login");
}

export async function refreshUserCookie(user: SessionUser): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return;
  const tokenHash = hashToken(token);
  cacheSessionUser(tokenHash, user, new Date(Date.now() + SESSION_DAYS * 86_400_000));
  store.set(
    USER_COOKIE_NAME,
    encodeUserCookie(user, tokenHash),
    cookieOptions(new Date(Date.now() + USER_COOKIE_TTL_MS)),
  );
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const txClient = getPrismaTx();
  const [, created] = await txClient.$transaction([
    txClient.session.deleteMany({
      where: { userId, expiresAt: { lte: new Date() } },
    }),
    txClient.session.create({
      data: { tokenHash, userId, expiresAt },
      include: { user: true },
    }),
  ]);
  const { id, name, email, leetcodeUsername, createdAt } = created.user;
  const user: SessionUser = { id, name: name ?? email, email, leetcodeUsername, createdAt };
  cacheSessionUser(tokenHash, user, expiresAt);

  const store = await cookies();
  store.set(COOKIE_NAME, token, cookieOptions(expiresAt));
  store.set(
    USER_COOKIE_NAME,
    encodeUserCookie(user, tokenHash),
    cookieOptions(new Date(Date.now() + USER_COOKIE_TTL_MS)),
  );
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    sessionCache.delete(tokenHash);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }
  store.delete(COOKIE_NAME);
  store.delete(USER_COOKIE_NAME);
}
