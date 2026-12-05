import { describe, expect, test } from "vitest";

import {
  canOpenStep,
  neighbourId,
  resumeId,
  stepStates,
} from "@/registry/bases/radix/components/step-accordion-logic";

const steps = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("sequential gating", () => {
  test("only the first step opens with nothing completed", () => {
    expect(canOpenStep(steps, 0, [], "sequential")).toBe(true);
    expect(canOpenStep(steps, 1, [], "sequential")).toBe(false);
  });
  test("completing a step opens the next, and keeps earlier ones reachable", () => {
    expect(canOpenStep(steps, 1, ["a"], "sequential")).toBe(true);
    expect(canOpenStep(steps, 2, ["a"], "sequential")).toBe(false);
    expect(canOpenStep(steps, 0, ["a", "b"], "sequential")).toBe(true);
  });
  test("free mode opens anything but an explicitly locked step", () => {
    expect(canOpenStep(steps, 2, [], "free")).toBe(true);
    expect(canOpenStep([{ id: "a", locked: true }], 0, [], "free")).toBe(false);
  });
});

describe("resume and states", () => {
  test("resumes at the first incomplete step", () => {
    expect(resumeId(steps, ["a"])).toBe("b");
    expect(resumeId(steps, [])).toBe("a");
    expect(resumeId(steps, ["a", "b", "c"])).toBe("c");
  });
  test("states", () => {
    expect(stepStates(steps, "b", ["a"], "sequential")).toEqual([
      "done",
      "current",
      "locked",
    ]);
  });
  test("neighbours", () => {
    expect(neighbourId(steps, "b", 1)).toBe("c");
    expect(neighbourId(steps, "a", -1)).toBeUndefined();
    expect(neighbourId(steps, "c", 1)).toBeUndefined();
  });
});
