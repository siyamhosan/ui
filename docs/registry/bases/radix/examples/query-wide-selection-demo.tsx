"use client";

import { useState } from "react";

import {
  isSelected,
  pageCheckState,
  type QuerySelection,
  QueryWideSelectionBar,
  selectionCount,
  setPage,
  toggleId,
} from "@/registry/bases/radix/components/query-wide-selection";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";

const TOTAL = 248;

const rows = [
  { id: "r1", name: "Harbor Logistics", status: "Awaiting review" },
  { id: "r2", name: "Bravo Supply", status: "Awaiting review" },
  { id: "r3", name: "Echo Labs", status: "Awaiting review" },
  { id: "r4", name: "Fieldstone Ltd", status: "Awaiting review" },
  { id: "r5", name: "Night Shift Co", status: "Awaiting review" },
];

const pageIds = rows.map((row) => row.id);

export default function QueryWideSelectionDemo() {
  const [selection, setSelection] = useState<QuerySelection>({
    mode: "ids",
    ids: pageIds,
  });

  return (
    <div className="grid w-full max-w-xl gap-3">
      <QueryWideSelectionBar
        selection={selection}
        onChange={setSelection}
        pageIds={pageIds}
        total={TOTAL}
        label="customers"
        meta="3 already approved will be skipped."
      />
      <div className="rounded-lg border border-edge bg-surface text-sm">
        <label className="flex items-center gap-3 border-b border-edge px-3 py-2 font-medium">
          <Checkbox
            aria-label="Select this page"
            checked={pageCheckState(selection, pageIds)}
            onCheckedChange={(checked) =>
              setSelection(setPage(selection, pageIds, checked === true))
            }
          />
          {selectionCount(selection, TOTAL)} selected
        </label>
        {rows.map((row) => (
          <label
            key={row.id}
            className="flex items-center gap-3 border-b border-edge px-3 py-2 last:border-b-0"
          >
            <Checkbox
              aria-label={`Select ${row.name}`}
              checked={isSelected(selection, row.id)}
              onCheckedChange={() => setSelection(toggleId(selection, row.id))}
            />
            <span className="flex-1">{row.name}</span>
            <span className="text-muted-foreground">{row.status}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
