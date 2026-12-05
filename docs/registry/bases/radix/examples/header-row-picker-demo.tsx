"use client";

import { useState } from "react";

import type { HeaderRows } from "@/registry/bases/radix/lib/column-mapping-types";

import { HeaderRowPicker } from "@/registry/bases/radix/components/header-row-picker";

const ROWS = [
  ["Spring Cup export", "", ""],
  ["Team info", "Captain", ""],
  ["Team name", "Full name", "Player ID"],
  ["Red Foxes", "Ben Okafor", "51201"],
  ["Night Owls", "Chen Wei", "51203"],
];

export default function HeaderRowPickerDemo() {
  const [value, setValue] = useState<HeaderRows>({
    headerRowIndex: 2,
    groupRowIndex: 1,
  });

  return (
    <HeaderRowPicker
      className="w-full"
      rows={ROWS}
      value={value}
      onChange={setValue}
    />
  );
}
