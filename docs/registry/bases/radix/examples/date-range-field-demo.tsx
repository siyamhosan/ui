"use client";

import { useState } from "react";

import type { DateTimeRange } from "@/registry/bases/radix/components/date-time-picker";

import { DateRangeField } from "@/registry/bases/radix/components/date-range-field";

export default function DateRangeFieldDemo() {
  const [range, setRange] = useState<DateTimeRange>({});

  return (
    <div className="w-full max-w-md">
      <DateRangeField
        label="Created"
        value={range}
        onChange={setRange}
        clearable
        presets={[
          "24h",
          "7d",
          { value: "90d", label: "Last 90 days", ms: 90 * 24 * 3_600_000 },
        ]}
      />
    </div>
  );
}
