"use client";

import { useState } from "react";

import {
  type ActiveFilter,
  ActiveFilters,
  FilterBar,
  FilterMultiSelect,
  FilterSearch,
  FilterSelect,
} from "@/registry/bases/radix/components/filter-bar";
import { Button } from "@/registry/bases/radix/ui/button";

const STATUS = [
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

const TYPES = [
  { value: "web", label: "Web" },
  { value: "mobile", label: "Mobile" },
  { value: "api", label: "API" },
];

const REQUESTS = [
  { id: "1", name: "Billing portal", type: "web", status: "approved" },
  { id: "2", name: "Driver app", type: "mobile", status: "pending" },
  { id: "3", name: "Docs site", type: "web", status: "approved" },
  { id: "4", name: "Orders API", type: "api", status: "rejected" },
  { id: "5", name: "Field app", type: "mobile", status: "approved" },
];

const label = (options: typeof STATUS, value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

export default function FilterBarDemo() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [types, setTypes] = useState<string[]>([]);

  const rows = REQUESTS.filter(
    (row) =>
      row.name.toLowerCase().includes(q.toLowerCase()) &&
      (!status || row.status === status) &&
      (types.length === 0 || types.includes(row.type)),
  );

  const chips: ActiveFilter[] = [
    ...(q ? [{ key: "q", label: "Search", value: q }] : []),
    ...(status
      ? [{ key: "status", label: "Status", value: label(STATUS, status) }]
      : []),
    ...types.map((type) => ({
      key: `type:${type}`,
      label: "Type",
      value: label(TYPES, type),
    })),
  ];

  const remove = (key: string) => {
    if (key === "q") setQ("");
    else if (key === "status") setStatus("");
    else setTypes(types.filter((type) => `type:${type}` !== key));
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <FilterBar>
        <FilterSearch
          value={q}
          onValueChange={setQ}
          placeholder="Search projects"
        />
        <FilterSelect
          label="Status"
          value={status}
          onValueChange={setStatus}
          options={STATUS}
          allLabel="All statuses"
        />
        <FilterMultiSelect
          label="Type"
          value={types}
          onValueChange={setTypes}
          options={TYPES}
        />
      </FilterBar>
      <ActiveFilters
        filters={chips}
        onRemove={remove}
        onClearAll={() => {
          setQ("");
          setStatus("");
          setTypes([]);
        }}
        resultCount={rows.length}
        resultLabel="requests"
        actions={
          <Button variant="outline" size="xs">
            Save view
          </Button>
        }
      />
      <ul className="divide-y rounded-lg border text-sm">
        {rows.length === 0 ? (
          <li className="p-3 text-muted-foreground">No requests match.</li>
        ) : (
          rows.map((row) => (
            <li key={row.id} className="flex justify-between gap-2 px-3 py-2">
              <span className="font-medium">{row.name}</span>
              <span className="text-muted-foreground">
                {label(TYPES, row.type)} · {label(STATUS, row.status)}
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
