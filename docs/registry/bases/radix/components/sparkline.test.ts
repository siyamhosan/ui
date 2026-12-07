import { expect, test } from "vitest";

import {
  cleanSeries,
  sparkGeometry,
  sparkSummary,
} from "@/registry/bases/radix/components/sparkline-logic";

test("drops non-finite", () => {
  expect(cleanSeries([1, null, NaN, 2, undefined, Infinity])).toEqual([1, 2]);
});

test("geometry scales into the box", () => {
  const g = sparkGeometry([0, 10], 100, 20, 0);
  expect(g.line).toBe("M0 20 L100 0");
  expect(g.last).toEqual({ x: 100, y: 0 });
});

test("flat series centres", () => {
  const g = sparkGeometry([5, 5, 5], 100, 20);
  expect(g.last?.y).toBe(10);
});

test("empty and single", () => {
  expect(sparkGeometry([], 10, 10).line).toBe("");
  expect(sparkGeometry([3], 10, 10).count).toBe(1);
});

test("summary", () => {
  expect(sparkSummary([])).toBe("No data");
  expect(sparkSummary([1, 5, 3], "kbps")).toBe(
    "Trend of 3 points, from 1 kbps to 3 kbps, min 1 kbps, max 5 kbps",
  );
});

test("gaps keep their slot and break the line", () => {
  const g = sparkGeometry([0, null, 10, 10], 30, 10, 0);
  expect(g.line).toBe("M0 10 L0 10 M20 0 L30 0");
  expect(g.last).toEqual({ x: 30, y: 0 });
  expect(g.count).toBe(3);
});
