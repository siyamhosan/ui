import { describe, expect, it } from "vitest";

import {
  deltaDirection,
  deltaSentence,
  deltaTone,
  formatDelta,
  percentChange,
  resolveDelta,
} from "@/registry/bases/radix/components/delta-badge-logic";

describe("deltaDirection", () => {
  it("classifies values", () => {
    expect(deltaDirection(3)).toBe("up");
    expect(deltaDirection(-3)).toBe("down");
    expect(deltaDirection(0)).toBe("flat");
    expect(deltaDirection(-0)).toBe("flat");
    expect(deltaDirection(Number.POSITIVE_INFINITY)).toBe("up");
  });

  it("returns none for missing data", () => {
    expect(deltaDirection(null)).toBe("none");
    expect(deltaDirection(Number.NaN)).toBe("none");
  });

  it("treats the threshold as flat, inclusive", () => {
    expect(deltaDirection(0.5, 0.5)).toBe("flat");
    expect(deltaDirection(-0.5, 0.5)).toBe("flat");
    expect(deltaDirection(0.6, 0.5)).toBe("up");
  });
});

describe("deltaTone", () => {
  it("maps direction to tone", () => {
    expect(deltaTone("up")).toBe("positive");
    expect(deltaTone("down")).toBe("negative");
    expect(deltaTone("flat")).toBe("neutral");
    expect(deltaTone("none")).toBe("neutral");
  });

  it("swaps when lower is better", () => {
    expect(deltaTone("down", true)).toBe("positive");
    expect(deltaTone("up", true)).toBe("negative");
  });
});

describe("formatDelta", () => {
  it("signs percent values", () => {
    expect(formatDelta(12.34)).toBe("+12.3%");
    expect(formatDelta(-4)).toBe("−4%");
  });

  it("never shows negative zero", () => {
    expect(formatDelta(-0.04)).toBe("0%");
    expect(resolveDelta(-0.04).direction).toBe("flat");
  });

  it("respects precision and number kind", () => {
    expect(formatDelta(1.256, { precision: 2 })).toBe("+1.26%");
    expect(formatDelta(24, { kind: "number" })).toBe("+24");
    expect(formatDelta(-2, { kind: "number" })).toBe("−2");
  });

  it("groups large numbers and follows the locale", () => {
    expect(formatDelta(12345, { kind: "number" })).toBe("+12,345");
    expect(formatDelta(1.5, { locale: "de-DE" })).toBe("+1,5%");
  });

  it("formats money from minor units", () => {
    expect(
      formatDelta(-300, { kind: "money", currency: "USD", locale: "en-US" }),
    ).toBe("−$3.00");
  });

  it("handles missing and infinite values", () => {
    expect(formatDelta(null)).toBe("—");
    expect(formatDelta(Number.POSITIVE_INFINITY)).toBe("New");
  });

  it("treats small changes under the threshold as flat", () => {
    expect(resolveDelta(0.4, { neutralThreshold: 0.5 }).direction).toBe("flat");
  });
});

describe("deltaSentence", () => {
  it("covers every direction", () => {
    expect(
      deltaSentence({
        subject: "Revenue",
        direction: "up",
        text: "12%",
        comparison: "from last period",
      }),
    ).toBe("Revenue up 12% from last period");
    expect(
      deltaSentence({ subject: "Churn", direction: "down", text: "2%" }),
    ).toBe("Churn down 2%");
    expect(
      deltaSentence({ subject: "Stock", direction: "flat", text: "0" }),
    ).toBe("Stock unchanged");
    expect(
      deltaSentence({ subject: "Stock", direction: "none", text: "" }),
    ).toBe("Stock: no data");
    expect(
      deltaSentence({
        subject: "Plan",
        direction: "up",
        text: "new",
        isNew: true,
      }),
    ).toBe("Plan is new");
  });

  it("uses a generic subject", () => {
    expect(deltaSentence({ direction: "up", text: "3" })).toBe("Change up 3");
  });
});

describe("percentChange", () => {
  it("computes the change", () => {
    expect(percentChange(100, 112)).toBeCloseTo(12);
    expect(percentChange(100, 90)).toBeCloseTo(-10);
    expect(percentChange(-100, -50)).toBeCloseTo(50);
  });

  it("never returns NaN when the base is 0", () => {
    expect(percentChange(0, 5)).toBeNull();
    expect(percentChange(0, 0)).toBeNull();
    expect(percentChange(0, 5, { infinite: true })).toBe(
      Number.POSITIVE_INFINITY,
    );
  });
});
