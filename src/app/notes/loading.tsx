import React from "react";
import { CardGridSkeleton, HeaderSkeleton } from "@/components/PageSkeleton";

export default function NotesLoading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading study notes">
      <HeaderSkeleton titleWidth={150} subtitleWidth={290} />
      <div className="skeleton-row" style={{ marginBottom: 22 }}>
        <div className="skeleton-block" style={{ width: 118, height: 32, borderRadius: 8 }} />
        <div className="skeleton-block" style={{ width: 82, height: 32, borderRadius: 8 }} />
        <div className="skeleton-block" style={{ width: 96, height: 32, borderRadius: 8 }} />
      </div>
      <CardGridSkeleton cards={6} lines={4} />
    </div>
  );
}
