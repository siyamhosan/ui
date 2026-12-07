"use client";

import { useMemo, useState } from "react";

import { SortControl } from "@/registry/bases/radix/components/sort-control";
import {
  compareBy,
  type SortOption,
  type SortValue,
} from "@/registry/bases/radix/components/sort-control-logic";

type Project = { name: string; updated: string; budget: number };

const PROJECTS: Project[] = [
  { name: "Atlas", updated: "2025-03-02", budget: 12000 },
  { name: "Beacon", updated: "2025-01-18", budget: 4500 },
  { name: "Cobalt", updated: "2025-02-11", budget: 30000 },
  { name: "Drift", updated: "2025-03-20", budget: 800 },
  { name: "Ember", updated: "2024-12-05", budget: 9600 },
];

const OPTIONS: SortOption[] = [
  { value: "name", label: "Name", kind: "text" },
  {
    value: "updated",
    label: "Last updated",
    kind: "date",
    defaultDirection: "desc",
  },
  { value: "budget", label: "Budget", kind: "number" },
];

export default function SortControlDemo() {
  const [sort, setSort] = useState<SortValue>({
    key: "name",
    direction: "asc",
  });
  const kind = OPTIONS.find((o) => o.value === sort.key)?.kind ?? "text";
  const rows = useMemo(() => {
    const cmp = compareBy(kind, sort.direction);
    return [...PROJECTS].sort((a, b) =>
      cmp(a[sort.key as keyof Project], b[sort.key as keyof Project]),
    );
  }, [kind, sort]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SortControl options={OPTIONS} value={sort} onChange={setSort} />
      <ul className="divide-y divide-edge rounded-lg border border-edge bg-surface text-sm">
        {rows.map((p) => (
          <li
            key={p.name}
            className="flex items-center justify-between px-3 py-2"
          >
            <span className="font-medium">{p.name}</span>
            <span className="text-muted-foreground tabular-nums">
              {p.updated} · {p.budget.toLocaleString("en-US")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
