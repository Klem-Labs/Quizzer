import React from "react";
import { CardGridSkeleton, HeaderSkeleton } from "@/components/PageSkeleton";

export default function DsaLoading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading DSA problems">
      <HeaderSkeleton titleWidth={220} subtitleWidth={320} />
      <CardGridSkeleton cards={2} lines={2} />
      <div className="card detail-card skeleton-stack" style={{ gap: 14, marginTop: 20 }}>
        <div className="skeleton-row">
          <div className="skeleton-pill" style={{ width: 72, height: 22 }} />
          <div className="skeleton-pill" style={{ width: 84, height: 22 }} />
        </div>
        <div className="skeleton-block" style={{ width: "62%", height: 28 }} />
        <div className="skeleton-block" style={{ width: "92%", height: 16 }} />
        <div className="skeleton-block" style={{ width: "78%", height: 16 }} />
      </div>
    </div>
  );
}
