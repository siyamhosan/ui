import { expect, test } from "vitest";

import { freshAnnouncement } from "@/registry/bases/radix/components/use-focus-after-removal";

test("the same message twice in a row differs the second time", () => {
  const first = freshAnnouncement("Removed Ana", 1);
  const second = freshAnnouncement("Removed Ana", 2);
  const third = freshAnnouncement("Removed Ana", 3);
  expect(first).not.toBe(second);
  expect(second).not.toBe(third);
  expect(first.trim()).toBe(second.trim());
});
test("nothing to say stays empty", () => {
  expect(freshAnnouncement("", 0)).toBe("");
});
