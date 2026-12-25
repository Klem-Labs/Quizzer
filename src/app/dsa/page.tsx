import React, { Suspense } from "react";
import { DsaClient } from "@/components/DsaClient";
import { DAILY_DSA_CHALLENGES } from "@/lib/prototype-data";

export default function DsaPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container">
          <div className="card card-pad">Loading daily challenges…</div>
        </div>
      }
    >
      <DsaClient challenges={DAILY_DSA_CHALLENGES} />
    </Suspense>
  );
}
