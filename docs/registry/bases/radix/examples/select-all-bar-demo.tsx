"use client";

import { useState } from "react";

import {
  SelectAllBar,
  SelectAllCheckbox,
} from "@/registry/bases/radix/components/select-all-bar";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Label } from "@/registry/bases/radix/ui/label";

const TEAMS = ["North Harbor", "Red Lantern", "Paper Tigers", "Low Tide"];

export default function SelectAllBarDemo() {
  const [selected, setSelected] = useState<string[]>(["Red Lantern"]);
  const state =
    selected.length === 0
      ? false
      : selected.length === TEAMS.length
        ? true
        : "indeterminate";

  return (
    <div className="grid w-full max-w-sm gap-3">
      <SelectAllBar
        state={state}
        selectedCount={selected.length}
        total={TEAMS.length}
        label="teams"
        onToggle={(checked) => setSelected(checked ? [...TEAMS] : [])}
      />
      <ul className="grid gap-2">
        {TEAMS.map((team) => (
          <li key={team} className="flex items-center gap-2 text-sm">
            <Checkbox
              id={team}
              checked={selected.includes(team)}
              onCheckedChange={(checked) =>
                setSelected((s) =>
                  checked ? [...s, team] : s.filter((t) => t !== team),
                )
              }
            />
            <Label htmlFor={team}>{team}</Label>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <SelectAllCheckbox
          state={state}
          onToggle={(checked) => setSelected(checked ? [...TEAMS] : [])}
        />
        The bare checkbox, for a column header.
      </div>
    </div>
  );
}
