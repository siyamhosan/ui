import { expect, test } from "vitest";

import {
  clampPercent,
  formatPercent,
} from "@/registry/bases/radix/components/progress-bar-logic";

test("clamps into 0-100", () => {
  expect(clampPercent(-5)).toBe(0);
  expect(clampPercent(140)).toBe(100);
  expect(clampPercent(42)).toBe(42);
});

test("non-finite values become 0", () => {
  expect(clampPercent(Number.NaN)).toBe(0);
  expect(clampPercent(Number.POSITIVE_INFINITY)).toBe(0);
});

test("formats rounded whole percent", () => {
  expect(formatPercent(42.6)).toBe("43%");
  expect(formatPercent(250)).toBe("100%");
});
