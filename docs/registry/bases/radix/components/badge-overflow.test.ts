import { describe, expect, it } from "vitest";

import {
  dedupeByKey,
  fitCount,
  moreText,
  splitOverflow,
} from "@/registry/bases/radix/components/badge-overflow-logic";

describe("splitOverflow", () => {
  const five = [1, 2, 3, 4, 5];
  it("splits past max", () => {
    const out = splitOverflow(five, 3);
    expect(out.shown).toEqual([1, 2, 3]);
    expect(out.hidden).toEqual([4, 5]);
  });
  it("shows a single hidden item when collapsing", () => {
    expect(splitOverflow([1, 2, 3, 4], 3).hidden).toEqual([]);
    expect(splitOverflow([1, 2, 3, 4], 3, false).hidden).toEqual([4]);
  });
  it("hides everything at max 0 and clamps negatives", () => {
    expect(splitOverflow([1, 2], 0).hidden).toEqual([1, 2]);
    expect(splitOverflow([1, 2], -3).shown).toEqual([]);
    expect(splitOverflow([1], 0).hidden).toEqual([1]);
  });
  it("shows all when within max", () => {
    expect(splitOverflow([1, 2], 3)).toEqual({ shown: [1, 2], hidden: [] });
    expect(splitOverflow([], 3)).toEqual({ shown: [], hidden: [] });
  });
});

describe("fitCount", () => {
  it("fits everything without a trigger when it all fits", () => {
    expect(fitCount([40, 40, 40], 4, 128, 30)).toBe(3);
  });
  it("reserves room for the trigger", () => {
    expect(fitCount([40, 40, 40], 4, 127, 30)).toBe(2);
    expect(fitCount([40, 40, 40], 4, 100, 30)).toBe(1);
  });
  it("keeps at least one", () => {
    expect(fitCount([80, 80], 4, 10, 30)).toBe(1);
    expect(fitCount([], 4, 100, 30)).toBe(0);
  });
});

describe("moreText", () => {
  it("builds text and label", () => {
    expect(moreText(3, "roles")).toEqual({ text: "+3", label: "3 more roles" });
    expect(moreText(2)).toEqual({ text: "+2", label: "2 more" });
  });
});

describe("dedupeByKey", () => {
  it("keeps the first of each key", () => {
    expect(
      dedupeByKey(
        [
          { k: "a", v: 1 },
          { k: "b", v: 2 },
          { k: "a", v: 3 },
        ],
        (i) => i.k,
      ),
    ).toEqual([
      { k: "a", v: 1 },
      { k: "b", v: 2 },
    ]);
  });
});
