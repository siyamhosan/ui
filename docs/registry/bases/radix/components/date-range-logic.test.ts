import { describe, expect, test } from "vitest";

import {
  matchPreset,
  presetRange,
  rangeError,
} from "@/registry/bases/radix/components/date-range-logic";

const now = new Date("2026-03-10T12:00:00Z");

describe("date range logic", () => {
  test("preset range ends now", () => {
    expect(presetRange("24h", now)).toEqual({
      start: "2026-03-09T12:00:00.000Z",
      end: "2026-03-10T12:00:00.000Z",
    });
  });
  test("matches the preset it was built from", () => {
    expect(matchPreset(presetRange("7d", now), now)).toBe("7d");
    expect(
      matchPreset(
        { start: "2026-03-01T00:00:00Z", end: "2026-03-02T00:00:00Z" },
        now,
      ),
    ).toBeNull();
    expect(matchPreset({}, now)).toBeNull();
  });
  test("flags start after end", () => {
    expect(
      rangeError({
        start: "2026-03-11T00:00:00Z",
        end: "2026-03-10T00:00:00Z",
      }),
    ).toBe("Start must be before end");
    expect(rangeError({ start: "2026-03-09T00:00:00Z" })).toBeNull();
  });
});
