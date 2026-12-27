import React from "react";
import { HeaderSkeleton, TableCardSkeleton } from "@/components/PageSkeleton";

export default function ScheduleLoading() {
  return (
    <div className="page-container" aria-busy="true" aria-label="Loading schedule">
      <HeaderSkeleton titleWidth={130} subtitleWidth={340} />
      <TableCardSkeleton rows={8} />
    </div>
  );
}
