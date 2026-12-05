import { expect, test } from "vitest";

import {
  cadenceText,
  compactUpdatedLabel,
  deriveLiveState,
  refreshStatus,
  updatedLabel,
} from "@/registry/bases/radix/components/live-logic";

test("deriveLiveState precedence", () => {
  const base = { now: 100_000, staleAfterMs: 10_000 };
  expect(deriveLiveState({ ...base, online: false, error: true })).toBe(
    "offline",
  );
  expect(deriveLiveState({ ...base, error: true, lastEventAt: 99_000 })).toBe(
    "error",
  );
  expect(deriveLiveState({ ...base })).toBe("idle");
  expect(deriveLiveState({ ...base, lastEventAt: 95_000 })).toBe("live");
  expect(deriveLiveState({ ...base, lastEventAt: 80_000 })).toBe("stale");
});

test("cadenceText", () => {
  expect(cadenceText(4000)).toBe("every 4s");
  expect(cadenceText(300)).toBe("every 1s");
  expect(cadenceText(120_000)).toBe("every 2m");
  expect(cadenceText(0)).toBe("manual");
});

test("refreshStatus", () => {
  expect(
    refreshStatus({ intervalMs: 4000, error: true, paused: true }).text,
  ).toBe("Couldn't refresh");
  expect(refreshStatus({ intervalMs: 4000, paused: true }).text).toBe("Paused");
  expect(refreshStatus({ intervalMs: 4000, fetching: true }).text).toBe(
    "Updating",
  );
  expect(refreshStatus({ intervalMs: 4000 }).text).toBe("Live, every 4s");
  // Nothing polls it: not "Live"; the dot does not pulse.
  expect(refreshStatus({ intervalMs: 0 })).toEqual({
    state: "idle",
    text: "Manual refresh",
  });
  expect(refreshStatus({ intervalMs: 0, fetching: true }).text).toBe(
    "Updating",
  );
});

test("updatedLabel: old data kept after a failed refresh says what it is", () => {
  expect(updatedLabel(false)).toBe("Updated");
  expect(updatedLabel(true)).toBe("Showing data from");
});

test("compactUpdatedLabel: short text for the one-button form", () => {
  expect(compactUpdatedLabel(false)).toBe("Updated");
  expect(compactUpdatedLabel(true)).toBe(
    "Couldn't refresh · showing data from",
  );
});
