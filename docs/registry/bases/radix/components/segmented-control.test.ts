import { describe, expect, test } from "vitest";

import {
  moveIndex,
  tabbableIndex,
} from "@/registry/bases/radix/components/segmented-control-logic";

describe("moveIndex", () => {
  const none = [false, false, false];
  test("arrows wrap", () => {
    expect(moveIndex("ArrowRight", 2, none)).toBe(0);
    expect(moveIndex("ArrowLeft", 0, none)).toBe(2);
    expect(moveIndex("ArrowDown", 0, none)).toBe(1);
    expect(moveIndex("ArrowUp", 1, none)).toBe(0);
  });
  test("skips disabled", () => {
    expect(moveIndex("ArrowRight", 0, [false, true, false])).toBe(2);
    expect(moveIndex("Home", 2, [true, false, false])).toBe(1);
    expect(moveIndex("End", 0, [false, false, true])).toBe(1);
  });
  test("other keys and all-disabled do nothing", () => {
    expect(moveIndex("a", 0, none)).toBeNull();
    expect(moveIndex("ArrowRight", 0, [true, true])).toBeNull();
  });
});

describe("tabbableIndex", () => {
  test("selected, else first enabled", () => {
    expect(tabbableIndex(1, [false, false])).toBe(1);
    expect(tabbableIndex(-1, [true, false])).toBe(1);
    expect(tabbableIndex(0, [true, false])).toBe(1);
  });
});
