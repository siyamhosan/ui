"use client";

import { useState } from "react";

import type { DateTimeRange } from "@/registry/bases/radix/components/datetime-field";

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
      />
    </div>
  );
}
