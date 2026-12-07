"use client";

import { useState } from "react";

import {
  ReportLayout,
  type ReportState,
} from "@/registry/bases/radix/components/report-layout";
import { StatTile } from "@/registry/bases/radix/components/stat-tile";
import { Button } from "@/registry/bases/radix/ui/button";

const NOOP = () => {};

const STATES: { label: string; state: ReportState }[] = [
  { label: "Ready", state: { kind: "ready" } },
  { label: "Loading", state: { kind: "loading" } },
  {
    label: "Error",
    state: {
      kind: "error",
      message: "The report service did not answer.",
      onRetry: NOOP,
    },
  },
  {
    label: "Stale",
    state: { kind: "stale-error", onRetry: NOOP },
  },
  {
    label: "Empty",
    state: { kind: "empty", description: "Pick a different period." },
  },
  { label: "Forbidden", state: { kind: "forbidden", requirement: "Reports" } },
];

export default function ReportLayoutStatesDemo() {
  const [index, setIndex] = useState(1);
  const current = STATES[index] as (typeof STATES)[number];
  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap gap-2">
        {STATES.map((s, i) => (
          <Button
            key={s.label}
            type="button"
            size="sm"
            variant={i === index ? "default" : "outline"}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {s.label}
          </Button>
        ))}
      </div>
      <div className="h-[460px] overflow-auto rounded-lg border border-edge">
        <ReportLayout
          title="Project cost report"
          entity="Project Atlas"
          period="1 Oct - 31 Oct 2026"
          generatedAt="2026-12-06T10:42:00"
          state={current.state}
          width="wide"
        >
          <ReportLayout.Section
            id="totals"
            title="Totals"
            columns={{ base: 1, sm: 3, print: 3 }}
          >
            <StatTile label="Spend" value="22,420" unit="USD" />
            <StatTile label="Budget" value="25,000" unit="USD" />
            <StatTile label="Remaining" value="2,580" unit="USD" />
          </ReportLayout.Section>
        </ReportLayout>
      </div>
    </div>
  );
}
