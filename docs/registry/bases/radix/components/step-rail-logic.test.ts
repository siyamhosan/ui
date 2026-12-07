import { describe, expect, test } from "vitest";

import {
  connectorFilled,
  deriveStepStates,
  isStepSelectable,
  stepCaption,
  stepProgress,
} from "@/registry/bases/radix/components/step-rail-logic";

describe("step rail logic", () => {
  test("derives states from current and furthest", () => {
    expect(deriveStepStates(4, 1, 1)).toEqual([
      "done",
      "current",
      "locked",
      "locked",
    ]);
    expect(deriveStepStates(4, 0, 2)).toEqual([
      "current",
      "done",
      "done",
      "locked",
    ]);
  });
  test("error wins over done but not over current", () => {
    expect(deriveStepStates(3, 2, 2, [0, 2])).toEqual([
      "error",
      "done",
      "current",
    ]);
  });
  test("only reachable non-current steps are selectable", () => {
    expect(isStepSelectable("done")).toBe(true);
    expect(isStepSelectable("error")).toBe(true);
    expect(isStepSelectable("locked")).toBe(false);
    expect(isStepSelectable("current")).toBe(false);
  });
  test("caption and progress", () => {
    expect(stepCaption(1, 4, "Map")).toBe("Step 2 of 4: Map");
    expect(stepProgress(["done", "current", "locked", "locked"])).toBe(25);
    expect(stepProgress([])).toBe(0);
  });

  test("connector fills only between reached steps", () => {
    expect(connectorFilled("done", "current")).toBe(true);
    expect(connectorFilled("current", "done")).toBe(true);
    expect(connectorFilled("done", "error")).toBe(true);
    expect(connectorFilled("done", "locked")).toBe(false);
    expect(connectorFilled("current", "todo")).toBe(false);
  });
});
