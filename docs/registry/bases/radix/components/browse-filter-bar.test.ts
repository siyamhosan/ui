import { describe, expect, test } from "vitest";

import {
  activeChips,
  advancedActiveCount,
  type BrowseFilterDef,
  emptyValue,
} from "@/registry/bases/radix/components/browse-filter-logic";

const defs: BrowseFilterDef[] = [
  {
    name: "status",
    label: "Status",
    options: [{ value: "a", label: "Active" }],
  },
  {
    name: "region",
    label: "Region",
    type: "multi",
    advanced: true,
    options: [
      { value: "eu", label: "Europe" },
      { value: "na", label: "North America" },
    ],
  },
];

describe("browse filters", () => {
  test("chips use option labels and skip empty values", () => {
    expect(
      activeChips(defs, { status: "a", region: ["eu", "na"] }).map(
        (c) => c.value,
      ),
    ).toEqual(["Active", "Europe, North America"]);
    expect(activeChips(defs, { status: "", region: [] })).toEqual([]);
  });
  test("advanced count and empty values", () => {
    expect(advancedActiveCount(defs, { region: ["eu"] })).toBe(1);
    expect(advancedActiveCount(defs, { status: "a" })).toBe(0);
    expect(emptyValue(defs[1] as BrowseFilterDef)).toEqual([]);
    expect(emptyValue(defs[0] as BrowseFilterDef)).toBe("");
  });
});

describe("render filters", () => {
  const range: BrowseFilterDef = {
    name: "created",
    label: "Created",
    render: () => null,
    formatValue: (v) => v.replace("..", " to "),
  };
  const text: BrowseFilterDef = {
    name: "owner",
    label: "Owner",
    render: () => null,
  };
  test("chip uses formatValue, else the raw value", () => {
    expect(
      activeChips([range, text], {
        created: "2024-01-01..2024-02-01",
        owner: "ana",
      }).map((c) => c.value),
    ).toEqual(["2024-01-01 to 2024-02-01", "ana"]);
  });
  test("an empty render value gives no chip and counts as empty", () => {
    expect(activeChips([range], { created: "" })).toEqual([]);
    expect(emptyValue(range)).toBe("");
  });
  test("advanced render filters count", () => {
    expect(
      advancedActiveCount([{ ...range, advanced: true }], { created: "x..y" }),
    ).toBe(1);
  });
});
