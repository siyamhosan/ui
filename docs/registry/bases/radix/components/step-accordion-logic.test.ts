import { describe, expect, it } from "vitest";

import {
  nextOpenId,
  panelRole,
} from "@/registry/bases/radix/components/step-accordion-logic";

const steps = [{ id: "a" }, { id: "b", locked: true }, { id: "c" }];

describe("nextOpenId", () => {
  it("skips locked steps going forward and back", () => {
    expect(nextOpenId(steps, "a", 1)).toBe("c");
    expect(nextOpenId(steps, "c", -1)).toBe("a");
  });
  it("is undefined at the ends or for unknown ids", () => {
    expect(nextOpenId(steps, "c", 1)).toBeUndefined();
    expect(nextOpenId(steps, "a", -1)).toBeUndefined();
    expect(nextOpenId(steps, "zz", 1)).toBeUndefined();
  });
  it("is undefined when only locked steps remain", () => {
    expect(
      nextOpenId([{ id: "a" }, { id: "b", locked: true }], "a", 1),
    ).toBeUndefined();
  });
});

describe("panelRole", () => {
  it("uses region up to 6 steps (APG), none beyond", () => {
    expect(panelRole(6)).toBe("region");
    expect(panelRole(7)).toBeUndefined();
  });
});
