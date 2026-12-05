import { describe, expect, test } from "vitest";

import {
  countRows,
  filterRows,
  importBlocker,
} from "@/registry/bases/radix/components/import-review-logic";

const rows = [
  { id: "1", status: "ok" as const },
  { id: "2", status: "error" as const },
  { id: "3", status: "warning" as const },
  { id: "4", status: "error" as const },
  { id: "5", status: "skipped" as const },
];

describe("import review logic", () => {
  test("counts by status", () => {
    expect(countRows(rows)).toEqual({
      all: 5,
      ok: 1,
      warning: 1,
      error: 2,
      skipped: 1,
    });
  });
  test("filters", () => {
    expect(filterRows(rows, "error").map((r) => r.id)).toEqual(["2", "4"]);
    expect(filterRows(rows, "all")).toHaveLength(5);
  });
  test("blocker", () => {
    expect(importBlocker(countRows(rows))).toContain("2 rows have errors");
    expect(importBlocker(countRows([]))).toBe("No rows to import.");
    expect(
      importBlocker(countRows(rows.filter((r) => r.status === "ok"))),
    ).toBeNull();
  });
});
