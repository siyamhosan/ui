import { describe, expect, test } from "vitest";

import {
  isAllSelected,
  summarizeSelection,
  toggleAll,
} from "@/registry/bases/radix/components/combobox-logic";

const opts = [
  { value: "eu", label: "Europe" },
  { value: "na", label: "North America" },
  { value: "sa", label: "South America" },
  { value: "apac", label: "APAC", disabled: true },
];

describe("multi-select all", () => {
  test("toggleAll selects every enabled option", () => {
    expect(toggleAll(opts, [])).toEqual(["eu", "na", "sa"]);
  });
  test("toggleAll again clears", () => {
    expect(toggleAll(opts, ["eu", "na", "sa"])).toEqual([]);
  });
  test("partial selection completes", () => {
    expect(toggleAll(opts, ["na"])).toEqual(["na", "eu", "sa"]);
  });
  test("all selected summarizes as all, never empty", () => {
    expect(isAllSelected(opts, ["eu", "na", "sa"])).toBe(true);
    expect(summarizeSelection(opts, ["eu", "na", "sa"], 3)).toEqual({
      kind: "all",
      count: 3,
    });
  });
  test("unknown values still render", () => {
    const s = summarizeSelection(opts, ["zz"], 3);
    expect(s.kind).toBe("chips");
    if (s.kind === "chips") expect(s.chips[0]?.label).toBe("zz");
  });
  test("overflow", () => {
    const s = summarizeSelection(opts, ["eu", "na"], 1);
    expect(s).toMatchObject({ kind: "chips", overflow: 1 });
  });
  test("empty", () => {
    expect(summarizeSelection(opts, [], 3)).toEqual({ kind: "empty" });
  });
});

import {
  addCreated,
  creatableText,
} from "@/registry/bases/radix/components/combobox-logic";

describe("creatable", () => {
  test("offers the trimmed text when nothing matches", () => {
    expect(creatableText(opts, "  Oceania ", [])).toBe("Oceania");
  });
  test("no offer for blank, label match (any case), value match or already chosen", () => {
    expect(creatableText(opts, "   ", [])).toBeNull();
    expect(creatableText(opts, "europe", [])).toBeNull();
    expect(creatableText(opts, "na", [])).toBeNull();
    expect(creatableText(opts, "Oceania", ["Oceania"])).toBeNull();
  });
  test("addCreated replaces in single mode, appends in multi mode", () => {
    expect(addCreated(["eu"], "Oceania", false)).toEqual(["Oceania"]);
    expect(addCreated(["eu"], "Oceania", true)).toEqual(["eu", "Oceania"]);
  });
});
