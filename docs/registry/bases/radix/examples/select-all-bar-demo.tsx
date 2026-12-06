"use client";

import { useState } from "react";

import {
  SelectAllBar,
  SelectAllCheckbox,
} from "@/registry/bases/radix/components/select-all-bar";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Label } from "@/registry/bases/radix/ui/label";

const PROJECTS = ["Billing portal", "Driver app", "Docs site", "Field app"];

export default function SelectAllBarDemo() {
  const [selected, setSelected] = useState<string[]>(["Driver app"]);
  const state =
    selected.length === 0
      ? false
      : selected.length === PROJECTS.length
        ? true
        : "indeterminate";

  return (
    <div className="grid w-full max-w-sm gap-3">
      <SelectAllBar
        state={state}
        selectedCount={selected.length}
        total={PROJECTS.length}
        label="projects"
        onToggle={(checked) => setSelected(checked ? [...PROJECTS] : [])}
      />
      <ul className="grid gap-2">
        {PROJECTS.map((project) => (
          <li key={project} className="flex items-center gap-2 text-sm">
            <Checkbox
              id={project}
              checked={selected.includes(project)}
              onCheckedChange={(checked) =>
                setSelected((s) =>
                  checked ? [...s, project] : s.filter((p) => p !== project),
                )
              }
            />
            <Label htmlFor={project}>{project}</Label>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <SelectAllCheckbox
          state={state}
          onToggle={(checked) => setSelected(checked ? [...PROJECTS] : [])}
        />
        The bare checkbox, for a column header.
      </div>
    </div>
  );
}
