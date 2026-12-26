"use client";

import React, { useActionState } from "react";
import { changePassword, updateProfile } from "@/app/actions/auth";
import { FormField, FormMessage } from "./FormParts";

export function ProfileForm({ name, leetcode }: { name: string; leetcode: string }) {
  const [state, action, pending] = useActionState(updateProfile, { values: { name, leetcode } });
  return (
    <form action={action} className="card card-pad form-stack">
      <h2 className="section-title">Details</h2>
      <FormField
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={60}
        required
        defaultValue={state.values?.name}
      />
      <FormField
        name="leetcode"
        label="LeetCode username"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        required
        hint="Your cohort can open this profile from the leaderboard."
        defaultValue={state.values?.leetcode}
      />
      <FormMessage state={state} />
      <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }} disabled={pending}>
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="card card-pad form-stack">
      <h2 className="section-title">Password</h2>
      <FormField
        name="current"
        label="Current password"
        type="password"
        autoComplete="current-password"
        required
      />
      <FormField
        name="next"
        label="New password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        hint="At least 8 characters. Signs out your other devices."
      />
      <FormMessage state={state} />
      <button type="submit" className="btn btn-secondary" style={{ alignSelf: "flex-start" }} disabled={pending}>
        {pending ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}
