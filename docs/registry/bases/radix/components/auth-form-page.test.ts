import { describe, expect, test } from "vitest";

import {
  stepPercent,
  stepText,
} from "@/registry/bases/radix/components/auth-form-page-logic";

describe("auth steps", () => {
  test("text", () => {
    expect(stepText({ index: 2, total: 3, label: "Name it" })).toBe(
      "Step 2 of 3: Name it",
    );
  });
  test("percent", () => {
    expect(stepPercent({ index: 1, total: 4, label: "" })).toBe(25);
    expect(stepPercent({ index: 9, total: 4, label: "" })).toBe(100);
    expect(stepPercent({ index: 1, total: 0, label: "" })).toBe(0);
  });
});

import { shouldRestoreFocus } from "@/registry/bases/radix/components/auth-form-page-logic";

describe("focus after pending", () => {
  const base = {
    wasPending: true,
    pending: false,
    activeIsBody: true,
    hasLast: true,
  };
  test("restores when pending ends and focus was dropped", () => {
    expect(shouldRestoreFocus(base)).toBe(true);
  });
  test("does not steal focus the user moved elsewhere", () => {
    expect(shouldRestoreFocus({ ...base, activeIsBody: false })).toBe(false);
  });
  test("does nothing while still pending or when nothing was focused", () => {
    expect(shouldRestoreFocus({ ...base, pending: true })).toBe(false);
    expect(shouldRestoreFocus({ ...base, hasLast: false })).toBe(false);
    expect(shouldRestoreFocus({ ...base, wasPending: false })).toBe(false);
  });
});
