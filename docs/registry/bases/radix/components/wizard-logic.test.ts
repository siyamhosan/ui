import { describe, expect, test } from "vitest";

import {
  advanceFurthest,
  canJumpTo,
  firstInvalidStep,
} from "@/registry/bases/radix/components/wizard-logic";

describe("wizard logic", () => {
  test("cannot jump past the furthest reached step", () => {
    expect(canJumpTo(0, 1, 4)).toBe(true);
    expect(canJumpTo(1, 1, 4)).toBe(true);
    expect(canJumpTo(2, 1, 4)).toBe(false);
    expect(canJumpTo(-1, 1, 4)).toBe(false);
    expect(canJumpTo(4, 9, 4)).toBe(false);
  });
  test("advance never moves backwards and clamps to the last step", () => {
    expect(advanceFurthest(0, 0, 3)).toBe(1);
    expect(advanceFurthest(2, 0, 3)).toBe(2);
    expect(advanceFurthest(2, 2, 3)).toBe(2);
  });
});

describe("firstInvalidStep", () => {
  test("reports the first failing step, sync or async", async () => {
    const calls: number[] = [];
    const steps = [
      {
        validate: () => {
          calls.push(0);
          return null;
        },
      },
      {
        validate: async () => {
          calls.push(1);
          return "Name is required";
        },
      },
      {
        validate: () => {
          calls.push(2);
          return "Pick a date";
        },
      },
    ];
    expect(await firstInvalidStep(steps)).toEqual({
      index: 1,
      problem: "Name is required",
    });
    expect(calls).toEqual([0, 1]);
  });
  test("null when every step passes; steps without validate pass", async () => {
    expect(
      await firstInvalidStep([{}, { validate: () => undefined }]),
    ).toBeNull();
    expect(await firstInvalidStep([])).toBeNull();
  });
  test("upTo limits the range", async () => {
    const steps = [{}, { validate: () => "bad" }];
    expect(await firstInvalidStep(steps, 0)).toBeNull();
  });
});
