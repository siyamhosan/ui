"use client";

import { useState } from "react";

import {
  StatusStrip,
  type StatusStripItem,
} from "@/registry/bases/radix/components/status-strip";

const MATCHES: StatusStripItem[] = [
  { key: "1", text: "1", label: "Official", tone: "success" },
  { key: "2", text: "2", label: "Official", tone: "success" },
  { key: "3", text: "3", label: "Official", tone: "success" },
  { key: "4", text: "4", label: "In progress", tone: "info", live: true },
  { key: "5", text: "5", label: "Result to decide", tone: "warning" },
  { key: "6", text: "6", label: "Not started", tone: "neutral" },
  { key: "7", text: "7", label: "Not started", tone: "neutral" },
  { key: "8", text: "8", label: "Not started", tone: "neutral" },
];

const CHECKS: StatusStripItem[] = Array.from({ length: 30 }, (_, i) => ({
  key: String(i),
  text: String(i + 1),
  label: i === 17 ? "Down" : i === 22 ? "Degraded" : "Up",
  tone: i === 17 ? "error" : i === 22 ? "warning" : "success",
}));

export default function StatusStripDemo() {
  const [selected, setSelected] = useState<string | null>("4");

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="grid gap-2">
        <p className="text-sm font-medium">Group B matches</p>
        <StatusStrip
          label="Matches of Group B"
          items={MATCHES}
          selected={selected}
          onSelect={setSelected}
        />
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-medium">Uptime, last 30 days</p>
        <StatusStrip variant="bar" label="Uptime" items={CHECKS} />
      </div>
    </div>
  );
}
