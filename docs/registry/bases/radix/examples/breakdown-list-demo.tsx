"use client";

import { BreakdownList } from "@/registry/bases/radix/components/breakdown-list";

const REFERRERS = [
  { id: "search", label: "Search", value: 4820 },
  { id: "direct", label: "Direct", value: 3110 },
  { id: "social", label: "Social media", value: 1760 },
  { id: "email", label: "Email campaigns", value: 940 },
  { id: "partners", label: "Partner sites", value: 410 },
  { id: "forums", label: "Forums", value: 220 },
  { id: "other", label: "Unknown", value: 90 },
];

export default function BreakdownListDemo() {
  return (
    <div className="w-full max-w-lg rounded-lg border border-edge bg-surface p-5">
      <BreakdownList
        ariaLabel="Top referrers"
        items={REFERRERS}
        maxRows={5}
        collapseRest="other"
        showRank
        header={{ label: "Source", value: "Visits" }}
      />
    </div>
  );
}
