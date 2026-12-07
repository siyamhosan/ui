import { describe, expect, test } from "vitest";

import { pagerState } from "@/registry/bases/radix/components/item-pager-logic";

describe("pagerState", () => {
  test("first, middle, last", () => {
    expect(pagerState(0, 3)).toEqual({
      hasPrev: false,
      hasNext: true,
      position: 1,
    });
    expect(pagerState(1, 3)).toEqual({
      hasPrev: true,
      hasNext: true,
      position: 2,
    });
    expect(pagerState(2, 3)).toEqual({
      hasPrev: true,
      hasNext: false,
      position: 3,
    });
  });
  test("clamps out-of-range index", () => {
    expect(pagerState(9, 3).position).toBe(3);
    expect(pagerState(-4, 3).position).toBe(1);
  });
  test("empty", () => {
    expect(pagerState(0, 0)).toEqual({
      hasPrev: false,
      hasNext: false,
      position: 0,
    });
  });
});
