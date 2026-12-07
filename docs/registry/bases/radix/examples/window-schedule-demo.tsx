"use client";

import { useState } from "react";

import {
  WindowSchedule,
  type WindowValue,
} from "@/registry/bases/radix/components/window-schedule";

const NOW = new Date("2026-11-03T12:00:00Z");

export default function WindowScheduleDemo() {
  const [value, setValue] = useState<WindowValue>({
    enabled: true,
    opensAt: "2026-11-05T09:00:00Z",
    closesAt: "2026-11-12T18:00:00Z",
    timezone: "UTC",
  });

  return (
    <div className="grid w-full max-w-lg gap-6">
      <WindowSchedule
        label="Open submissions"
        description="Submissions are accepted only between the open and close times."
        value={value}
        onChange={setValue}
        timezones={["UTC", "Europe/Lisbon", "Asia/Dhaka"]}
        now={NOW}
      />
      <div className="grid gap-2">
        <p className="text-sm font-medium">Summary</p>
        <WindowSchedule variant="summary" value={value} now={NOW} />
      </div>
    </div>
  );
}
