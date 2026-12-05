"use client";

import { useState } from "react";

import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";

const OPTIONS = [
  { value: "all", label: "All", count: 128 },
  { value: "valid", label: "Valid", count: 119 },
  { value: "warnings", label: "Warnings", count: 7 },
  { value: "errors", label: "Errors", count: 2 },
  { value: "skipped", label: "Skipped", disabled: true },
];

export default function SegmentedControlDemo() {
  const [value, setValue] = useState<string | null>("all");

  return (
    <SegmentedControl
      label="Filter rows by status"
      value={value}
      options={OPTIONS}
      onChange={setValue}
    />
  );
}
