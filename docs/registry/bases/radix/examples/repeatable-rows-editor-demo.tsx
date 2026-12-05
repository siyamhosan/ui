"use client";

import { useState } from "react";

import { RepeatableRowsEditor } from "@/registry/bases/radix/components/repeatable-rows-editor";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

type Phase = { id: string; name: string; size: string };

let nextId = 3;
const makePhase = (name = "", size = ""): Phase => ({
  id: `phase-${nextId++}`,
  name,
  size,
});

export default function RepeatableRowsEditorDemo() {
  const [rows, setRows] = useState<Phase[]>([
    { id: "phase-1", name: "Group stage", size: "16" },
    { id: "phase-2", name: "Playoffs", size: "8" },
  ]);

  return (
    <RepeatableRowsEditor
      className="w-full max-w-xl"
      label="Phases"
      itemLabel="Phase"
      rows={rows}
      onChange={setRows}
      makeRow={() => makePhase()}
      onDuplicate={(row) => makePhase(`${row.name} copy`, row.size)}
      min={1}
      max={3}
      showErrors
      validate={(row) => ({
        name: row.name.trim() ? undefined : "Give the phase a name.",
        size: /^\d+$/.test(row.size) ? undefined : "Use a whole number.",
      })}
      renderRow={(row, { update, errors }) => (
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
          <div className="grid gap-1.5">
            <Label htmlFor={`${row.id}-name`}>Name</Label>
            <Input
              id={`${row.id}-name`}
              value={row.name}
              aria-invalid={Boolean(errors.name)}
              onChange={(e) => update({ name: e.target.value })}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name}</p>
            ) : null}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${row.id}-size`}>Teams</Label>
            <Input
              id={`${row.id}-size`}
              inputMode="numeric"
              value={row.size}
              aria-invalid={Boolean(errors.size)}
              onChange={(e) => update({ size: e.target.value })}
            />
            {errors.size ? (
              <p className="text-xs text-destructive">{errors.size}</p>
            ) : null}
          </div>
        </div>
      )}
    />
  );
}
