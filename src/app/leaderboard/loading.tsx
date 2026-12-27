import React from "react";
import { HeaderSkeleton, TableCardSkeleton } from "@/components/PageSkeleton";

export default function LeaderboardLoading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading leaderboard">
      <HeaderSkeleton titleWidth={220} subtitleWidth={340} />
      <TableCardSkeleton rows={7} />
    </div>
  );
}
