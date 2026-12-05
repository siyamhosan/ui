import { expect, test } from "vitest";

import { rovingTabStop } from "@/registry/bases/radix/components/data-table-logic";

test("the open row holds the Tab stop when it is on the page", () => {
  expect(rovingTabStop("b", ["a", "b", "c"])).toBe("b");
});

test("else the first row does; an empty page has none", () => {
  expect(rovingTabStop(null, ["a", "b"])).toBe("a");
  expect(rovingTabStop("gone", ["a", "b"])).toBe("a");
  expect(rovingTabStop(null, [])).toBeUndefined();
});
