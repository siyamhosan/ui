"use client";

import { useState } from "react";

import { RangeFilterInput } from "@/registry/bases/radix/components/range-filter-input";

export default function RangeFilterInputDemo() {
  const [value, setValue] = useState("1-3, 5, 8-10");

  return (
    <RangeFilterInput
      className="w-full max-w-sm"
      label="Rounds"
      description="Write numbers and ranges."
      value={value}
      onChange={setValue}
      min={1}
      max={12}
      noun="round"
    />
  );
}
