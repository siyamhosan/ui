import { describe, expect, test } from "vitest";

import {
  otpDigits,
  otpSlots,
} from "@/registry/bases/radix/components/otp-field-logic";

describe("otpDigits", () => {
  test("keeps digits only, so a pasted '123 456' or '123-456' fills every box", () => {
    expect(otpDigits("123 456", 6)).toBe("123456");
    expect(otpDigits("123-456", 6)).toBe("123456");
    expect(otpDigits("a1b2", 6)).toBe("12");
  });
  test("drops anything past the length", () => {
    expect(otpDigits("12345678", 6)).toBe("123456");
  });
});

describe("otpSlots", () => {
  test("one slot per digit; the next empty box is active", () => {
    const slots = otpSlots("12", 6, true);
    expect(slots.map((s) => s.char)).toEqual(["1", "2", "", "", "", ""]);
    expect(slots.map((s) => s.active)).toEqual([
      false,
      false,
      true,
      false,
      false,
      false,
    ]);
  });
  test("a full code keeps the last box active, not one past it", () => {
    const slots = otpSlots("123456", 6, true);
    expect(slots.findIndex((s) => s.active)).toBe(5);
  });
  test("no box is active without focus", () => {
    const slots = otpSlots("12", 6, false);
    expect(slots.some((s) => s.active)).toBe(false);
  });
});
