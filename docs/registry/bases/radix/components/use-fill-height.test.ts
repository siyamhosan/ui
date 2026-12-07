import { describe, expect, test } from "vitest";

import { fillHeight } from "@/registry/bases/radix/components/use-fill-height";

describe("fillHeight", () => {
  test("ends the box at the container's padded bottom", () => {
    expect(
      fillHeight({
        containerHeight: 900,
        offsetTop: 200,
        paddingBottom: 24,
        min: 400,
      }),
    ).toBe(676);
  });
  test("never goes under the minimum", () => {
    expect(
      fillHeight({
        containerHeight: 500,
        offsetTop: 300,
        paddingBottom: 24,
        min: 448,
      }),
    ).toBe(448);
  });
  test("rounds down so the well never scrolls by a fraction", () => {
    expect(
      fillHeight({
        containerHeight: 800.6,
        offsetTop: 100.2,
        paddingBottom: 0,
        min: 0,
      }),
    ).toBe(700);
  });
});
