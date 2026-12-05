"use client";

import { useState } from "react";

import {
  type ScheduleLane,
  ScheduleTimeline,
} from "@/registry/bases/radix/components/schedule-timeline";

const LANES: ScheduleLane[] = [
  {
    id: "main",
    label: "Main stage",
    items: [
      {
        id: "m1",
        label: "Alpha vs Bravo",
        startsAt: "2026-11-02T06:30:00Z",
        endsAt: "2026-11-02T08:30:00Z",
        tone: "success",
      },
      {
        id: "m2",
        label: "Casa vs Delta",
        startsAt: "2026-11-02T09:00:00Z",
        endsAt: "2026-11-02T11:00:00Z",
        tone: "info",
      },
      {
        id: "m3",
        label: "Final",
        startsAt: "2026-11-02T13:00:00Z",
        endsAt: "2026-11-02T15:30:00Z",
        tone: "warning",
      },
    ],
  },
  {
    id: "second",
    label: "Stage 2",
    items: [
      {
        id: "m4",
        label: "Echo vs Fox",
        startsAt: "2026-11-02T06:30:00Z",
        endsAt: "2026-11-02T08:30:00Z",
      },
      {
        id: "m5",
        label: "Gamma vs Hex",
        startsAt: "2026-11-02T07:00:00Z",
        endsAt: "2026-11-02T09:00:00Z",
      },
      {
        id: "m6",
        label: "India vs Jade",
        startsAt: "2026-11-02T07:30:00Z",
        endsAt: "2026-11-02T09:30:00Z",
      },
    ],
  },
  { id: "third", label: "Stage 3", items: [] },
];

export default function ScheduleTimelineDemo() {
  const [selected, setSelected] = useState<string | undefined>("m2");

  return (
    <ScheduleTimeline
      className="w-full max-w-3xl"
      lanes={LANES}
      windowStart="2026-11-02T06:00:00Z"
      windowEnd="2026-11-02T16:00:00Z"
      timezone="UTC"
      nowMs={Date.parse("2026-11-02T08:15:00Z")}
      itemNoun="matches"
      selectedId={selected}
      onSelect={setSelected}
    />
  );
}
