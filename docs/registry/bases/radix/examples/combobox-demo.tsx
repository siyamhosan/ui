"use client";

import { useState } from "react";

import { OptionCombobox } from "@/registry/bases/radix/components/combobox";
import { Label } from "@/registry/bases/radix/ui/label";

const REGIONS = [
  { value: "north", label: "North", description: "24 sites", group: "Inland" },
  {
    value: "central",
    label: "Central",
    description: "18 sites",
    group: "Inland",
  },
  {
    value: "highlands",
    label: "Highlands",
    description: "6 sites",
    group: "Inland",
  },
  {
    value: "east",
    label: "East coast",
    description: "11 sites",
    group: "Coast",
  },
  {
    value: "west",
    label: "West coast",
    description: "9 sites",
    group: "Coast",
  },
  {
    value: "islands",
    label: "Islands",
    description: "No sites yet",
    group: "Coast",
    disabled: true,
  },
];

export default function ComboboxDemo() {
  const [region, setRegion] = useState<string[]>(["north"]);
  const [regions, setRegions] = useState<string[]>(["east", "west"]);
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label id="combobox-region-label">Home region</Label>
        <OptionCombobox
          labelledBy="combobox-region-label"
          options={REGIONS}
          value={region}
          onValueChange={setRegion}
          placeholder="Choose a region"
          clearable
        />
      </div>
      <div className="grid gap-2">
        <Label id="combobox-regions-label">Delivery regions</Label>
        <OptionCombobox
          labelledBy="combobox-regions-label"
          multiple
          options={REGIONS}
          value={regions}
          onValueChange={setRegions}
          placeholder="Choose regions"
          allLabel="All regions"
          maxChips={2}
        />
      </div>
    </div>
  );
}
