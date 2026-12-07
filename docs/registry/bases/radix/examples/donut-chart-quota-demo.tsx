"use client";

import { DonutChart } from "@/registry/bases/radix/components/donut-chart";

const USED = [
  { id: "docs", label: "Documents", value: 18 },
  { id: "images", label: "Images", value: 31 },
  { id: "archive", label: "Archives", value: 9 },
];

export default function DonutChartQuotaDemo() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-edge bg-surface p-5">
        <DonutChart
          data={USED}
          total={100}
          centerLabel="of 100 GB"
          centerValue="58 GB"
          formatValue={(n) => `${n} GB`}
          ariaLabel="Storage used"
          size="sm"
          legend="bottom"
          unfilledLabel="Free"
        />
      </div>
      <div className="rounded-lg border border-edge bg-surface p-5">
        <DonutChart
          data={[]}
          ariaLabel="Tasks by status"
          size="sm"
          legend="bottom"
        />
      </div>
    </div>
  );
}
