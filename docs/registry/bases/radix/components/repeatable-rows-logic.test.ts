import { describe, expect, it } from "vitest";

import {
  addRow,
  countCaption,
  countState,
  duplicateRow,
  moveRow,
  removeRow,
  reorderDelta,
  shouldAnimateRows,
  updateRow,
  validateRows,
} from "@/registry/bases/radix/components/repeatable-rows-logic";

const rows = [
  { id: "a", v: "1" },
  { id: "b", v: "" },
  { id: "c", v: "3" },
];

describe("repeatable rows", () => {
  it("respects max on add and min on remove", () => {
    expect(addRow(rows, { id: "d", v: "" }, { max: 3 })).toHaveLength(3);
    expect(addRow(rows, { id: "d", v: "" }, { max: 4 })).toHaveLength(4);
    expect(removeRow(rows, "a", { min: 3 })).toHaveLength(3);
    expect(removeRow(rows, "a", { min: 1 }).map((r) => r.id)).toEqual([
      "b",
      "c",
    ]);
  });
  it("updates by id", () => {
    expect(updateRow(rows, "b", { v: "x" })[1]?.v).toBe("x");
  });
  it("moves and clamps", () => {
    expect(moveRow(rows, "a", 1).map((r) => r.id)).toEqual(["b", "a", "c"]);
    expect(moveRow(rows, "a", -1).map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(moveRow(rows, "c", 5).map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(moveRow(rows, "zz", 1)).toHaveLength(3);
  });
  it("collects errors only for invalid rows", () => {
    const errs = validateRows(rows, (r) => ({
      v: r.v ? undefined : "Required",
    }));
    expect([...errs.keys()]).toEqual(["b"]);
  });
  it("describes counts", () => {
    expect(countState(1, { min: 2 })).toBe("below-min");
    expect(countState(3, { max: 3 })).toBe("at-max");
    expect(countState(2, { min: 1, max: 3 })).toBe("ok");
    expect(countCaption(1, { min: 2 })).toBe("1 row, at least 2 needed");
    expect(countCaption(2, { max: 4 })).toBe("2 of 4 rows");
    expect(countCaption(1, {}, "member")).toBe("1 member");
  });
});

describe("duplicate, reorder keys, animation cut-off", () => {
  it("inserts the copy right after the source and honours max", () => {
    const out = duplicateRow(rows, "a", { id: "a2", v: "1" });
    expect(out.map((r) => r.id)).toEqual(["a", "a2", "b", "c"]);
    expect(
      duplicateRow(rows, "a", { id: "a2", v: "1" }, { max: 3 }),
    ).toHaveLength(3);
    expect(duplicateRow(rows, "zz", { id: "n", v: "" })).toHaveLength(3);
  });
  it("maps Alt+arrows to a delta", () => {
    expect(reorderDelta("ArrowUp", true)).toBe(-1);
    expect(reorderDelta("ArrowDown", true)).toBe(1);
    expect(reorderDelta("ArrowDown", false)).toBe(0);
    expect(reorderDelta("a", true)).toBe(0);
  });
  it("turns FLIP off above 50 rows", () => {
    expect(shouldAnimateRows(50)).toBe(true);
    expect(shouldAnimateRows(51)).toBe(false);
  });
});
