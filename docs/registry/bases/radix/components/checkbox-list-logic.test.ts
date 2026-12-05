import { describe, expect, test } from "vitest";

import { sameIds } from "@/registry/bases/radix/components/checkbox-list-logic";

describe("sameIds", () => {
  test("ignores order, not membership", () => {
    expect(sameIds(["a", "b"], ["b", "a"])).toBe(true);
    expect(sameIds(["a"], ["a", "b"])).toBe(false);
    expect(sameIds(["a", "b"], ["a", "c"])).toBe(false);
  });
});
