import { describe, expect, it } from "vitest";

import {
  clampRating,
  formatAverage,
  ratingLabel,
  starFills,
  stepRating,
  valueFromPointer,
} from "@/registry/bases/radix/components/rating-logic";

describe("clampRating", () => {
  it("clamps", () => {
    expect(clampRating(7, 5)).toBe(5);
    expect(clampRating(-1, 5)).toBe(0);
    expect(clampRating(Number.NaN, 5)).toBe(0);
  });
});

describe("starFills", () => {
  it("rounds to the precision", () => {
    expect(starFills(3.6, 5, 0.5)).toEqual([1, 1, 1, 0.5, 0]);
    expect(starFills(3.6, 5, 0.1)).toEqual([1, 1, 1, 0.6, 0]);
    expect(starFills(3.6, 5, 1)).toEqual([1, 1, 1, 1, 0]);
  });
  it("handles empty and over range", () => {
    expect(starFills(0, 3)).toEqual([0, 0, 0]);
    expect(starFills(9, 3)).toEqual([1, 1, 1]);
  });
});

describe("stepRating", () => {
  it("steps and jumps", () => {
    expect(stepRating(3, "ArrowRight", 5)).toBe(4);
    expect(stepRating(5, "ArrowRight", 5)).toBe(5);
    expect(stepRating(3, "End", 5)).toBe(5);
    expect(stepRating(3, "Home", 5)).toBe(1);
    expect(stepRating(2.5, "ArrowRight", 5, 0.5)).toBe(3);
  });
  it("stops at 1 unless clearing is allowed", () => {
    expect(stepRating(1, "ArrowLeft", 5)).toBe(1);
    expect(stepRating(1, "ArrowLeft", 5, 1, true)).toBe(0);
    expect(stepRating(0, "ArrowRight", 5)).toBe(1);
  });
  it("clears with Backspace only when allowed", () => {
    expect(stepRating(3, "Backspace", 5)).toBe(3);
    expect(stepRating(3, "Delete", 5, 1, true)).toBe(0);
  });
});

describe("ratingLabel", () => {
  it("describes the rating", () => {
    expect(ratingLabel(4.3, 5, 128)).toBe("4.3 out of 5, 128 reviews");
    expect(ratingLabel(4, 5, 1)).toBe("4 out of 5, 1 review");
    expect(ratingLabel(4, 5)).toBe("4 out of 5");
    expect(ratingLabel(null, 5)).toBe("Not rated");
    expect(ratingLabel(4.6, 5, 1204)).toBe("4.6 out of 5, 1,204 reviews");
  });
});

describe("valueFromPointer", () => {
  const rect = { left: 100, width: 100 };
  it("maps whole stars", () => {
    expect(valueFromPointer(105, rect, 5)).toBe(1);
    expect(valueFromPointer(150, rect, 5)).toBe(3);
    expect(valueFromPointer(500, rect, 5)).toBe(5);
  });
  it("maps half stars", () => {
    expect(valueFromPointer(105, rect, 5, true)).toBe(0.5);
    expect(valueFromPointer(125, rect, 5, true)).toBe(1.5);
  });
  it("mirrors for rtl", () => {
    expect(valueFromPointer(195, rect, 5, false, true)).toBe(1);
  });
});

describe("formatAverage", () => {
  it("trims a trailing zero", () => {
    expect(formatAverage(4)).toBe("4");
    expect(formatAverage(4.25)).toBe("4.3");
    expect(formatAverage(4.04)).toBe("4");
  });
});
