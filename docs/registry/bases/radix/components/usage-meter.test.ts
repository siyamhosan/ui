import { describe, expect, it } from "vitest";

import {
  stackSegments,
  usagePercent,
  usageState,
  usageText,
  usageTone,
} from "@/registry/bases/radix/components/usage-meter-logic";

describe("usageState", () => {
  it("classifies", () => {
    expect(usageState(0, 20)).toBe("ok");
    expect(usageState(16, 20)).toBe("near");
    expect(usageState(20, 20)).toBe("at-limit");
    expect(usageState(25, 20)).toBe("over");
    expect(usageState(5, null)).toBe("unlimited");
    expect(usageState(0, 0)).toBe("at-limit");
  });
  it("treats bad used as 0", () => {
    expect(usageState(-3, 20)).toBe("ok");
    expect(usageState(Number.NaN, 20)).toBe("ok");
  });
  it("honours a custom near threshold", () => {
    expect(usageState(14, 20, 0.7)).toBe("near");
    expect(usageState(13, 20, 0.7)).toBe("ok");
  });
});

describe("usagePercent", () => {
  it("clamps and handles edge cases", () => {
    expect(usagePercent(10, 20)).toBe(50);
    expect(usagePercent(30, 20)).toBe(100);
    expect(usagePercent(5, null)).toBeNull();
    expect(usagePercent(0, 0)).toBe(0);
    expect(usagePercent(-1, 20)).toBe(0);
  });
});

describe("usageText", () => {
  it("formats each state", () => {
    expect(usageText(12, 20, "seats")).toBe("12 of 20 seats");
    expect(usageText(25, 20)).toBe("5 over (25 of 20)");
    expect(usageText(12, null)).toBe("12 used");
    expect(usageText(1.5, 4, "GB", (n) => n.toFixed(1))).toBe("1.5 of 4.0 GB");
  });
});

describe("usageTone", () => {
  it("maps states", () => {
    expect(usageTone("ok")).toBe("default");
    expect(usageTone("near")).toBe("warning");
    expect(usageTone("over")).toBe("error");
    expect(usageTone("at-limit")).toBe("error");
  });
});

describe("stackSegments", () => {
  it("scales to the limit", () => {
    const out = stackSegments(
      [
        { label: "a", value: 10 },
        { label: "b", value: 30 },
      ],
      100,
    );
    expect(out.map((s) => s.width)).toEqual([10, 30]);
  });
  it("gives tiny parts a minimum without passing 100", () => {
    const out = stackSegments(
      [
        { label: "a", value: 1 },
        { label: "b", value: 999 },
      ],
      null,
    );
    expect(out[0]?.width ?? 0).toBeGreaterThanOrEqual(1.9);
    expect(out.reduce((a, s) => a + s.width, 0)).toBeLessThanOrEqual(100.0001);
  });
  it("returns zero widths for nothing", () => {
    expect(stackSegments([{ label: "a", value: 0 }], 10)[0]?.width).toBe(0);
  });
});
