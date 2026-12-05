import { describe, expect, test } from "vitest";

import {
  gridSummary,
  setAllItems,
  toggleItem,
} from "@/registry/bases/radix/components/switch-grid-logic";

const items = [
  { value: "a", label: "A" },
  { value: "b", label: "B", disabled: true },
  { value: "c", label: "C" },
];
describe("switch-grid-logic", () => {
  test("toggleItem is idempotent", () => {
    expect(toggleItem(["a"], "a", true)).toEqual(["a"]);
    expect(toggleItem(["a"], "c", true)).toEqual(["a", "c"]);
    expect(toggleItem(["a"], "a", false)).toEqual([]);
  });
  test("setAllItems leaves disabled items alone", () => {
    expect(setAllItems(items, ["b"], true)).toEqual(["b", "a", "c"]);
    expect(setAllItems(items, ["a", "b", "c"], false)).toEqual(["b"]);
  });
  test("summary", () => {
    expect(gridSummary(items, ["a", "z"]).text).toBe("1 of 3 on");
  });
});

import {
  effectiveValue,
  setAllItems as setAll2,
  gridSummary as summary2,
  toggleItem as toggle2,
} from "@/registry/bases/radix/components/switch-grid-logic";

describe("emptyMeansAll", () => {
  const enabled = items.filter((i) => !i.disabled);
  test("empty value reads as every enabled item on", () => {
    expect(effectiveValue(items, [], true)).toEqual(["a", "c"]);
    expect(effectiveValue(items, [], false)).toEqual([]);
    expect(summary2(items, [], true).text).toBe("2 of 3 on");
  });
  test("turning one off from the all state keeps the rest", () => {
    expect(toggle2(effectiveValue(items, [], true), "a", false)).toEqual(["c"]);
  });
  test("all enabled on normalises back to empty", () => {
    expect(setAll2(items, [], true, true)).toEqual([]);
    expect(enabled.length).toBe(2);
  });
});
