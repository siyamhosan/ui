"use client";

import { FunnelChart } from "@/registry/bases/radix/components/funnel-chart";

const STAGES = [
  { key: "visited", label: "Visited the page", count: 1280 },
  { key: "started", label: "Started a registration", count: 540 },
  { key: "submitted", label: "Submitted the form", count: 410 },
  { key: "approved", label: "Approved", count: 366 },
];

export default function FunnelChartDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border p-4">
      <FunnelChart
        stages={STAGES}
        highlightKey="started"
        highlightLabel="Most visits lost"
        ariaLabel="Registration funnel"
      />
    </div>
  );
}
