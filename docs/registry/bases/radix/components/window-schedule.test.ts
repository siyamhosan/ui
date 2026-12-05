import { describe, expect, test } from "vitest";

import {
  formatCountdown,
  phaseSummary,
  windowPhase,
} from "@/registry/bases/radix/components/window-schedule-logic";

const now = new Date("2026-03-10T12:00:00Z");
const w = (o: string | null, c: string | null, enabled = true) => ({
  enabled,
  opensAt: o,
  closesAt: c,
  timezone: "UTC",
});

describe("window schedule logic", () => {
  test("phases", () => {
    expect(windowPhase(w(null, null, false), now)).toBe("disabled");
    expect(windowPhase(w("2026-03-10T00:00:00Z", null), now)).toBe(
      "incomplete",
    );
    expect(
      windowPhase(w("2026-03-12T00:00:00Z", "2026-03-11T00:00:00Z"), now),
    ).toBe("invalid");
    expect(
      windowPhase(w("2026-03-11T00:00:00Z", "2026-03-12T00:00:00Z"), now),
    ).toBe("before");
    expect(
      windowPhase(w("2026-03-10T00:00:00Z", "2026-03-10T14:00:00Z"), now),
    ).toBe("open");
    expect(
      windowPhase(w("2026-03-09T00:00:00Z", "2026-03-10T12:00:00Z"), now),
    ).toBe("after");
  });
  test("countdown formats", () => {
    expect(formatCountdown(30_000)).toBe("under a minute");
    expect(formatCountdown(12 * 60_000)).toBe("12m");
    expect(formatCountdown(190 * 60_000)).toBe("3h 10m");
    expect(formatCountdown(52 * 3_600_000)).toBe("2d 4h");
  });
  test("summary text", () => {
    expect(
      phaseSummary(w("2026-03-10T00:00:00Z", "2026-03-10T14:00:00Z"), now),
    ).toBe("Closes in 2h");
    expect(
      phaseSummary(w("2026-03-12T16:00:00Z", "2026-03-13T00:00:00Z"), now),
    ).toBe("Opens in 2d 4h");
  });
});
