import React from "react";
import Link from "next/link";
import { InterviewSetup } from "@/components/InterviewSetup";
import { requireUser } from "@/lib/auth";

export default async function InterviewPage() {
  await requireUser();
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mock Interview</h1>
          <p className="page-subtitle">
            Spoken interviews based on your resume or a role. Audio interviews are not available
            yet, so this is a preview of the setup.
          </p>
        </div>
      </div>
      <InterviewSetup />
      <section className="dashboard-section">
        <h2 className="section-title">Past interviews</h2>
        <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--text-muted)" }}>
          None yet. To practise speaking your answers now, use the{" "}
          <Link href="/revision" className="text-link">
            interview oral cards
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
