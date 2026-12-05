"use client";

import { useState } from "react";

import type { ScheduleItem } from "@/registry/bases/radix/components/schedule-timeline";

import { ScheduleStrip } from "@/registry/bases/radix/components/schedule-strip";

const WINDOWS: ScheduleItem[] = [
  {
    id: "w1",
    label: "Registration",
    startsAt: "2026-11-02T06:00:00Z",
    endsAt: "2026-11-02T08:00:00Z",
    tone: "info",
  },
  {
    id: "w2",
    label: "Check-in",
    startsAt: "2026-11-02T09:00:00Z",
    endsAt: "2026-11-02T11:00:00Z",
    tone: "success",
  },
  {
    id: "w3",
    label: "Recording",
    startsAt: "2026-11-02T10:30:00Z",
    endsAt: "2026-11-02T13:00:00Z",
    tone: "warning",
  },
];

export default function ScheduleStripDemo() {
  const [selected, setSelected] = useState<string | undefined>("w2");

  return (
    <ScheduleStrip
      className="w-full max-w-2xl"
      items={WINDOWS}
      windowStart="2026-11-02T05:00:00Z"
      windowEnd="2026-11-02T15:00:00Z"
      timezone="UTC"
      nowMs={Date.parse("2026-11-02T09:30:00Z")}
      selectedId={selected}
      onSelect={setSelected}
    />
  );
}
