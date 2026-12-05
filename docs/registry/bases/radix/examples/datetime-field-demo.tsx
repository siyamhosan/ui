"use client";

import { useState } from "react";

import {
  DateTimeField,
  type DateTimeRange,
  DateTimeRangeField,
  TimeField,
} from "@/registry/bases/radix/components/datetime-field";

export default function DateTimeFieldDemo() {
  const [opens, setOpens] = useState<string | undefined>(
    "2026-11-03T17:00:00Z",
  );
  const [range, setRange] = useState<DateTimeRange>({});
  const [report, setReport] = useState<number | null>(18 * 60);

  return (
    <div className="grid w-full max-w-md gap-4">
      <DateTimeField
        label="Check-in opens"
        value={opens}
        onChange={setOpens}
        timeZone="Europe/Berlin"
        clearable
      />
      <DateTimeRangeField
        label="Maintenance window"
        value={range}
        onChange={setRange}
        timeZone="Europe/Berlin"
        clearable
      />
      <TimeField label="Daily report" value={report} onChange={setReport} />
    </div>
  );
}
