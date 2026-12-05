"use client";

import { useState } from "react";

import { SearchableSelect } from "@/registry/bases/radix/components/searchable-select";

const TEAMS = [
  "North Harbor",
  "Red Lantern",
  "Paper Tigers",
  "Low Tide",
  "Copper Hill",
  "Night Market",
  "Blue Meridian",
  "Old Foundry",
].map((name) => ({
  value: name.toLowerCase().replace(/\s+/g, "-"),
  label: name,
}));

export default function SearchableSelectDemo() {
  const [team, setTeam] = useState<string | null>(null);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <SearchableSelect
        label="Team"
        options={TEAMS}
        value={team}
        onChange={setTeam}
        noneLabel="Any team"
        placeholder="Any team"
      />
      <p className="text-xs text-muted-foreground">
        Value: {JSON.stringify(team)}
      </p>
    </div>
  );
}
