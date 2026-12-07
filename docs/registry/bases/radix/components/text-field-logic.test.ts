import { expect, test } from "vitest";

import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";

test("mergeDescribedBy joins, dedupes and drops blanks", () => {
  expect(mergeDescribedBy("a b", undefined, "b c", "")).toBe("a b c");
  expect(mergeDescribedBy(undefined, "")).toBeUndefined();
});
