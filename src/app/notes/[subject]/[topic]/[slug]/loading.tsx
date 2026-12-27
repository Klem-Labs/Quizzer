import React from "react";

export default function NoteDetailLoading() {
  return (
    <div
      className="page-container page-container-wide"
      aria-busy="true"
      aria-label="Loading note"
    >
      <div className="reader-layout">
        <aside className="reader-sidebar skeleton-stack" style={{ gap: 10 }}>
          <div className="skeleton-block" style={{ width: 120, height: 16 }} />
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-block"
              style={{ width: idx % 3 === 0 ? "88%" : "74%", height: 18 }}
            />
          ))}
        </aside>

        <div style={{ minWidth: 0 }}>
          <div
            className="skeleton-row"
            style={{ justifyContent: "space-between", marginBottom: 14 }}
          >
            <div className="skeleton-block" style={{ width: 200, height: 18 }} />
            <div className="skeleton-block" style={{ width: 108, height: 30, borderRadius: 8 }} />
          </div>
          <div className="reader-article-card skeleton-stack" style={{ gap: 14 }}>
            <div className="skeleton-block" style={{ width: "70%", height: 32 }} />
            <div className="skeleton-block" style={{ width: "96%", height: 16 }} />
            <div className="skeleton-block" style={{ width: "92%", height: 16 }} />
            <div className="skeleton-block" style={{ width: "84%", height: 16 }} />
            <div
              className="skeleton-block"
              style={{ width: "44%", height: 22, marginTop: 14 }}
            />
            <div className="skeleton-block" style={{ width: "95%", height: 16 }} />
            <div className="skeleton-block" style={{ width: "88%", height: 16 }} />
            <div className="skeleton-block" style={{ width: "100%", height: 140, marginTop: 8 }} />
          </div>
        </div>

        <aside className="reader-toc skeleton-stack" style={{ gap: 10 }}>
          <div className="card card-pad skeleton-stack" style={{ gap: 8 }}>
            <div className="skeleton-block" style={{ width: "72%", height: 16 }} />
            <div className="skeleton-block" style={{ width: "100%", height: 32, borderRadius: 8 }} />
            <div className="skeleton-block" style={{ width: "100%", height: 32, borderRadius: 8 }} />
          </div>
        </aside>
      </div>
    </div>
  );
}
