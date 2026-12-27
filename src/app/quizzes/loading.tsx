import React from "react";
import { CardGridSkeleton, HeaderSkeleton } from "@/components/PageSkeleton";

export default function QuizzesLoading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading quizzes">
      <HeaderSkeleton titleWidth={120} subtitleWidth={320} />
      <CardGridSkeleton cards={2} lines={2} />
      <div style={{ marginTop: 30 }}>
        <CardGridSkeleton cards={6} lines={2} />
      </div>
    </div>
  );
}
