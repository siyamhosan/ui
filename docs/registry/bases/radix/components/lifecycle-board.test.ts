import { describe, expect, test } from "vitest";

import {
  groupByColumn,
  nextCardPosition,
  tabStop,
} from "@/registry/bases/radix/components/lifecycle-board-logic";

describe("nextCardPosition", () => {
  const counts = [2, 0, 3];
  test("down/up stay inside the column", () => {
    expect(nextCardPosition("ArrowDown", 0, 0, counts)).toEqual({
      col: 0,
      row: 1,
    });
    expect(nextCardPosition("ArrowDown", 0, 1, counts)).toBeNull();
    expect(nextCardPosition("ArrowUp", 0, 0, counts)).toBeNull();
  });
  test("right skips empty columns and clamps the row", () => {
    expect(nextCardPosition("ArrowRight", 0, 1, counts)).toEqual({
      col: 2,
      row: 1,
    });
    expect(nextCardPosition("ArrowLeft", 2, 2, counts)).toEqual({
      col: 0,
      row: 1,
    });
    expect(nextCardPosition("ArrowRight", 2, 0, counts)).toBeNull();
  });
});

describe("groupByColumn", () => {
  test("keeps empty columns and routes unknown keys to fallback", () => {
    const g = groupByColumn(
      [{ s: "a" }, { s: "zzz" }],
      ["a", "b"],
      (i) => i.s,
      "b",
    );
    expect(g.a).toHaveLength(1);
    expect(g.b).toHaveLength(1);
  });
});

describe("tabStop", () => {
  test("keeps a valid remembered card", () => {
    expect(tabStop({ col: 2, row: 1 }, [2, 0, 3])).toEqual({ col: 2, row: 1 });
  });
  test("clamps a stale row, and falls back when the column emptied", () => {
    expect(tabStop({ col: 2, row: 5 }, [2, 0, 3])).toEqual({ col: 2, row: 2 });
    expect(tabStop({ col: 1, row: 0 }, [0, 0, 3])).toEqual({ col: 2, row: 0 });
    expect(tabStop({ col: 9, row: 0 }, [1])).toEqual({ col: 0, row: 0 });
  });
  test("defaults to the first card, and to 0:0 on an empty board", () => {
    expect(tabStop(null, [0, 4])).toEqual({ col: 1, row: 0 });
    expect(tabStop(null, [0, 0])).toEqual({ col: 0, row: 0 });
  });
});
