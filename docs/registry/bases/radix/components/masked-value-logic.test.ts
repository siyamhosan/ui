import { expect, test } from "vitest";

import { maskSecret } from "@/registry/bases/radix/components/masked-value-logic";

test("keeps the last 4 characters", () => {
  expect(maskSecret("abcdefgh")).toBe("••••efgh");
});

test("fully masks values no longer than keep", () => {
  expect(maskSecret("abc")).toBe("•••");
  expect(maskSecret("")).toBe("");
});

test("caps the dot count so long secrets do not overflow", () => {
  expect(maskSecret("x".repeat(100))).toBe(`${"•".repeat(24)}xxxx`);
});

test("custom keep", () => {
  expect(maskSecret("abcdef", 2)).toBe("••••ef");
});

import {
  maskLines,
  secretLines,
} from "@/registry/bases/radix/components/masked-value-logic";

test("secretLines splits on CRLF and drops one trailing blank line", () => {
  expect(secretLines("a\r\nb\n")).toEqual(["a", "b"]);
  expect(secretLines("only")).toEqual(["only"]);
  expect(secretLines("")).toEqual([""]);
});

test("maskLines hides every character but keeps the shape (blank lines stay blank, dots capped)", () => {
  expect(maskLines("ab\n\ncde")).toEqual(["••", "", "•••"]);
  expect(maskLines("x".repeat(100))).toEqual(["•".repeat(24)]);
});
