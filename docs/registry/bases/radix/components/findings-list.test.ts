import { describe, expect, test } from "vitest";

import {
  countBySeverity,
  orderFindings,
  sortFindings,
  summarizeFindings,
} from "@/registry/bases/radix/components/findings-list-logic";

const items = [
  { id: 1, severity: "info" as const },
  { id: 2, severity: "error" as const },
  { id: 3, severity: "warning" as const },
  { id: 4, severity: "error" as const },
];

describe("findings", () => {
  test("sorts by severity, stable", () => {
    expect(sortFindings(items).map((i) => i.id)).toEqual([2, 4, 3, 1]);
  });
  test("sort false keeps the caller's order", () => {
    expect(orderFindings(items, false).map((i) => i.id)).toEqual([1, 2, 3, 4]);
    expect(orderFindings(items).map((i) => i.id)).toEqual([2, 4, 3, 1]);
  });
  test("summary pluralises and skips zeros", () => {
    expect(summarizeFindings(countBySeverity(items))).toBe(
      "2 errors, 1 warning, 1 note",
    );
    expect(summarizeFindings(countBySeverity([]))).toBe("");
  });
});
