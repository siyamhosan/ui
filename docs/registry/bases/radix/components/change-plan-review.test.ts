import { describe, expect, test } from "vitest";

import {
  applyCount,
  planActions,
  type PlanGroup,
  summaryColumns,
  visibleItems,
} from "@/registry/bases/radix/components/change-plan-review-logic";

const item = (id: string) => ({ id, label: id });
const groups: PlanGroup[] = [
  {
    id: "a",
    label: "Applied",
    tone: "success",
    applies: true,
    items: [item("1"), item("2")],
  },
  { id: "s", label: "Skipped", tone: "neutral", items: [item("3")] },
];

describe("planActions", () => {
  test("commit only when ready with changes", () => {
    expect(planActions("ready", groups).canCommit).toBe(true);
    expect(planActions("stale", groups).canCommit).toBe(false);
    expect(planActions("committing", groups).canCommit).toBe(false);
    expect(planActions("ready", [groups[1] as PlanGroup]).canCommit).toBe(
      false,
    );
  });
  test("discard and recalculate follow the state", () => {
    expect(planActions("ready", groups).canDiscard).toBe(true);
    expect(planActions("committed", groups).canDiscard).toBe(false);
    expect(planActions("calculating", groups).canRecalculate).toBe(false);
    expect(planActions("discarded", groups).canRecalculate).toBe(true);
    expect(planActions("committed", groups).canRecalculate).toBe(true);
  });
});

describe("applyCount / visibleItems", () => {
  test("counts only applying groups", () => {
    expect(applyCount(groups)).toBe(2);
  });
  test("limits then expands", () => {
    const rows = Array.from({ length: 8 }, (_, i) => i);
    expect(visibleItems(rows, false)).toEqual({
      shown: [0, 1, 2, 3, 4],
      hidden: 3,
    });
    expect(visibleItems(rows, true).hidden).toBe(0);
    expect(visibleItems([1, 2], false).hidden).toBe(0);
  });
});

describe("summaryColumns", () => {
  test("follows the number of entries", () => {
    expect(summaryColumns(2)).toEqual({
      columns: 3,
      className: "@3xl/strip:grid-cols-2",
    });
    expect(summaryColumns(3)).toEqual({ columns: 3 });
    expect(summaryColumns(5)).toEqual({ columns: 5 });
    expect(summaryColumns(9)).toEqual({ columns: 6 });
  });
});
