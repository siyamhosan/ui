import { describe, expect, test } from "vitest";

import {
  confirmMismatch,
  passwordStrength,
} from "@/registry/bases/radix/components/password-field-logic";

describe("passwordStrength", () => {
  test("empty is score 0", () => {
    expect(passwordStrength("").score).toBe(0);
  });
  test("short is weak with a suggestion", () => {
    const s = passwordStrength("abc");
    expect(s.label).toBe("Weak");
    expect(s.suggestion).toContain("12");
  });
  test("long mixed is strong", () => {
    expect(passwordStrength("Tr0ub4dor&3-horse-staple").score).toBe(4);
  });
  test("8 lowercase is fair-ish at most", () => {
    expect(passwordStrength("abcdefgh").score).toBeLessThan(3);
  });
});

describe("confirmMismatch", () => {
  test("ignores empty confirm", () => {
    expect(confirmMismatch("a", "")).toBeNull();
  });
  test("flags difference", () => {
    expect(confirmMismatch("a", "b")).not.toBeNull();
    expect(confirmMismatch("a", "a")).toBeNull();
  });
});
