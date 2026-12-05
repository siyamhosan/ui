import { describe, expect, test } from "vitest";

import { reasonProgress } from "@/registry/bases/radix/components/reason-field-logic";

describe("reasonProgress", () => {
  test("counts down to the minimum", () => {
    expect(reasonProgress("abc", 10)).toBe("7 more characters needed");
    expect(reasonProgress("123456789", 10)).toBe("1 more character needed");
    expect(reasonProgress("1234567890", 10)).toBe("");
    expect(reasonProgress("", undefined)).toBe("");
  });
});
