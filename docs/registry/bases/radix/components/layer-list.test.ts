import { expect, test } from "vitest";

import {
  cleanName,
  dropIndexAt,
  moveId,
  moveToDrop,
  positionAnnouncement,
  stepId,
  tabStopId,
} from "@/registry/bases/radix/components/layer-list-logic";

test("moveId swaps and clamps", () => {
  expect(moveId(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
  expect(moveId(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
  expect(moveId(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  expect(moveId(["a", "b"], "x", 1)).toEqual(["a", "b"]);
});
test("cleanName", () => {
  expect(cleanName("  New ", "Old")).toBe("New");
  expect(cleanName(" ", "Old")).toBeNull();
  expect(cleanName("Old", "Old")).toBeNull();
});
test("stepId", () => {
  expect(stepId(["a", "b"], "a", 1)).toBe("b");
  expect(stepId(["a", "b"], "b", 1)).toBe("b");
  expect(stepId(["a", "b"], null, 1)).toBe("a");
  expect(stepId([], "a", 1)).toBeNull();
});
test("tabStopId: exactly one row is tabbable, even when the selection is not in the list", () => {
  expect(tabStopId(["a", "b"], "b")).toBe("b");
  expect(tabStopId(["a", "b"], null)).toBe("a");
  expect(tabStopId(["a", "b"], "gone")).toBe("a");
  expect(tabStopId([], "x")).toBeNull();
});

test("drag: the drop slot comes from row midpoints, not the element under the pointer", () => {
  // Rows of 40 px from y=0: midpoints 20, 60, 100.
  const mids = [20, 60, 100];
  expect(dropIndexAt(mids, -5)).toBe(0);
  expect(dropIndexAt(mids, 25)).toBe(1);
  expect(dropIndexAt(mids, 61)).toBe(2);
  expect(dropIndexAt(mids, 500)).toBe(3);
});
test("drag: one move on release, to the slot (before the row at that index)", () => {
  const ids = ["a", "b", "c", "d"];
  expect(moveToDrop(ids, "a", 3)).toEqual(["b", "c", "a", "d"]);
  expect(moveToDrop(ids, "a", 4)).toEqual(["b", "c", "d", "a"]);
  expect(moveToDrop(ids, "d", 0)).toEqual(["d", "a", "b", "c"]);
  // Dropping on its own slot (before or after itself) changes nothing.
  expect(moveToDrop(ids, "b", 1)).toEqual(ids);
  expect(moveToDrop(ids, "b", 2)).toEqual(ids);
  expect(moveToDrop(ids, "x", 0)).toEqual(ids);
});
test("announcement names the row and its new position", () => {
  expect(positionAnnouncement("Standings", ["a", "b", "c"], "b")).toBe(
    "Standings moved to position 2 of 3.",
  );
});
