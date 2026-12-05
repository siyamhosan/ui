import { expect, test } from "vitest";

import {
  clampSeek,
  formatClock,
  markerPercent,
  nextRate,
} from "@/registry/bases/radix/components/playback-logic";

test("formatClock", () => {
  expect(formatClock(0)).toBe("0:00");
  expect(formatClock(75.9)).toBe("1:15");
  expect(formatClock(3725)).toBe("1:02:05");
  expect(formatClock(-4)).toBe("0:00");
  expect(formatClock(Number.NaN)).toBe("0:00");
});

test("clampSeek and markerPercent", () => {
  expect(clampSeek(400, 300)).toBe(300);
  expect(clampSeek(-1, 300)).toBe(0);
  expect(clampSeek(10, 0)).toBe(0);
  expect(markerPercent(75, 300)).toBe(25);
  expect(markerPercent(999, 300)).toBe(100);
});

test("nextRate wraps", () => {
  expect(nextRate(1, [0.5, 1, 2])).toBe(2);
  expect(nextRate(2, [0.5, 1, 2])).toBe(0.5);
  expect(nextRate(3, [0.5, 1, 2])).toBe(0.5);
});
