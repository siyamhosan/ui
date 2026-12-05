import { describe, expect, test } from "vitest";

import {
  easeOutCubic,
  lerpValues,
  rose,
  tweenPlan,
  tweenProgress,
  wholePercentValue,
} from "@/registry/bases/radix/components/animated-number-logic";
import { wholePercentText } from "@/registry/bases/radix/lib/percent-text";

describe("easeOutCubic", () => {
  test("starts at 0, ends at 1, is past halfway at the midpoint, and clamps", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBe(0.875);
    expect(easeOutCubic(-1)).toBe(0);
    expect(easeOutCubic(2)).toBe(1);
  });
});

describe("tweenProgress", () => {
  test("is elapsed over duration, clamped; a zero duration is done", () => {
    expect(tweenProgress(375, 750)).toBe(0.5);
    expect(tweenProgress(2000, 750)).toBe(1);
    expect(tweenProgress(-5, 750)).toBe(0);
    expect(tweenProgress(0, 0)).toBe(1);
  });
});

describe("lerpValues", () => {
  test("goes from each old value to its new one", () => {
    expect(lerpValues([0, 10], [10, 0], 0)).toEqual([0, 10]);
    expect(lerpValues([0, 10], [10, 0], 0.5)).toEqual([5, 5]);
    expect(lerpValues([0, 10], [10, 0], 1)).toEqual([10, 0]);
  });
});

describe("tweenPlan", () => {
  test("does nothing when the values held (no re-animation)", () => {
    expect(tweenPlan([1, 2], [1, 2], false)).toBe("none");
  });
  test("glides a change", () => {
    expect(tweenPlan([1, 2], [3, 2], false)).toBe("tween");
  });
  test("swaps under reduced motion, or when a stage came or went", () => {
    expect(tweenPlan([1, 2], [3, 2], true)).toBe("snap");
    expect(tweenPlan([1, 2], [1, 2, 3], false)).toBe("snap");
  });
});

describe("rose", () => {
  test("only a rise cues; not the first value, a hold or a fall", () => {
    expect(rose(null, 5)).toBe(false);
    expect(rose(5, 5)).toBe(false);
    expect(rose(5, 4)).toBe(false);
    expect(rose(4, 5)).toBe(true);
  });
});

describe("wholePercentValue", () => {
  test("reads the same as wholePercentText", () => {
    for (const share of [0, 0.004, 0.005, 0.42, 0.996, 1]) {
      const v = wholePercentValue(share);
      expect(v === null ? "<1%" : `${v}%`).toBe(wholePercentText(share));
    }
  });
});
