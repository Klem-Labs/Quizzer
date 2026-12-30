import React from "react";
import type { Metadata } from "next";
import { signOut } from "@/app/actions/auth";
import { PasswordForm, ProfileForm } from "@/components/ProfileForms";
import { ThemeSegmentedControl } from "@/components/ThemeProvider";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="page-container" style={{ maxWidth: 940 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{user.name}</h1>
          <p className="page-subtitle">Signed in as {user.email}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {user.leetcodeUsername ? (
            <a
              href={`https://leetcode.com/u/${user.leetcodeUsername}/`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              LeetCode profile
            </a>
          ) : null}
          <form action={signOut}>
            <button type="submit" className="btn btn-secondary btn-sm">
              Sign out
            </button>
          </form>
        </div>
      </div>
      <div className="daily-grid" style={{ alignItems: "start" }}>
        <ProfileForm name={user.name} leetcode={user.leetcodeUsername ?? ""} />
        <PasswordForm />
      </div>

      <section className="dashboard-section">
        <div className="card card-pad form-stack">
          <div>
            <h2 className="section-title">Appearance</h2>
            <p className="form-hint" style={{ margin: "4px 0 0" }}>
              Choose how Quizzer looks on this device. Study diagrams stay on a crisp light plate
              in dark mode for readability.
            </p>
          </div>
          <div style={{ maxWidth: 360 }}>
            <ThemeSegmentedControl />
          </div>
        </div>
      </section>
    </div>
  );
}
