"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, X } from "lucide-react";

/**
 * Interview setup form. The audio and AI backend is not implemented yet, so
 * nothing entered here leaves the browser.
 */
export function InterviewSetup() {
  const [resumeFile, setResumeFile] = useState<string | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [target, setTarget] = useState("");
  const isReady = Boolean(resumeFile || resumeText.trim() || target.trim());

  return (
    <form className="form-stack" onSubmit={(e) => e.preventDefault()}>
      <div className="daily-grid" style={{ alignItems: "start" }}>
        <div className="card card-pad form-stack">
          <h2 className="section-title">Resume</h2>
          <div className="form-field">
            <label htmlFor="resume-file">Choose a file</label>
            {resumeFile ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                <FileText size={16} />
                <span style={{ overflowWrap: "anywhere" }}>{resumeFile}</span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove resume file"
                  onClick={() => setResumeFile(null)}
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <input
                id="resume-file"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="form-input"
                onChange={(e) => setResumeFile(e.target.files?.[0]?.name ?? null)}
              />
            )}
            <span className="form-hint">PDF, Word or plain text.</span>
          </div>
          <div className="form-field">
            <label htmlFor="resume-text">Or paste it</label>
            <textarea
              id="resume-text"
              className="form-input"
              rows={7}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </div>
        </div>

        <div className="card card-pad form-stack">
          <h2 className="section-title">Role</h2>
          <div className="form-field">
            <label htmlFor="target">Job description or skills</label>
            <textarea
              id="target"
              className="form-input"
              rows={13}
              value={target}
              aria-describedby="target-hint"
              onChange={(e) => setTarget(e.target.value)}
            />
            <span id="target-hint" className="form-hint">
              For example: Java, SQL, operating systems, REST APIs.
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        {isReady ? (
          <Link href="/interview/session" className="btn btn-primary">
            Preview interview room
          </Link>
        ) : (
          <button type="button" className="btn btn-primary" disabled>
            Preview interview room
          </button>
        )}
        <span className="form-hint">
          Add a resume, a role, or both. Nothing is uploaded or saved yet.
        </span>
      </div>
    </form>
  );
}
