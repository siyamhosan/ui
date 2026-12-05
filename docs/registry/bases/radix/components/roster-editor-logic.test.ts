import { describe, expect, test } from "vitest";

import {
  duplicateIds,
  insertAt,
  moveItem,
  rosterMeter,
  toggleLead,
} from "@/registry/bases/radix/components/roster-editor-logic";

describe("roster editor logic", () => {
  test("meter states", () => {
    expect(rosterMeter(2, 4, 10).state).toBe("under");
    expect(rosterMeter(2, 4, 10).message).toContain("2 more");
    expect(rosterMeter(6, 4, 10)).toMatchObject({
      state: "ok",
      label: "6 / 4-10",
      percent: 60,
    });
    expect(rosterMeter(10, 4, 10).state).toBe("full");
    expect(rosterMeter(12, 4, 10).state).toBe("over");
    expect(rosterMeter(12, 4, 10).percent).toBe(100);
  });
  test("meter survives a zero maximum", () => {
    expect(rosterMeter(0, 0, 0).percent).toBe(0);
    expect(rosterMeter(1, 0, 0).state).toBe("over");
  });
  test("moveItem clamps and does not mutate", () => {
    const a = ["a", "b", "c"];
    expect(moveItem(a, 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(a, 2, 9)).toEqual(["a", "b", "c"]);
    expect(moveItem(a, 5, 0)).toEqual(a);
    expect(a).toEqual(["a", "b", "c"]);
  });
  test("duplicates flag the later entry", () => {
    expect([
      ...duplicateIds([
        { id: "1", key: "p1" },
        { id: "2", key: "p2" },
        { id: "3", key: "p1" },
      ]),
    ]).toEqual(["3"]);
  });
  test("lead is exclusive and toggles off", () => {
    const m = [{ id: "a", lead: true }, { id: "b" }];
    expect(toggleLead(m, "b").map((x) => x.lead)).toEqual([false, true]);
    expect(toggleLead(m, "a").map((x) => x.lead)).toEqual([false, false]);
  });
  test("insertAt restores position", () => {
    expect(insertAt(["a", "c"], 1, "b")).toEqual(["a", "b", "c"]);
    expect(insertAt(["a"], 9, "b")).toEqual(["a", "b"]);
  });
});
