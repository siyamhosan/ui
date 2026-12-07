"use client";

import { useState } from "react";

import {
  StatusStrip,
  type StatusStripItem,
} from "@/registry/bases/radix/components/status-strip";

const DEPLOYMENTS: StatusStripItem[] = [
  { key: "1", text: "1", label: "Deployed", tone: "success" },
  { key: "2", text: "2", label: "Deployed", tone: "success" },
  { key: "3", text: "3", label: "Deployed", tone: "success" },
  { key: "4", text: "4", label: "In progress", tone: "info", live: true },
  { key: "5", text: "5", label: "Needs review", tone: "warning" },
  { key: "6", text: "6", label: "Queued", tone: "neutral" },
  { key: "7", text: "7", label: "Queued", tone: "neutral" },
  { key: "8", text: "8", label: "Queued", tone: "neutral" },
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
        <p className="text-sm font-medium">Deployments in region</p>
        <StatusStrip
          label="Deployments in region"
          items={DEPLOYMENTS}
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
