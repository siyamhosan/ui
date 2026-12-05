"use client";

import { useState } from "react";

import {
  type Fault,
  LiveFaultList,
} from "@/registry/bases/radix/components/live-fault-list";

const NOW = new Date("2026-05-01T12:00:00Z");
const ago = (min: number) =>
  new Date(NOW.getTime() - min * 60_000).toISOString();

const FAULTS: Fault[] = [
  {
    id: "f1",
    severity: "warning",
    label: "Bitrate dropped below 1 Mbps",
    detail: "Court 2 camera",
    since: ago(6),
  },
  {
    id: "f2",
    severity: "error",
    label: "Room disconnected",
    detail: "Court 1 broadcast",
    since: ago(42),
    actions: [
      { id: "reconnect", label: "Reconnect", onSelect: () => {} },
      {
        id: "ignore",
        label: "Ignore",
        onSelect: () => {},
        disabledReason: "Only admins can ignore faults",
      },
    ],
  },
  {
    id: "f3",
    severity: "info",
    label: "Audio is muted",
    detail: "Court 3 desk",
    since: ago(190),
    actions: [
      { id: "advice", label: "Advice", text: "Ask the host to unmute." },
    ],
  },
];

export default function LiveFaultListDemo() {
  const [faults, setFaults] = useState(FAULTS);

  return (
    <div className="w-full max-w-2xl">
      <LiveFaultList
        faults={faults}
        now={NOW}
        onDismiss={(id) => setFaults((all) => all.filter((f) => f.id !== id))}
      />
    </div>
  );
}
