"use client";

import { ArchiveIcon, TrashIcon, UserPlusIcon } from "lucide-react";
import { useState } from "react";

import { SelectionToolbar } from "@/registry/bases/radix/components/selection-toolbar";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";

const PROJECTS = [
  { id: "p1", name: "Atlas", budget: 12000 },
  { id: "p2", name: "Beacon", budget: 4500 },
  { id: "p3", name: "Cobalt", budget: 30000 },
  { id: "p4", name: "Drift", budget: 800 },
  { id: "p5", name: "Ember", budget: 9600 },
];

export default function SelectionToolbarDemo() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set(["p1", "p3"]),
  );
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState(PROJECTS);

  const run = (action: () => void) => {
    setBusy(true);
    window.setTimeout(() => {
      action();
      setBusy(false);
    }, 1500);
  };
  const sum = rows
    .filter((r) => selected.has(r.id))
    .reduce((acc, r) => acc + r.budget, 0);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="divide-y divide-edge rounded-lg border border-edge bg-surface text-sm">
        {rows.map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-3 py-2">
            <Checkbox
              aria-label={`Select ${p.name}`}
              checked={selected.has(p.id)}
              onCheckedChange={(checked) => {
                const next = new Set(selected);
                if (checked === true) next.add(p.id);
                else next.delete(p.id);
                setSelected(next);
              }}
            />
            <span className="font-medium">{p.name}</span>
          </li>
        ))}
      </ul>
      <SelectionToolbar
        placement="inline"
        count={selected.size}
        total={rows.length}
        noun="projects"
        meta={`Budget ${sum.toLocaleString("en-US")}`}
        busy={busy}
        maxInline={2}
        onClear={() => setSelected(new Set())}
        actions={[
          {
            id: "archive",
            label: "Archive",
            icon: ArchiveIcon,
            pending: busy,
            onSelect: () =>
              run(() => {
                setRows((r) => r.filter((x) => !selected.has(x.id)));
                setSelected(new Set());
              }),
          },
          {
            id: "assign",
            label: "Assign",
            icon: UserPlusIcon,
            onSelect: () => {},
          },
          {
            id: "delete",
            label: "Delete",
            icon: TrashIcon,
            destructive: true,
            onSelect: () => {},
          },
        ]}
      />
    </div>
  );
}
