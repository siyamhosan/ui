import { describe, expect, test } from "vitest";

import { checkSummary } from "@/registry/bases/radix/components/check-answers-logic";

describe("checkSummary", () => {
  test("no issues: can submit", () => {
    expect(checkSummary([])).toEqual({
      canSubmit: true,
      blocking: 0,
      warnings: 0,
      reason: undefined,
    });
  });
  test("warnings do not block", () => {
    const s = checkSummary([{ id: "a", level: "warn", message: "x" }]);
    expect(s.canSubmit).toBe(true);
    expect(s.warnings).toBe(1);
  });
  test("one blocker disables submit with a plain reason", () => {
    const s = checkSummary([{ id: "a", level: "block", message: "x" }]);
    expect(s.canSubmit).toBe(false);
    expect(s.reason).toBe("Fix 1 thing first.");
  });
  test("plural reason", () => {
    const s = checkSummary([
      { id: "a", level: "block", message: "x" },
      { id: "b", level: "block", message: "y" },
      { id: "c", level: "warn", message: "z" },
    ]);
    expect(s.reason).toBe("Fix 2 things first.");
    expect(s.blocking).toBe(2);
    expect(s.warnings).toBe(1);
  });
});
