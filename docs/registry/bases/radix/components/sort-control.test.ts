import { describe, expect, it } from "vitest";

import {
  announce,
  changeKey,
  compareBy,
  directionLabels,
  parseSort,
  serializeSort,
  type SortOption,
  toggleDirection,
  toggleLabel,
} from "@/registry/bases/radix/components/sort-control-logic";

const options: SortOption[] = [
  { value: "name", label: "Name", kind: "text" },
  {
    value: "updated",
    label: "Last updated",
    kind: "date",
    defaultDirection: "desc",
  },
  { value: "relevance", label: "Relevance", hideDirection: true },
];

describe("directionLabels", () => {
  it("returns labels per kind", () => {
    expect(directionLabels("text")).toEqual(["A to Z", "Z to A"]);
    expect(directionLabels("number")).toEqual(["Low to high", "High to low"]);
    expect(directionLabels("date")).toEqual(["Oldest first", "Newest first"]);
    expect(directionLabels()).toEqual(["A to Z", "Z to A"]);
  });
});

describe("toggleDirection", () => {
  it("flips", () => {
    expect(toggleDirection("asc")).toBe("desc");
    expect(toggleDirection("desc")).toBe("asc");
  });
});

describe("changeKey", () => {
  it("applies the default direction", () => {
    expect(
      changeKey({ key: "name", direction: "asc" }, "updated", options),
    ).toEqual({
      key: "updated",
      direction: "desc",
    });
  });

  it("keeps the direction when the option has none", () => {
    expect(
      changeKey({ key: "updated", direction: "desc" }, "name", options),
    ).toEqual({
      key: "name",
      direction: "desc",
    });
  });
});

describe("announce", () => {
  it("names the option and direction", () => {
    expect(announce({ key: "name", direction: "asc" }, options)).toBe(
      "Sorted by Name, A to Z",
    );
    expect(announce({ key: "updated", direction: "desc" }, options)).toBe(
      "Sorted by Last updated, Newest first",
    );
  });

  it("omits the direction when hidden", () => {
    expect(announce({ key: "relevance", direction: "asc" }, options)).toBe(
      "Sorted by Relevance",
    );
  });

  it("falls back to the first option for an unknown key", () => {
    expect(announce({ key: "nope", direction: "desc" }, options)).toBe(
      "Sorted by Name, Z to A",
    );
  });
});

describe("toggleLabel", () => {
  it("describes the state and the switch", () => {
    expect(toggleLabel({ key: "name", direction: "asc" }, options)).toBe(
      "Sort direction: ascending, A to Z. Switch to descending.",
    );
  });
});

describe("compareBy", () => {
  it("sorts numbers numerically", () => {
    expect([10, 9, 100].sort(compareBy("number", "asc"))).toEqual([9, 10, 100]);
    expect([10, 9, 100].sort(compareBy("number", "desc"))).toEqual([
      100, 10, 9,
    ]);
  });

  it("sorts text with numeric collation and ignores case", () => {
    expect(
      ["item 10", "Item 2", "item 1"].sort(compareBy("text", "asc")),
    ).toEqual(["item 1", "Item 2", "item 10"]);
  });

  it("sorts dates by time", () => {
    const sorted = ["2024-03-01", "2023-01-01", "2024-01-01"].sort(
      compareBy("date", "desc"),
    );
    expect(sorted).toEqual(["2024-03-01", "2024-01-01", "2023-01-01"]);
  });

  it("puts missing values last in both directions", () => {
    const input = [null, 3, undefined, 1];
    expect(input.sort(compareBy("number", "asc"))).toEqual([
      1,
      3,
      null,
      undefined,
    ]);
    expect([null, 3, undefined, 1].sort(compareBy("number", "desc"))).toEqual([
      3,
      1,
      null,
      undefined,
    ]);
    expect(["b", null, "a"].sort(compareBy("text", "desc"))).toEqual([
      "b",
      "a",
      null,
    ]);
  });

  it("treats invalid dates as missing", () => {
    expect(["nope", "2024-01-01"].sort(compareBy("date", "asc"))).toEqual([
      "2024-01-01",
      "nope",
    ]);
  });

  it("is stable for equal values", () => {
    const rows = [
      { id: 1, v: 1 },
      { id: 2, v: 1 },
      { id: 3, v: 1 },
    ];
    const cmp = compareBy("number", "asc");
    expect(rows.sort((a, b) => cmp(a.v, b.v)).map((r) => r.id)).toEqual([
      1, 2, 3,
    ]);
  });
});

describe("parseSort and serializeSort", () => {
  const fallback = { key: "name", direction: "asc" as const };

  it("round trips", () => {
    const value = { key: "updated", direction: "desc" as const };
    expect(parseSort(serializeSort(value), fallback)).toEqual(value);
  });

  it("falls back on invalid input", () => {
    expect(parseSort("", fallback)).toEqual(fallback);
    expect(parseSort(null, fallback)).toEqual(fallback);
    expect(parseSort("name:sideways", fallback)).toEqual(fallback);
    expect(parseSort(":asc", fallback)).toEqual(fallback);
  });

  it("rejects keys that are not options", () => {
    expect(parseSort("nope:asc", fallback, options)).toEqual(fallback);
    expect(parseSort("updated:asc", fallback, options)).toEqual({
      key: "updated",
      direction: "asc",
    });
  });

  it("accepts a bare key with the fallback direction", () => {
    expect(parseSort("updated", { key: "name", direction: "desc" })).toEqual({
      key: "updated",
      direction: "desc",
    });
  });
});
