"use client";

import { DonutChart } from "@/registry/bases/radix/components/donut-chart";

const REVENUE = [
  { id: "team", label: "Team", value: 5200 },
  { id: "business", label: "Business", value: 3900 },
  { id: "starter", label: "Starter", value: 2100 },
  { id: "enterprise", label: "Enterprise", value: 1000 },
  { id: "edu", label: "Education", value: 120 },
  { id: "trial", label: "Trial", value: 80 },
];

export default function DonutChartDemo() {
  return (
    <div className="w-full max-w-xl rounded-lg border border-edge bg-surface p-5">
      <DonutChart
        data={REVENUE}
        ariaLabel="Revenue by plan"
        formatValue={(n) => `$${n.toLocaleString("en-US")}`}
        showTable="toggle"
      />
    </div>
  );
}
