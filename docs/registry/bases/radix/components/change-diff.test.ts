import { describe, expect, test } from "vitest";

import {
  diffCounts,
  diffRecords,
  formatDiffValue,
} from "@/registry/bases/radix/components/change-diff-logic";

describe("diffRecords", () => {
  test("classifies added, removed, changed, unchanged", () => {
    const d = diffRecords({ a: 1, b: 2, c: 3 }, { a: 1, b: 5, d: 4 });
    expect(d.map((e) => [e.path, e.kind])).toEqual([
      ["a", "unchanged"],
      ["b", "changed"],
      ["c", "removed"],
      ["d", "added"],
    ]);
  });
  test("flattens nested objects to dotted paths", () => {
    const d = diffRecords(
      { address: { city: "A" } },
      { address: { city: "B" } },
    );
    expect(d).toEqual([
      { path: "address.city", kind: "changed", before: "A", after: "B" },
    ]);
  });
  test("create and delete", () => {
    expect(diffRecords(undefined, { x: 1 })[0]?.kind).toBe("added");
    expect(diffRecords({ x: 1 }, undefined)[0]?.kind).toBe("removed");
    expect(diffRecords(undefined, undefined)).toEqual([]);
  });
  test("arrays compare by content, null is a value", () => {
    expect(diffRecords({ t: [1, 2] }, { t: [1, 2] })[0]?.kind).toBe(
      "unchanged",
    );
    expect(diffRecords({ t: null }, { t: 0 })[0]?.kind).toBe("changed");
  });
  test("deep objects past the depth cap compare as one value", () => {
    const d = diffRecords(
      { a: { b: { c: { d: 1 } } } },
      { a: { b: { c: { d: 2 } } } },
    );
    expect(d[0]?.path).toBe("a.b.c");
  });
});

describe("diffCounts / formatDiffValue", () => {
  test("counts", () => {
    expect(diffCounts(diffRecords({ a: 1 }, { a: 2, b: 1 }))).toEqual({
      added: 1,
      removed: 0,
      changed: 1,
      unchanged: 0,
    });
  });
  test("formats", () => {
    expect(formatDiffValue(undefined)).toBe("—");
    expect(formatDiffValue(null)).toBe("null");
    expect(formatDiffValue("")).toBe("(empty)");
    expect(formatDiffValue({ a: 1 })).toBe('{"a":1}');
    expect(formatDiffValue(false)).toBe("false");
  });
});
