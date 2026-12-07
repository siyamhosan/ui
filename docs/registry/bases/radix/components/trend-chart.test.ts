import { describe, expect, test } from "vitest";

import {
  smoothPath,
  spreadLabels,
  xLabelIndices,
  yScale,
} from "@/registry/bases/radix/components/trend-chart-logic";

describe("yScale", () => {
  test("counts: a round top at or above the biggest value, four or so whole steps", () => {
    expect(yScale([3, 17, 9])).toEqual({ max: 20, ticks: [0, 5, 10, 15, 20] });
    expect(yScale([47])).toEqual({ max: 60, ticks: [0, 20, 40, 60] });
    expect(yScale([3])).toEqual({ max: 3, ticks: [0, 1, 2, 3] });
    expect(yScale([1])).toEqual({ max: 1, ticks: [0, 1] });
  });

  test("rates: fractional steps, so a 5% level sits under a 6% top", () => {
    expect(yScale([0.011, 0.05], { whole: false })).toEqual({
      max: 0.06,
      ticks: [0, 0.02, 0.04, 0.06],
    });
    expect(yScale([0.0055, 0.001], { whole: false })).toEqual({
      max: 0.006,
      ticks: [0, 0.002, 0.004, 0.006],
    });
  });

  test("nothing yet: an axis of one, so empty days still draw", () => {
    expect(yScale([0, 0])).toEqual({ max: 1, ticks: [0, 1] });
    expect(yScale([null, undefined])).toEqual({ max: 1, ticks: [0, 1] });
  });
});

describe("xLabelIndices", () => {
  test("evenly spaced labels counted back from today, so today is always labelled", () => {
    expect(xLabelIndices(7, 7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(xLabelIndices(14, 7)).toEqual([1, 3, 5, 7, 9, 11, 13]);
    expect(xLabelIndices(30, 6)).toEqual([4, 9, 14, 19, 24, 29]);
    expect(xLabelIndices(14, 4)).toEqual([1, 5, 9, 13]);
  });

  test("no days, no labels", () => {
    expect(xLabelIndices(0, 6)).toEqual([]);
  });
});

const ys = (d: string) =>
  [...d.matchAll(/-?\d+(?:\.\d+)?/g)]
    .map((m) => Number(m[0]))
    .filter((_, i) => i % 2 === 1);

describe("smoothPath", () => {
  test("one point is a dot-sized move, two points a straight line", () => {
    expect(smoothPath([{ x: 5, y: 7 }])).toBe("M5 7");
    expect(
      smoothPath([
        { x: 0, y: 10 },
        { x: 10, y: 0 },
      ]),
    ).toBe("M0 10 L10 0");
  });

  test("a spike between quiet days stays between the baseline and the peak", () => {
    const d = smoothPath([
      { x: 0, y: 100 },
      { x: 10, y: 100 },
      { x: 20, y: 20 },
      { x: 30, y: 100 },
      { x: 40, y: 100 },
    ]);
    expect(d.startsWith("M0 100 C")).toBe(true);
    for (const y of ys(d)) {
      expect(y).toBeGreaterThanOrEqual(20);
      expect(y).toBeLessThanOrEqual(100);
    }
  });

  test("a run of equal days is flat", () => {
    const d = smoothPath([
      { x: 0, y: 50 },
      { x: 10, y: 50 },
      { x: 20, y: 50 },
    ]);
    expect(new Set(ys(d))).toEqual(new Set([50]));
  });
});

describe("spreadLabels", () => {
  test("labels closer than the gap move up off each other; the lowest stays on its line", () => {
    expect(spreadLabels([100, 96], 12)).toEqual([100, 88]);
    expect(spreadLabels([96, 100, 99], 12)).toEqual([76, 100, 88]);
  });
  test("labels far enough apart stay where they are", () => {
    expect(spreadLabels([100, 40], 12)).toEqual([100, 40]);
  });
});
