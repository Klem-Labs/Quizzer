import React from "react";
import type { DsaProblem } from "@/lib/types";

const TONES = { Easy: "badge-green", Medium: "badge-amber", Hard: "badge-red" } as const;

export function DifficultyBadge({ difficulty }: { difficulty: DsaProblem["difficulty"] }) {
  return <span className={`badge ${TONES[difficulty]}`}>{difficulty}</span>;
}
