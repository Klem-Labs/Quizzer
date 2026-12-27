"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { join, signIn } from "@/app/actions/auth";
import { FormField, FormMessage } from "./FormParts";
import { ThemeToggle } from "./ThemeProvider";

function AuthCard({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="auth-page">
      <ThemeToggle className="auth-theme-toggle" showLabel />
      <div className="auth-card">
        <div className="sidebar-brand" style={{ padding: "0 0 18px" }}>
          <span className="brand-mark" aria-hidden="true">
            Q
          </span>
          <span>Quizzer</span>
        </div>
        <div className="card" style={{ padding: 24 }}>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle" style={{ marginBottom: 20 }}>
            {intro}
          </p>
          {children}
        </div>
      </div>
    </main>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <AuthCard title="Sign in" intro="Pick up today's quizzes and problems.">
      <form action={action} className="form-stack">
        <FormField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email}
        />
        <FormField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
        />
        <FormMessage state={state} />
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p className="form-hint" style={{ margin: 0 }}>
          New here?{" "}
          <Link href="/join" className="text-link">
            Create an account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

export function JoinForm() {
  const [state, action, pending] = useActionState(join, {});
  return (
    <AuthCard title="Join your cohort" intro="Create your account to start today's quizzes and problems.">
      <form action={action} className="form-stack">
        <FormField
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={60}
          required
          hint="Shown on the leaderboard."
          defaultValue={state.values?.name}
        />
        <FormField
          name="leetcode"
          label="LeetCode username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          hint="Links your name on the leaderboard to your LeetCode profile."
          defaultValue={state.values?.leetcode}
        />
        <FormField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          hint="Only used to sign in."
          defaultValue={state.values?.email}
        />
        <FormField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          hint="At least 8 characters."
        />
        <FormMessage state={state} />
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </button>
        <p className="form-hint" style={{ margin: 0 }}>
          Already a member?{" "}
          <Link href="/login" className="text-link">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
