import React from "react";
import type { Metadata } from "next";
import { InterviewHistory } from "@/components/InterviewHistory";
import { InterviewSetup } from "@/components/InterviewSetup";
import { requireUser } from "@/lib/auth";
import { listUserInterviews } from "@/lib/interview/store";

export const metadata: Metadata = {
  title: "Interview",
};

export const dynamic = "force-dynamic";

export default async function InterviewPage() {
  const user = await requireUser();
  const sessions = await listUserInterviews(user.id);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mock Interview</h1>
          <p className="page-subtitle">
            Audio-only mock interviews tailored to your role, resume, and target CS concepts, with
            transcript-backed rubric reports.
          </p>
        </div>
      </div>

      <InterviewSetup />

      <section className="dashboard-section" aria-labelledby="past-interviews-heading">
        <div className="section-header">
          <h2 id="past-interviews-heading" className="section-title">
            Past interviews
          </h2>
          <span className="section-meta tabular">
            {sessions.length} saved
          </span>
        </div>
        <InterviewHistory initialSessions={sessions} />
      </section>
    </div>
  );
}
