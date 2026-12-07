import { expect, test } from "vitest";

import {
  clampOpacity,
  hexToRgb,
  normalizeHex,
  swatchColor,
} from "@/registry/bases/radix/components/color-logic";

test("normalizeHex accepts short, long, with or without hash", () => {
  expect(normalizeHex("#ABC")).toBe("#aabbcc");
  expect(normalizeHex(" 1a2b3c ")).toBe("#1a2b3c");
  expect(normalizeHex("#12")).toBeNull();
  expect(normalizeHex("zzzzzz")).toBeNull();
  expect(normalizeHex("")).toBeNull();
});
test("hexToRgb", () => {
  expect(hexToRgb("#ff0080")).toEqual([255, 0, 128]);
  expect(hexToRgb("nope")).toBeNull();
});
test("clampOpacity and swatchColor", () => {
  expect(clampOpacity(140)).toBe(100);
  expect(clampOpacity(-3)).toBe(0);
  expect(clampOpacity(Number.NaN)).toBe(100);
  expect(swatchColor("#000", 50)).toBe("rgb(0 0 0 / 50%)");
  expect(swatchColor("nope")).toBe("transparent");
});
