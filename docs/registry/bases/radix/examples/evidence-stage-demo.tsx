"use client";

import { useRef } from "react";

import {
  EvidenceStage,
  type StageApi,
} from "@/registry/bases/radix/components/evidence-stage";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="100%" height="100%" fill="hsl(210 40% 24%)"/><rect x="40" y="40" width="720" height="64" rx="8" fill="hsl(210 40% 34%)"/><text x="60" y="84" font-family="sans-serif" font-size="28" fill="white">Scoreboard</text><text x="60" y="300" font-family="monospace" font-size="22" fill="hsl(210 60% 80%)">Final score  3 - 1</text></svg>`;

const ITEM = {
  id: "e1",
  kind: "image" as const,
  name: "scoreboard-final.png",
  src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
};

export default function EvidenceStageDemo() {
  const api = useRef<StageApi>(null);

  return (
    <div className="grid h-84 w-full max-w-xl grid-rows-[auto_minmax(0,1fr)] gap-2">
      <EvidenceStage item={ITEM} apiRef={api} />
    </div>
  );
}
