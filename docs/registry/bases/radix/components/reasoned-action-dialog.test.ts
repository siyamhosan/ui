import { describe, expect, test } from "vitest";

import {
  initialRisk,
  reasonProblem,
} from "@/registry/bases/radix/components/reasoned-action-dialog-logic";

describe("reasonProblem", () => {
  test("required and blank", () => {
    expect(reasonProblem({ reason: "  ", required: true })).not.toBeNull();
  });
  test("optional blank is fine", () => {
    expect(reasonProblem({ reason: "", required: false })).toBeNull();
  });
  test("min length counts trimmed text", () => {
    expect(
      reasonProblem({ reason: " ab ", required: true, minLength: 5 }),
    ).toContain("5");
    expect(
      reasonProblem({ reason: "enough", required: true, minLength: 5 }),
    ).toBeNull();
  });
});

describe("initialRisk", () => {
  const options = [{ value: "skip" }, { value: "send" }];
  test("default if present, else first, else undefined", () => {
    expect(initialRisk(options, "send")).toBe("send");
    expect(initialRisk(options, "nope")).toBe("skip");
    expect(initialRisk([])).toBeUndefined();
  });
});
