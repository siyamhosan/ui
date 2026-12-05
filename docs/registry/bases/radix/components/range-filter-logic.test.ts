import { describe, expect, test } from "vitest";

import {
  expandRanges,
  formatRanges,
  inRanges,
  parseRanges,
} from "@/registry/bases/radix/components/range-filter-logic";

const ok = (t: string, o?: Parameters<typeof parseRanges>[1]) => {
  const r = parseRanges(t, o);
  if (!r.ok) throw new Error(r.message);
  return r;
};

describe("parseRanges", () => {
  test("empty is valid", () => {
    expect(ok("").ranges).toEqual([]);
  });
  test("lists, ranges, merge and sort", () => {
    expect(formatRanges(ok("7, 1-3, 2,4, 10-12").ranges)).toBe("1-4, 7, 10-12");
    expect(ok("1 2 3").count).toBe(3);
  });
  test("spaces around the dash still make a range", () => {
    expect(formatRanges(ok("1 - 5").ranges)).toBe("1-5");
    expect(formatRanges(ok("1 -5, 7 – 9 ,12").ranges)).toBe("1-5, 7-9, 12");
    expect(ok("1 - 5").count).toBe(5);
    expect(parseRanges("5 - 1").ok).toBe(false);
  });
  test("errors", () => {
    expect(parseRanges("a").ok).toBe(false);
    expect(parseRanges("5-1").ok).toBe(false);
    expect(parseRanges("0", { min: 1 }).ok).toBe(false);
    expect(parseRanges("1-99", { max: 20 }).ok).toBe(false);
    expect(parseRanges("1-500", { maxCount: 100 }).ok).toBe(false);
  });
  test("inRanges and expand", () => {
    const { ranges } = ok("1-3,9");
    expect(inRanges(2, ranges)).toBe(true);
    expect(inRanges(5, ranges)).toBe(false);
    expect(expandRanges(ranges)).toEqual([1, 2, 3, 9]);
  });
});
