import { expect, test } from "vitest";

import {
  nextStepHint,
  stepsToChecklist,
} from "@/registry/bases/radix/components/verification-logic";

test("hint depends on records before state", () => {
  expect(nextStepHint("verified", false)).toContain("Records appear");
  expect(nextStepHint("pending", true)).toContain("Add these records");
  expect(nextStepHint("failed", true)).toContain("could not match");
});

test("steps map to done or pending", () => {
  expect(
    stepsToChecklist([
      { id: "a", label: "A", done: true },
      { id: "b", label: "B", done: false },
    ]).map((s) => s.state),
  ).toEqual(["done", "pending"]);
});

import {
  nextStepHint as hint2,
  isActionable,
  VERIFY as V2,
} from "@/registry/bases/radix/components/verification-logic";

test("a disabled domain is neutral and not actionable", () => {
  expect(V2.disabled.tone).toBe("neutral");
  expect(isActionable("disabled")).toBe(false);
  expect(isActionable("failed")).toBe(true);
  expect(hint2("disabled", true)).toContain("switched off");
});
