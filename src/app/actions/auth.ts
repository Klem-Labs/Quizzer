"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export interface FormState {
  error?: string;
  success?: string;
  /** Submitted values, so a failed form keeps what the member typed. */
  values?: Record<string, string>;
}

const MIN_PASSWORD_LENGTH = 8;
const MAX_FAILURES = 8;
const FAILURE_WINDOW_MS = 15 * 60_000;

// Per server instance. Enough to slow down guessing against a small private app.
const failures = new Map<string, { count: number; resetAt: number }>();

function isLockedOut(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(key: string): void {
  if (failures.size > 5000) failures.clear();
  const entry = failures.get(key);
  if (entry && entry.resetAt > Date.now()) entry.count++;
  else failures.set(key, { count: 1, resetAt: Date.now() + FAILURE_WINDOW_MS });
}

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function rawField(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

/** Accepts a username or a profile URL. Returns null if it is not valid. */
function parseLeetcodeUsername(input: string): string | null {
  const name = input
    .replace(/^(https?:\/\/)?(www\.)?leetcode\.com\/(u\/)?/i, "")
    .replace(/^@|\/.*$/g, "");
  return /^[A-Za-z0-9_-]{1,40}$/.test(name) ? name : null;
}

function matchesInviteCode(input: string): boolean {
  const expected = process.env.INVITE_CODE;
  if (!expected) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(input), digest(expected));
}

function checkPassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.`;
  }
  return password.length > 200 ? "Use a password under 200 characters." : null;
}

export async function join(_: FormState, form: FormData): Promise<FormState> {
  const name = field(form, "name");
  const email = field(form, "email").toLowerCase();
  const leetcode = field(form, "leetcode");
  const password = rawField(form, "password");
  const values = { name, email, leetcode };
  const fail = (error: string): FormState => ({ error, values });

  if (!process.env.INVITE_CODE) {
    return fail("Sign-ups are closed. Ask your cohort admin to set an invite code.");
  }
  if (isLockedOut("join")) return fail("Too many attempts. Try again in 15 minutes.");
  if (!matchesInviteCode(field(form, "invite"))) {
    recordFailure("join");
    return fail("That invite code is not right. Check it with whoever invited you.");
  }
  if (!name || name.length > 60) return fail("Enter your name, up to 60 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return fail("Enter a valid email address.");
  }
  const leetcodeUsername = parseLeetcodeUsername(leetcode);
  if (!leetcodeUsername) {
    return fail("Enter your LeetCode username, as shown in your profile link.");
  }
  const passwordError = checkPassword(password);
  if (passwordError) return fail(passwordError);

  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return fail("An account with this email already exists. Sign in instead.");
  }
  const user = await prisma.user.create({
    data: { name, email, leetcodeUsername, passwordHash: await hashPassword(password) },
  });
  await createSession(user.id);
  redirect("/");
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  const values = { email };
  if (isLockedOut(email)) {
    return { error: "Too many attempts. Try again in 15 minutes.", values };
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!(await verifyPassword(rawField(form, "password"), user?.passwordHash)) || !user) {
    recordFailure(email);
    return { error: "The email or password is not right.", values };
  }
  failures.delete(email);
  await createSession(user.id);
  redirect("/");
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/login");
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = field(form, "name");
  const leetcode = field(form, "leetcode");
  const values = { name, leetcode };
  if (!name || name.length > 60) {
    return { error: "Enter your name, up to 60 characters.", values };
  }
  const leetcodeUsername = parseLeetcodeUsername(leetcode);
  if (!leetcodeUsername) {
    return { error: "Enter your LeetCode username, as shown in your profile link.", values };
  }
  await prisma.user.update({ where: { id: user.id }, data: { name, leetcodeUsername } });
  revalidatePath("/", "layout");
  return { success: "Profile saved.", values: { name, leetcode: leetcodeUsername } };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const key = `password:${user.id}`;
  if (isLockedOut(key)) return { error: "Too many attempts. Try again in 15 minutes." };
  const record = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!(await verifyPassword(rawField(form, "current"), record.passwordHash))) {
    recordFailure(key);
    return { error: "The current password is not right." };
  }
  const next = rawField(form, "next");
  const passwordError = checkPassword(next);
  if (passwordError) return { error: passwordError };

  // Signs out every other device, then keeps this one signed in.
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(next) },
    }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await createSession(user.id);
  return { success: "Password changed. Other devices have been signed out." };
}
