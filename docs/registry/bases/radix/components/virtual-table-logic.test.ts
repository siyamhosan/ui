import { describe, expect, test } from "vitest";

import {
  pagesInRange,
  visibleRange,
} from "@/registry/bases/radix/components/virtual-table-logic";

describe("visibleRange", () => {
  test("the rows in view plus overscan on both sides", () => {
    expect(
      visibleRange({
        scrollTop: 4_400,
        viewportHeight: 440,
        rowHeight: 44,
        count: 17_000,
        overscan: 5,
      }),
    ).toEqual({ start: 95, end: 115 });
  });

  test("never past either end", () => {
    expect(
      visibleRange({
        scrollTop: 0,
        viewportHeight: 440,
        rowHeight: 44,
        count: 3,
        overscan: 5,
      }),
    ).toEqual({ start: 0, end: 3 });
    expect(
      visibleRange({
        scrollTop: 1e9,
        viewportHeight: 440,
        rowHeight: 44,
        count: 100,
        overscan: 5,
      }),
    ).toEqual({ start: 85, end: 100 });
  });

  test("an empty list shows nothing", () => {
    expect(
      visibleRange({
        scrollTop: 0,
        viewportHeight: 440,
        rowHeight: 44,
        count: 0,
        overscan: 5,
      }),
    ).toEqual({ start: 0, end: 0 });
  });
});

describe("pagesInRange", () => {
  test("the server pages a range of rows touches", () => {
    expect(pagesInRange({ start: 195, end: 405 }, 200)).toEqual([0, 1, 2]);
    expect(pagesInRange({ start: 0, end: 0 }, 200)).toEqual([]);
    expect(pagesInRange({ start: 200, end: 400 }, 200)).toEqual([1]);
  });
});
