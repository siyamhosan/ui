"use client";

import { useState } from "react";

import type { ImportFilter } from "@/registry/bases/radix/components/import-review-logic";

import {
  type FixGridField,
  type FixGridRow,
  ImportFixGrid,
} from "@/registry/bases/radix/components/import-fix-grid";

const FIELDS: FixGridField[] = [
  { key: "team", label: "Team", editable: true },
  { key: "email", label: "Contact email", editable: true },
  { key: "tag", label: "Tag", editable: true, className: "w-16" },
];

function check(row: FixGridRow): FixGridRow {
  if (row.status === "skipped") return row;
  const { email = "", tag = "" } = row.values;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return {
      ...row,
      status: "error",
      messages: ["Contact email is not an email address."],
      fieldIssues: { email: "error" },
      outcome: "Not imported",
    };
  if (!tag)
    return {
      ...row,
      status: "warning",
      messages: ["No tag. The team gets one from its name."],
      fieldIssues: { tag: "warning" },
      outcome: "New team",
    };
  return {
    ...row,
    status: "ok",
    messages: undefined,
    fieldIssues: undefined,
    outcome: "New team",
  };
}

const ROWS: FixGridRow[] = [
  { team: "Red Wolves", email: "cap@wolves.example", tag: "RW" },
  { team: "Night Owls", email: "lead@owls.example", tag: "" },
  { team: "Sky Divers", email: "not-an-email", tag: "SD" },
].map((values, i) => check({ id: `r${i + 1}`, status: "ok", values }));

ROWS.push({
  id: "r4",
  status: "skipped",
  values: { team: "Old Guard", email: "og@guard.example", tag: "OG" },
  messages: ["You skipped this row."],
  outcome: "Skipped",
});

export default function ImportFixGridDemo() {
  const [rows, setRows] = useState(ROWS);
  const [filter, setFilter] = useState<ImportFilter>("all");

  const skip = (ids: string[]) =>
    setRows((rs) =>
      rs.map((r) =>
        ids.includes(r.id)
          ? {
              ...r,
              status: "skipped",
              messages: ["You skipped this row."],
              fieldIssues: undefined,
              outcome: "Skipped",
            }
          : r,
      ),
    );

  return (
    <div className="w-full">
      <ImportFixGrid
        rows={rows}
        fields={FIELDS}
        filter={filter}
        onFilterChange={setFilter}
        onEdit={(id, key, value) =>
          setRows((rs) =>
            rs.map((r) =>
              r.id === id
                ? check({ ...r, values: { ...r.values, [key]: value } })
                : r,
            ),
          )
        }
        onSkip={(id) => skip([id])}
        onSkipMany={skip}
        onRestore={(id) =>
          setRows((rs) =>
            rs.map((r) => (r.id === id ? check({ ...r, status: "ok" }) : r)),
          )
        }
      />
    </div>
  );
}
