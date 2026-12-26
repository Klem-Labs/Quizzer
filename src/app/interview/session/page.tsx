import React from "react";
import Link from "next/link";
import { ArrowLeft, MicOff } from "lucide-react";
import { requireUser } from "@/lib/auth";

/** Placeholder room. It never asks for the microphone, because nothing would use it. */
export default async function InterviewSessionPage() {
  await requireUser();
  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      <Link href="/interview" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={14} /> Interview setup
      </Link>
      <div
        className="card"
        style={{
          padding: "48px 28px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          textAlign: "center",
        }}
      >
        <MicOff size={32} color="#64748B" aria-hidden="true" />
        <h1 className="page-title">Audio interviews are not available yet</h1>
        <p style={{ margin: 0, maxWidth: "52ch", fontSize: 14.5, color: "var(--text-secondary)" }}>
          This room will ask questions aloud, listen to your answers and follow up on them. Your
          microphone is off and nothing is being recorded.
        </p>
        <Link href="/revision" className="btn btn-secondary">
          Practise with oral cards
        </Link>
      </div>
    </div>
  );
}
