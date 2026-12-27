import React from "react";

export function HeaderSkeleton({
  titleWidth = 180,
  subtitleWidth = 280,
}: {
  titleWidth?: number;
  subtitleWidth?: number;
}) {
  return (
    <div className="page-header">
      <div className="skeleton-stack" style={{ gap: 8 }}>
        <div className="skeleton-block" style={{ width: titleWidth, height: 28 }} />
        <div
          className="skeleton-block"
          style={{ width: subtitleWidth, maxWidth: "70vw", height: 15 }}
        />
      </div>
      <div className="skeleton-row">
        <div className="skeleton-block" style={{ width: 104, height: 32, borderRadius: 8 }} />
      </div>
    </div>
  );
}

export function CardGridSkeleton({
  cards = 4,
  lines = 3,
}: {
  cards?: number;
  lines?: number;
}) {
  return (
    <div className="daily-grid">
      {Array.from({ length: cards }).map((_, idx) => (
        <div key={idx} className="card card-pad skeleton-stack" style={{ gap: 12 }}>
          <div className="skeleton-row" style={{ justifyContent: "space-between" }}>
            <div className="skeleton-pill" style={{ width: 64, height: 22 }} />
            <div className="skeleton-pill" style={{ width: 82, height: 22 }} />
          </div>
          <div className="skeleton-block" style={{ width: "68%", height: 20 }} />
          {Array.from({ length: lines }).map((__, li) => (
            <div
              key={li}
              className="skeleton-block"
              style={{ width: li === lines - 1 ? "54%" : "94%", height: 14 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function TableCardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="card card-pad skeleton-stack" style={{ gap: 14 }}>
      <div className="skeleton-block" style={{ width: "100%", height: 18 }} />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="skeleton-row" style={{ justifyContent: "space-between" }}>
          <div className="skeleton-block" style={{ width: "42%", height: 16 }} />
          <div className="skeleton-block" style={{ width: 64, height: 16 }} />
          <div className="skeleton-block" style={{ width: 52, height: 16 }} />
        </div>
      ))}
    </div>
  );
}
