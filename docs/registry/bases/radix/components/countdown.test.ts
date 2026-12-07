import { describe, expect, it } from "vitest";

import {
  ariaText,
  formatRemaining,
  levelFor,
  nextBoundary,
  remaining,
  tickInterval,
} from "@/registry/bases/radix/components/countdown-logic";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const T = { warn: 7 * DAY, critical: DAY };

function parts(ms: number) {
  const r = remaining(ms, 0);
  if (!r) throw new Error("invalid");
  return r;
}

describe("remaining", () => {
  it("splits the distance", () => {
    const r = parts(3 * DAY + 4 * HOUR + 5 * MIN + 6000);
    expect([r.days, r.hours, r.minutes, r.seconds]).toEqual([3, 4, 5, 6]);
    expect(r.expired).toBe(false);
  });
  it("treats exactly zero as expired", () => {
    expect(parts(0).expired).toBe(true);
  });
  it("describes time since expiry", () => {
    const r = parts(-2 * DAY);
    expect(r.expired).toBe(true);
    expect(r.days).toBe(2);
  });
  it("returns null for invalid input", () => {
    expect(remaining("nope", 0)).toBeNull();
  });
  it("accepts ISO strings and dates", () => {
    const now = Date.parse("2026-01-01T00:00:00Z");
    expect(remaining("2026-01-02T00:00:00Z", now)?.days).toBe(1);
    expect(remaining(new Date("2026-01-02T00:00:00Z"), now)?.ms).toBe(DAY);
  });
});

describe("levelFor", () => {
  it("covers each boundary", () => {
    expect(levelFor(0, T)).toBe("expired");
    expect(levelFor(-1, T)).toBe("expired");
    expect(levelFor(1, T)).toBe("critical");
    expect(levelFor(DAY, T)).toBe("critical");
    expect(levelFor(DAY + 1, T)).toBe("warn");
    expect(levelFor(7 * DAY, T)).toBe("warn");
    expect(levelFor(7 * DAY + 1, T)).toBe("far");
  });
});

describe("formatRemaining", () => {
  it("steps through tiers, rounding down", () => {
    expect(formatRemaining(parts(3 * DAY + 4 * HOUR + 59 * MIN))).toBe("3d 4h");
    expect(formatRemaining(parts(5 * HOUR + 12 * MIN + 59_000))).toBe("5h 12m");
    expect(formatRemaining(parts(DAY + 3 * HOUR))).toBe("27h 0m");
    expect(formatRemaining(parts(42 * MIN + 10_000))).toBe("42m");
    expect(
      formatRemaining(parts(42 * MIN + 10_000), { showSeconds: true }),
    ).toBe("42m 10s");
    expect(formatRemaining(parts(59_000))).toBe("< 1 min");
    expect(formatRemaining(parts(59_000), { showSeconds: true })).toBe("59s");
  });
});

describe("ariaText", () => {
  it("is coarse and stable inside a tier", () => {
    expect(ariaText(parts(3 * DAY + 4 * HOUR), "Renews in")).toBe(
      "Renews in 3 days",
    );
    expect(ariaText(parts(3 * DAY + 20 * HOUR))).toBe("3 days");
    expect(ariaText(parts(5 * HOUR + 9 * MIN))).toBe("5 hours");
    expect(ariaText(parts(HOUR + MIN))).toBe("1 hour");
    expect(ariaText(parts(12 * MIN))).toBe("12 minutes");
    expect(ariaText(parts(30_000))).toBe("less than a minute");
  });
});

describe("tickInterval", () => {
  it("adapts", () => {
    expect(tickInterval(3 * DAY, false)).toBe(60_000);
    expect(tickInterval(30 * MIN, false)).toBe(30_000);
    expect(tickInterval(30 * MIN, true)).toBe(1000);
    expect(tickInterval(3 * HOUR, true)).toBe(60_000);
  });
});

describe("nextBoundary", () => {
  it("returns the time to the next tone change", () => {
    expect(nextBoundary(10 * DAY, T)).toBe(3 * DAY);
    expect(nextBoundary(3 * DAY, T)).toBe(2 * DAY);
    expect(nextBoundary(HOUR, T)).toBe(HOUR);
    expect(nextBoundary(0, T)).toBeNull();
  });
});
