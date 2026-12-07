import { expect, test } from "vitest";

import { focusIndexAfterRemoval } from "@/registry/bases/radix/components/focus-after-removal-logic";

test("next row takes the slot", () => {
  expect(focusIndexAfterRemoval(0, 3)).toBe(0);
  expect(focusIndexAfterRemoval(1, 3)).toBe(1);
});
test("last row falls back to the previous", () => {
  expect(focusIndexAfterRemoval(2, 3)).toBe(1);
});
test("only row, or bad index, falls back to the container", () => {
  expect(focusIndexAfterRemoval(0, 1)).toBeNull();
  expect(focusIndexAfterRemoval(5, 3)).toBeNull();
  expect(focusIndexAfterRemoval(-1, 3)).toBeNull();
});
