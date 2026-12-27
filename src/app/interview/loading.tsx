import React from "react";
import { HeaderSkeleton, TableCardSkeleton } from "@/components/PageSkeleton";

export default function InterviewLoading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading mock interview">
      <HeaderSkeleton titleWidth={190} subtitleWidth={360} />
      <div className="card card-pad skeleton-stack" style={{ gap: 14, marginBottom: 24 }}>
        <div className="skeleton-block" style={{ width: "44%", height: 20 }} />
        <div className="skeleton-block" style={{ width: "100%", height: 40, borderRadius: 8 }} />
        <div className="skeleton-block" style={{ width: "100%", height: 84, borderRadius: 8 }} />
      </div>
      <TableCardSkeleton rows={4} />
    </div>
  );
}
