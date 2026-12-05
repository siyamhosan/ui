"use client";

import { useState } from "react";

import {
  StatsOverview,
  type StatsOverviewItem,
} from "@/registry/bases/radix/components/stats-overview";

const RANGES = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

const STATS: Record<string, StatsOverviewItem[]> = {
  "7d": [
    {
      id: "regs",
      label: "Registrations",
      value: 84,
      delta: { label: "12%", direction: "up" },
      spark: [4, 8, 6, 12, 10, 14, 18],
    },
    { id: "approved", label: "Approved", value: 61, tone: "success" },
    { id: "pending", label: "Pending", value: 19, tone: "warning" },
    { id: "rejected", label: "Rejected", value: 4, tone: "error" },
  ],
  "30d": [
    {
      id: "regs",
      label: "Registrations",
      value: 312,
      delta: { label: "5%", direction: "up" },
      spark: [30, 42, 38, 60, 55, 70, 82],
    },
    { id: "approved", label: "Approved", value: 270, tone: "success" },
    { id: "pending", label: "Pending", value: 31, tone: "warning" },
    { id: "rejected", label: "Rejected", value: 11, tone: "error" },
  ],
};

export default function StatsOverviewDemo() {
  const [range, setRange] = useState("7d");

  return (
    <StatsOverview
      className="w-full max-w-3xl"
      title="Registrations"
      description="Across all open events."
      stats={STATS[range] ?? []}
      range={{ value: range, options: RANGES, onChange: setRange }}
    />
  );
}
