"use client";

import { useState } from "react";

import type { FixGridField } from "@/registry/bases/radix/components/import-fix-grid";

import {
  ImportFixPagedGrid,
  type PagedFixRow,
} from "@/registry/bases/radix/components/import-fix-paged-grid";

type View = "look" | "error" | "warning" | "all";
type Values = Record<string, string>;

const FIELDS: FixGridField[] = [
  { key: "team", label: "Team", editable: true },
  { key: "email", label: "Contact email", editable: true },
  { key: "tag", label: "Tag", editable: true, className: "w-16" },
];

const TOTAL = 2400;
const PAGE_SIZE = 5;

function fileValues(n: number): Values {
  return {
    team: `Team ${n}`,
    email: n % 97 === 0 ? "" : `cap${n}@club.example`,
    tag: n % 41 === 0 ? "" : `T${n % 100}`,
  };
}

function statusOf(values: Values) {
  if (!values.email?.includes("@")) return "error";
  if (!values.tag) return "warning";
  return "ok";
}

function makeRow(n: number, values: Values, skipped: boolean): PagedFixRow {
  const status = skipped ? "skipped" : statusOf(values);
  return {
    id: `p${n}`,
    n,
    status,
    values,
    messages:
      status === "error"
        ? ["Add a contact email, or skip this row."]
        : status === "warning"
          ? ["No tag. The team gets one from its name."]
          : undefined,
    fieldIssues:
      status === "error"
        ? { email: "error" }
        : status === "warning"
          ? { tag: "warning" }
          : undefined,
    outcome:
      status === "skipped"
        ? "Skipped"
        : status === "error"
          ? "Left out"
          : "New team",
  };
}

export default function ImportFixPagedGridDemo() {
  const [view, setView] = useState<View>("look");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [edits, setEdits] = useState<Record<number, Values>>({});
  const [skipped, setSkipped] = useState<ReadonlySet<number>>(new Set());

  const all = Array.from({ length: TOTAL }, (_, i) => {
    const n = i + 1;
    return makeRow(n, edits[n] ?? fileValues(n), skipped.has(n));
  });
  const errors = all.filter((r) => r.status === "error").length;
  const warnings = all.filter((r) => r.status === "warning").length;
  const matching = all.filter(
    (r) =>
      (view === "all" ||
        r.status === view ||
        (view === "look" &&
          (r.status === "error" || r.status === "warning"))) &&
      (!search ||
        (r.values.team ?? "").toLowerCase().includes(search.toLowerCase())),
  );
  const current = Math.min(
    page,
    Math.max(1, Math.ceil(matching.length / PAGE_SIZE)),
  );
  const rows = matching.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const toggleSkip = (id: string, on: boolean) =>
    setSkipped((s) => {
      const next = new Set(s);
      const n = Number(id.slice(1));
      if (on) next.add(n);
      else next.delete(n);
      return next;
    });

  return (
    <div className="w-full">
      <ImportFixPagedGrid<View>
        rows={rows}
        fields={FIELDS}
        views={[
          { value: "look", label: "Needs a look", count: errors + warnings },
          { value: "error", label: "Errors", count: errors },
          { value: "warning", label: "Heads-up", count: warnings },
          { value: "all", label: "All", count: TOTAL },
        ]}
        view={view}
        onViewChange={(v) => {
          setView(v);
          setPage(1);
        }}
        search={search}
        onSearchChange={(q) => {
          setSearch(q);
          setPage(1);
        }}
        searchPlaceholder="Find a team"
        total={matching.length}
        page={current}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        verdict={
          errors > 0
            ? `${errors} ${errors === 1 ? "row has" : "rows have"} errors. Fix or skip them to import.`
            : `${TOTAL - skipped.size} rows will be imported.`
        }
        blocked={errors > 0}
        onEdit={(id, key, value) => {
          const n = Number(id.slice(1));
          setEdits((e) => ({
            ...e,
            [n]: { ...(e[n] ?? fileValues(n)), [key]: value },
          }));
        }}
        onSkip={(id) => toggleSkip(id, true)}
        onRestore={(id) => toggleSkip(id, false)}
        onClearFilters={() => {
          setView("all");
          setSearch("");
          setPage(1);
        }}
      />
    </div>
  );
}
