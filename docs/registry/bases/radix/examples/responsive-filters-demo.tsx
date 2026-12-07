"use client";

import { useMemo, useState } from "react";

import { FilterSelect } from "@/registry/bases/radix/components/filter-bar";
import { ResponsiveFilters } from "@/registry/bases/radix/components/responsive-filters";
import { Label } from "@/registry/bases/radix/ui/label";
import { Switch } from "@/registry/bases/radix/ui/switch";

type Filters = {
  status: string;
  owner: string;
  attachments: boolean;
};

const DEFAULTS: Filters = { status: "", owner: "", attachments: false };

const PROJECTS = [
  { name: "Atlas", status: "active", owner: "Ana", attachments: true },
  { name: "Beacon", status: "active", owner: "Ben", attachments: false },
  { name: "Cobalt", status: "paused", owner: "Ana", attachments: true },
  { name: "Drift", status: "done", owner: "Cleo", attachments: false },
  { name: "Ember", status: "paused", owner: "Ben", attachments: false },
];

const match = (f: Filters) =>
  PROJECTS.filter(
    (p) =>
      (!f.status || p.status === f.status) &&
      (!f.owner || p.owner === f.owner) &&
      (!f.attachments || p.attachments),
  );

export default function ResponsiveFiltersDemo() {
  const [value, setValue] = useState(DEFAULTS);
  const rows = useMemo(() => match(value), [value]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <ResponsiveFilters
        value={value}
        onChange={setValue}
        defaults={DEFAULTS}
        labels={{
          status: "Status",
          owner: "Owner",
          attachments: "Attachments",
        }}
      >
        {({ draft, setDraft, mode }) => (
          <>
            <FilterSelect
              label="Status"
              allLabel="Any"
              value={draft.status}
              onValueChange={(status) => setDraft({ status })}
              options={[
                { value: "active", label: "Active" },
                { value: "paused", label: "Paused" },
                { value: "done", label: "Done" },
              ]}
            />
            <FilterSelect
              label="Owner"
              allLabel="Anyone"
              value={draft.owner}
              onValueChange={(owner) => setDraft({ owner })}
              options={[
                { value: "Ana", label: "Ana" },
                { value: "Ben", label: "Ben" },
                { value: "Cleo", label: "Cleo" },
              ]}
            />
            <div className="flex items-center gap-2 pb-1.5">
              <Switch
                id={`att-${mode}`}
                checked={draft.attachments}
                onCheckedChange={(attachments) => setDraft({ attachments })}
              />
              <Label htmlFor={`att-${mode}`}>Has attachments</Label>
            </div>
          </>
        )}
      </ResponsiveFilters>
      <ul className="divide-y divide-edge rounded-lg border border-edge bg-surface text-sm">
        {rows.map((p) => (
          <li key={p.name} className="flex justify-between px-3 py-2">
            <span className="font-medium">{p.name}</span>
            <span className="text-muted-foreground">
              {p.status} · {p.owner}
            </span>
          </li>
        ))}
        {rows.length === 0 ? (
          <li className="px-3 py-2 text-muted-foreground">
            No projects match.
          </li>
        ) : null}
      </ul>
    </div>
  );
}
