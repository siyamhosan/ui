import { describe, expect, test } from "vitest";

import {
  formatInstant,
  formatInstantRange,
} from "@/registry/bases/radix/components/local-time";

const utc = { timeZone: "UTC" };

describe("formatInstantRange", () => {
  test("same day names the date once", () => {
    expect(
      formatInstantRange("2025-03-03T10:00:00Z", "2025-03-03T12:30:00Z", utc),
    ).toMatch(/^Mar 3, 2025, 10:00.AM . 12:30.PM$/);
  });
  test("cross-day writes both ends in full", () => {
    const out = formatInstantRange(
      "2025-03-03T22:00:00Z",
      "2025-03-04T02:00:00Z",
      utc,
    );
    expect(out).toMatch(/Mar 3, 2025, 10:00.PM . Mar 4, 2025, 2:00.AM/);
  });
  test("the zone decides what counts as the same day", () => {
    // 23:00 and 01:00 UTC are the same day in Los Angeles, but not in UTC.
    const a = "2025-03-03T23:00:00Z";
    const b = "2025-03-04T01:00:00Z";
    expect(formatInstantRange(a, b, utc)).toContain("Mar 4");
    expect(
      formatInstantRange(a, b, { timeZone: "America/Los_Angeles" }),
    ).toMatch(/^Mar 3, 2025, 3:00.PM . 5:00.PM$/);
  });
  test("date format collapses to one date, time format never does", () => {
    expect(
      formatInstantRange("2025-03-03T10:00:00Z", "2025-03-03T12:00:00Z", {
        ...utc,
        format: "date",
      }),
    ).toBe("Mar 3, 2025");
    expect(
      formatInstantRange("2025-03-03T10:00:00Z", "2025-03-03T12:00:00Z", {
        ...utc,
        format: "time",
      }),
    ).toMatch(/^10:00.AM . 12:00.PM$/);
  });
  test("invalid input gives null", () => {
    expect(formatInstantRange("nope", "2025-03-03T12:00:00Z", utc)).toBeNull();
  });
});

describe("formatInstant recent", () => {
  const now = new Date("2026-12-01T20:00:00Z");
  const recent = (iso: string) =>
    formatInstant(iso, { ...utc, format: "recent", now });
  test("today is just the time", () => {
    expect(recent("2026-12-01T23:49:00Z")).toMatch(/^11:49.PM$/);
  });
  test("another day this year has no year", () => {
    expect(recent("2026-11-30T23:49:00Z")).toMatch(/^Nov 30, 11:49.PM$/);
  });
  test("another year has the year", () => {
    expect(recent("2025-12-01T23:49:00Z")).toMatch(/^Dec 1, 2025, 11:49.PM$/);
  });
});
