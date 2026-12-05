import { describe, expect, test } from "vitest";

import {
  bySlaUrgency,
  formatSpan,
  slaReading,
} from "@/registry/bases/radix/components/sla-logic";

describe("formatSpan", () => {
  test("minutes, hours, days", () => {
    expect(formatSpan(45)).toBe("45m");
    expect(formatSpan(60)).toBe("1h");
    expect(formatSpan(65)).toBe("1h 05m");
    expect(formatSpan(26 * 60)).toBe("1d 2h");
    expect(formatSpan(48 * 60)).toBe("2d");
  });
  test("clamps negatives to 0m", () => {
    expect(formatSpan(-5)).toBe("0m");
  });
});

describe("slaReading", () => {
  test("ok with plenty of time", () => {
    const r = slaReading(30, 240);
    expect(r.state).toBe("ok");
    expect(r.label).toBe("3h 30m left");
  });
  test("due soon in the last quarter, inclusive", () => {
    expect(slaReading(180, 240).state).toBe("due-soon");
    expect(slaReading(179, 240).state).toBe("ok");
  });
  test("breached once past the target", () => {
    const r = slaReading(285, 240);
    expect(r.state).toBe("breached");
    expect(r.tone).toBe("error");
    expect(r.label).toBe("45m over");
  });
  test("exactly at target is due soon, not breached", () => {
    expect(slaReading(240, 240).state).toBe("due-soon");
  });
  test("non-positive target counts as breached", () => {
    expect(slaReading(0, 0).state).toBe("breached");
  });
});

describe("bySlaUrgency", () => {
  test("most overdue first, input untouched", () => {
    const input = [{ r: 10 }, { r: -30 }, { r: 90 }];
    expect(bySlaUrgency(input, (x) => x.r).map((x) => x.r)).toEqual([
      -30, 10, 90,
    ]);
    expect(input[0]?.r).toBe(10);
  });
});
