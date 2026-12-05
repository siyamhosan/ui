"use client";

import { useState } from "react";

import {
  BrowseFilterBar,
  type BrowseFilterDef,
  type BrowseFilterValue,
} from "@/registry/bases/radix/components/browse-filter-bar";

const FILTERS: BrowseFilterDef[] = [
  {
    name: "status",
    label: "Status",
    options: [
      { value: "approved", label: "Approved" },
      { value: "pending", label: "Pending" },
      { value: "rejected", label: "Rejected" },
    ],
  },
  {
    name: "region",
    label: "Region",
    type: "multi",
    advanced: true,
    options: [
      { value: "north", label: "North" },
      { value: "south", label: "South" },
      { value: "east", label: "East" },
    ],
  },
  {
    name: "level",
    label: "Level",
    advanced: true,
    options: [
      { value: "open", label: "Open" },
      { value: "pro", label: "Pro" },
    ],
  },
];

const TEAMS = [
  { name: "North Harbor", status: "approved", region: "north", level: "pro" },
  { name: "River City", status: "pending", region: "south", level: "open" },
  { name: "Summit Club", status: "approved", region: "east", level: "open" },
  { name: "Delta Crew", status: "rejected", region: "south", level: "pro" },
  { name: "Pine Hill", status: "approved", region: "north", level: "open" },
  { name: "Lake Shore", status: "pending", region: "east", level: "pro" },
];

function matches(
  team: (typeof TEAMS)[number],
  values: Record<string, BrowseFilterValue>,
) {
  const q = typeof values.q === "string" ? values.q.trim().toLowerCase() : "";
  if (q && !team.name.toLowerCase().includes(q)) return false;
  return (["status", "region", "level"] as const).every((key) => {
    const v = values[key];
    if (!v || v.length === 0) return true;
    return typeof v === "string" ? v === team[key] : v.includes(team[key]);
  });
}

export default function BrowseFilterBarDemo() {
  const [values, setValues] = useState<Record<string, BrowseFilterValue>>({
    status: "approved",
  });
  const count = TEAMS.filter((t) => matches(t, values)).length;

  return (
    <BrowseFilterBar
      className="w-full max-w-2xl"
      filters={FILTERS}
      values={values}
      onChange={(name, value) =>
        setValues((cur) => ({ ...cur, [name]: value }))
      }
      onClearAll={() => setValues({})}
      searchPlaceholder="Search teams"
      resultCount={count}
      resultLabel={count === 1 ? "team" : "teams"}
    />
  );
}
