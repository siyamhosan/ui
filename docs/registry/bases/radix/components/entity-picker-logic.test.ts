import { describe, expect, test } from "vitest";

import { mergeOptions } from "@/registry/bases/radix/components/entity-picker-logic";

const o = (value: string) => ({ value, label: value.toUpperCase() });

describe("mergeOptions", () => {
  test("keeps selected options missing from the latest results, once", () => {
    const known = new Map([
      ["a", o("a")],
      ["b", o("b")],
    ]);
    const merged = mergeOptions([o("b"), o("c")], known, ["a", "b"]);
    expect(merged.map((x) => x.value)).toEqual(["a", "b", "c"]);
  });
  test("ignores selected values never seen", () => {
    expect(
      mergeOptions([o("c")], new Map(), ["zzz"]).map((x) => x.value),
    ).toEqual(["c"]);
  });
});

import { mergeOptions as merge2 } from "@/registry/bases/radix/components/entity-picker-logic";

describe("labelFor", () => {
  test("labels an external value before any search returns it", () => {
    const out = merge2([], new Map(), ["t9"], (v) =>
      v === "t9" ? "Team Nine" : undefined,
    );
    expect(out).toEqual([{ value: "t9", label: "Team Nine" }]);
  });
  test("known and result options win over labelFor", () => {
    const known = new Map([["t1", { value: "t1", label: "Known" }]]);
    expect(merge2([], known, ["t1"], () => "Other")[0]?.label).toBe("Known");
  });
});
