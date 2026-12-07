import { describe, expect, test } from "vitest";

import {
  clampNumber,
  parseNumberText,
} from "@/registry/bases/radix/components/number-field-logic";

describe("parseNumberText", () => {
  test("empty and whitespace are empty", () => {
    expect(parseNumberText("")).toEqual({ kind: "empty", value: null });
    expect(parseNumberText("  ")).toEqual({ kind: "empty", value: null });
  });

  test("incomplete input is partial with null value", () => {
    for (const raw of ["-", ".", "-.", "+", "1e", "abc"]) {
      expect(parseNumberText(raw)).toEqual({ kind: "partial", value: null });
    }
  });

  test("complete numbers parse, including trailing dot", () => {
    expect(parseNumberText("12")).toEqual({ kind: "number", value: 12 });
    expect(parseNumberText("-3.5")).toEqual({ kind: "number", value: -3.5 });
    expect(parseNumberText("1.")).toEqual({ kind: "number", value: 1 });
    expect(parseNumberText(".5")).toEqual({ kind: "number", value: 0.5 });
  });

  test("integer mode rejects trailing junk", () => {
    for (const raw of ["12abc", "1e3", "0x10", "1.2.3", "--1"]) {
      expect(parseNumberText(raw, true)).toEqual({
        kind: "partial",
        value: null,
      });
    }
    expect(parseNumberText("+12", true)).toEqual({ kind: "number", value: 12 });
  });

  test("integer truncates", () => {
    expect(parseNumberText("7.9", true)).toEqual({ kind: "number", value: 7 });
  });
});

describe("clampNumber", () => {
  test("clamps to bounds", () => {
    expect(clampNumber(5, 1, 3)).toBe(3);
    expect(clampNumber(-5, 1, 3)).toBe(1);
    expect(clampNumber(2, 1, 3)).toBe(2);
    expect(clampNumber(9)).toBe(9);
  });
});
