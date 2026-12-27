import React from "react";
import { CardGridSkeleton, HeaderSkeleton, TableCardSkeleton } from "@/components/PageSkeleton";

export default function Loading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading page">
      <HeaderSkeleton titleWidth={170} subtitleWidth={310} />
      <CardGridSkeleton cards={2} lines={2} />
      <div style={{ marginTop: 28 }}>
        <CardGridSkeleton cards={2} lines={2} />
      </div>
      <div className="dashboard-lower" style={{ marginTop: 28 }}>
        <div className="card card-pad" style={{ minHeight: 200 }}>
          <div className="skeleton-block" style={{ width: 150, height: 18, marginBottom: 14 }} />
          <div className="skeleton-block" style={{ width: "100%", height: 120 }} />
        </div>
        <TableCardSkeleton rows={5} />
      </div>
    </div>
  );
}
