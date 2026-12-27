import React from "react";
import { HeaderSkeleton } from "@/components/PageSkeleton";

export default function RevisionLoading() {
  return (
    <div
      className="page-container"
      style={{ maxWidth: 880 }}
      aria-busy="true"
      aria-label="Loading revision cards"
    >
      <HeaderSkeleton titleWidth={180} subtitleWidth={310} />
      <div className="skeleton-row" style={{ marginBottom: 20 }}>
        <div className="skeleton-block" style={{ width: 96, height: 32, borderRadius: 8 }} />
        <div className="skeleton-block" style={{ width: 64, height: 32, borderRadius: 8 }} />
        <div className="skeleton-block" style={{ width: 64, height: 32, borderRadius: 8 }} />
      </div>
      <div className="card revision-card skeleton-stack" style={{ gap: 22 }}>
        <div className="skeleton-row" style={{ justifyContent: "space-between" }}>
          <div className="skeleton-pill" style={{ width: 150, height: 22 }} />
          <div className="skeleton-block" style={{ width: 56, height: 16 }} />
        </div>
        <div className="skeleton-stack" style={{ gap: 10 }}>
          <div className="skeleton-block" style={{ width: 72, height: 14 }} />
          <div className="skeleton-block" style={{ width: "86%", height: 24 }} />
          <div className="skeleton-block" style={{ width: "62%", height: 24 }} />
        </div>
        <div className="skeleton-pill" style={{ width: 190, height: 26 }} />
      </div>
    </div>
  );
}
