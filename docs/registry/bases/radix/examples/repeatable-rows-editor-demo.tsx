"use client";

import { useState } from "react";

import { RepeatableRowsEditor } from "@/registry/bases/radix/components/repeatable-rows-editor";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

type Stage = { id: string; name: string; size: string };

let nextId = 3;
const makeStage = (name = "", size = ""): Stage => ({
  id: `stage-${nextId++}`,
  name,
  size,
});

export default function RepeatableRowsEditorDemo() {
  const [rows, setRows] = useState<Stage[]>([
    { id: "stage-1", name: "Draft", size: "12" },
    { id: "stage-2", name: "Review", size: "4" },
  ]);

  return (
    <RepeatableRowsEditor
      className="w-full max-w-xl"
      label="Stages"
      itemLabel="Stage"
      rows={rows}
      onChange={setRows}
      makeRow={() => makeStage()}
      onDuplicate={(row) => makeStage(`${row.name} copy`, row.size)}
      min={1}
      max={3}
      showErrors
      validate={(row) => ({
        name: row.name.trim() ? undefined : "Give the stage a name.",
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
            <Label htmlFor={`${row.id}-size`}>Seats</Label>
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
