import React from "react";
import { CardGridSkeleton, HeaderSkeleton } from "@/components/PageSkeleton";

export default function ProfileLoading() {
  return (
    <div
      className="page-container"
      style={{ maxWidth: 940 }}
      aria-busy="true"
      aria-label="Loading profile"
    >
      <HeaderSkeleton titleWidth={180} subtitleWidth={240} />
      <CardGridSkeleton cards={2} lines={3} />
    </div>
  );
}
