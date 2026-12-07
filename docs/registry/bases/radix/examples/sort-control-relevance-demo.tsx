"use client";

import { useState } from "react";

import { SortControl } from "@/registry/bases/radix/components/sort-control";
import {
  parseSort,
  serializeSort,
  type SortOption,
} from "@/registry/bases/radix/components/sort-control-logic";

const OPTIONS: SortOption[] = [
  { value: "relevance", label: "Relevance", hideDirection: true },
  { value: "due", label: "Due date", kind: "date", defaultDirection: "asc" },
  { value: "total", label: "Total", kind: "number", defaultDirection: "desc" },
];

const FALLBACK = { key: "relevance", direction: "asc" } as const;

export default function SortControlRelevanceDemo() {
  const [param, setParam] = useState("due:asc");
  const sort = parseSort(param, FALLBACK, OPTIONS);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SortControl
        options={OPTIONS}
        value={sort}
        onChange={(next) => setParam(serializeSort(next))}
        label="Order invoices by"
      />
      <p className="text-xs text-muted-foreground">
        URL value: <code>?sort={param}</code>
      </p>
    </div>
  );
}
