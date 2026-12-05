"use client";

import { useState } from "react";

import { MultiSelectPopover } from "@/registry/bases/radix/components/multi-select-popover";

const TEAMS = [
  { value: "red-wolves", label: "Red Wolves" },
  { value: "night-owls", label: "Night Owls" },
  { value: "sky-divers", label: "Sky Divers" },
  { value: "old-guard", label: "Old Guard" },
  { value: "harbor", label: "Harbor" },
  { value: "summit", label: "Summit" },
];

export default function MultiSelectPopoverDemo() {
  const [teams, setTeams] = useState<string[]>(["red-wolves", "sky-divers"]);

  return (
    <div className="w-full max-w-sm">
      <MultiSelectPopover
        label="Teams"
        options={TEAMS}
        value={teams}
        onChange={setTeams}
        allLabel="All teams"
        placeholder="Choose teams"
      />
    </div>
  );
}
