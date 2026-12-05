import { expect, test } from "vitest";

import { itemTextClass } from "@/registry/bases/radix/components/item-list-logic";

test("default is a single truncated line", () => {
  expect(itemTextClass(undefined)).toBe("truncate");
  expect(itemTextClass(false)).toBe("truncate");
});

test("wrap shows the whole text (long failure reasons are not cut)", () => {
  expect(itemTextClass(true)).not.toContain("truncate");
  expect(itemTextClass(true)).toContain("break-words");
});
