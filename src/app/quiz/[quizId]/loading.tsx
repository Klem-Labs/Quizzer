import React from "react";

export default function QuizDetailLoading() {
  return (
    <div
      className="page-container"
      style={{ maxWidth: 940 }}
      aria-busy="true"
      aria-label="Loading quiz"
    >
      <div className="skeleton-block" style={{ width: 92, height: 30, marginBottom: 14 }} />
      <div className="card quiz-card skeleton-stack" style={{ gap: 14 }}>
        <div className="skeleton-row">
          <div className="skeleton-pill" style={{ width: 120, height: 22 }} />
          <div className="skeleton-pill" style={{ width: 130, height: 22 }} />
        </div>
        <div className="skeleton-block" style={{ width: "58%", height: 30 }} />
        <div className="skeleton-block" style={{ width: "84%", height: 16 }} />
        <div className="skeleton-row" style={{ marginTop: 8 }}>
          <div className="skeleton-block" style={{ width: 144, height: 38, borderRadius: 8 }} />
          <div className="skeleton-block" style={{ width: 132, height: 38, borderRadius: 8 }} />
        </div>
      </div>
    </div>
  );
}
