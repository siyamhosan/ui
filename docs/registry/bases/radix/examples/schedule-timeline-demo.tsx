"use client";

import { useState } from "react";

import {
  type ScheduleLane,
  ScheduleTimeline,
} from "@/registry/bases/radix/components/schedule-timeline";

const LANES: ScheduleLane[] = [
  {
    id: "a",
    label: "Room A",
    items: [
      {
        id: "s1",
        label: "Planning",
        startsAt: "2026-11-02T06:30:00Z",
        endsAt: "2026-11-02T08:30:00Z",
        tone: "success",
      },
      {
        id: "s2",
        label: "Design review",
        startsAt: "2026-11-02T09:00:00Z",
        endsAt: "2026-11-02T11:00:00Z",
        tone: "info",
      },
      {
        id: "s3",
        label: "Demo",
        startsAt: "2026-11-02T13:00:00Z",
        endsAt: "2026-11-02T15:30:00Z",
        tone: "warning",
      },
    ],
  },
  {
    id: "b",
    label: "Room B",
    items: [
      {
        id: "s4",
        label: "Interviews",
        startsAt: "2026-11-02T06:30:00Z",
        endsAt: "2026-11-02T08:30:00Z",
      },
      {
        id: "s5",
        label: "Workshop",
        startsAt: "2026-11-02T07:00:00Z",
        endsAt: "2026-11-02T09:00:00Z",
      },
      {
        id: "s6",
        label: "Training",
        startsAt: "2026-11-02T07:30:00Z",
        endsAt: "2026-11-02T09:30:00Z",
      },
    ],
  },
  { id: "c", label: "Room C", items: [] },
];

export default function ScheduleTimelineDemo() {
  const [selected, setSelected] = useState<string | undefined>("s2");

  return (
    <ScheduleTimeline
      className="w-full max-w-3xl"
      lanes={LANES}
      windowStart="2026-11-02T06:00:00Z"
      windowEnd="2026-11-02T16:00:00Z"
      timezone="UTC"
      nowMs={Date.parse("2026-11-02T08:15:00Z")}
      itemNoun="sessions"
      selectedId={selected}
      onSelect={setSelected}
    />
  );
}
