import { describe, expect, test } from "vitest";

import { barPercent } from "@/registry/bases/radix/components/value-bar-logic";

describe("barPercent", () => {
  test("scales and clamps", () => {
    expect(barPercent(5, 10)).toBe(50);
    expect(barPercent(15, 10)).toBe(100);
    expect(barPercent(-1, 10)).toBe(0);
  });
  test("non-positive max is 0", () => {
    expect(barPercent(5, 0)).toBe(0);
    expect(barPercent(5, Number.NaN)).toBe(0);
  });
});
