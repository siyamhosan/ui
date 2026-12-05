import { expect, test } from "vitest";

import { truncateClass } from "@/registry/bases/radix/components/hint";

test("truncateClass clamps by line count", () => {
  expect(truncateClass()).toBe("truncate");
  expect(truncateClass(2)).toContain("line-clamp-2");
  expect(truncateClass(3)).toContain("line-clamp-3");
});
