"use client";

import { useState } from "react";

import {
  DateTimePicker,
  type DateTimeRange,
  DateTimeRangePicker,
} from "@/registry/bases/radix/components/date-time-picker";

export default function DateTimePickerDemo() {
  const [start, setStart] = useState<string | undefined>(
    "2026-11-03T17:00:00Z",
  );
  const [range, setRange] = useState<DateTimeRange>({});

  return (
    <div className="grid w-full max-w-sm gap-3">
      <DateTimePicker
        value={start}
        onChange={setStart}
        timeZone="Europe/Berlin"
        clearable
      />
      <DateTimeRangePicker
        value={range}
        onChange={setRange}
        timeZone="Europe/Berlin"
        clearable
      />
    </div>
  );
}
