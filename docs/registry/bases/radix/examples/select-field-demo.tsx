"use client";

import { useState } from "react";

import {
  MultiSelectField,
  SelectField,
} from "@/registry/bases/radix/components/select-field";

const VENUES = [
  { value: "berlin", label: "Berlin Arena" },
  { value: "lisbon", label: "Lisbon Hall" },
  { value: "oslo", label: "Oslo Dome" },
];

const REGIONS = [
  { value: "eu", label: "Europe" },
  { value: "na", label: "North America" },
  { value: "sa", label: "South America" },
  { value: "apac", label: "Asia Pacific" },
];

const FORMATS = [
  { value: "single", label: "Single elimination" },
  { value: "double", label: "Double elimination" },
  { value: "round-robin", label: "Round robin" },
];

export default function SelectFieldDemo() {
  const [venue, setVenue] = useState("");
  const [regions, setRegions] = useState<string[]>(["eu"]);
  const [format, setFormat] = useState("single");

  return (
    <div className="grid w-full max-w-sm gap-4">
      <SelectField
        label="Venue"
        description="Search the list or type a new venue."
        options={VENUES}
        value={venue}
        onChange={setVenue}
        placeholder="Choose a venue"
        creatable
        clearable
      />
      <MultiSelectField
        label="Regions"
        options={REGIONS}
        value={regions}
        onChange={setRegions}
      />
      <SelectField
        label="Format"
        searchable={false}
        options={FORMATS}
        value={format}
        onChange={setFormat}
      />
    </div>
  );
}
