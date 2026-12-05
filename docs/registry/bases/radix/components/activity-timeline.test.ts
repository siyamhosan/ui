import { expect, test } from "vitest";

import {
  type ActivityEvent,
  centeredScrollTop,
  groupByDay,
  relativeDayLabel,
  UNDATED_DAY,
} from "@/registry/bases/radix/components/activity-timeline-logic";

const ev = (id: string, at: string): ActivityEvent => ({
  id,
  at,
  actor: "a",
  action: "did",
});

test("groups by UTC day, newest first", () => {
  const out = groupByDay([
    ev("1", "2026-11-01T10:00:00Z"),
    ev("2", "2026-11-02T09:00:00Z"),
    ev("3", "2026-11-02T18:00:00Z"),
    ev("bad", "nope"),
  ]);
  expect(out.map((d) => d.day)).toEqual([
    "2026-11-02",
    "2026-11-01",
    UNDATED_DAY,
  ]);
  expect(out[0]?.events.map((e) => e.id)).toEqual(["3", "2"]);
});

test("events without a usable time are kept in an undated group", () => {
  const out = groupByDay([
    { id: "x", action: "synced" },
    ev("1", "2026-11-01T10:00:00Z"),
    { id: "y", at: "nope", action: "synced" },
  ]);
  expect(out.map((d) => d.day)).toEqual(["2026-11-01", UNDATED_DAY]);
  expect(out[1]?.events.map((e) => e.id)).toEqual(["x", "y"]);
});

test("sort none keeps the caller's order and groups neighbours", () => {
  const out = groupByDay(
    [
      ev("1", "2026-11-01T10:00:00Z"),
      ev("2", "2026-11-02T10:00:00Z"),
      ev("3", "2026-11-02T08:00:00Z"),
      { id: "u", action: "x" },
    ],
    "UTC",
    "none",
  );
  expect(out.map((d) => d.day)).toEqual([
    "2026-11-01",
    "2026-11-02",
    UNDATED_DAY,
  ]);
  expect(out[1]?.events.map((e) => e.id)).toEqual(["2", "3"]);
});

test("relative labels", () => {
  const now = new Date("2026-11-03T12:00:00Z");
  expect(relativeDayLabel("2026-11-03", now)).toBe("Today");
  expect(relativeDayLabel("2026-11-02", now)).toBe("Yesterday");
  expect(relativeDayLabel("2026-10-30", now)).toBeNull();
});

test("groups by the given time zone", () => {
  // 23:30 UTC on the 2nd is already the 3rd in Tokyo.
  const events = [ev("1", "2026-11-02T23:30:00Z")];
  expect(groupByDay(events, "UTC")[0]?.day).toBe("2026-11-02");
  expect(groupByDay(events, "Asia/Tokyo")[0]?.day).toBe("2026-11-03");
});

test("relative labels respect the time zone", () => {
  const now = new Date("2026-11-02T23:30:00Z");
  expect(relativeDayLabel("2026-11-02", now, "UTC")).toBe("Today");
  expect(relativeDayLabel("2026-11-03", now, "Asia/Tokyo")).toBe("Today");
  expect(relativeDayLabel("2026-11-02", now, "Asia/Tokyo")).toBe("Yesterday");
});

test("sort none can repeat a day, so renderers must not key groups by day", () => {
  const out = groupByDay(
    [
      ev("1", "2026-11-01T10:00:00Z"),
      ev("2", "2026-11-02T10:00:00Z"),
      ev("3", "2026-11-01T08:00:00Z"),
    ],
    "UTC",
    "none",
  );
  expect(out.map((d) => d.day)).toEqual([
    "2026-11-01",
    "2026-11-02",
    "2026-11-01",
  ]);
});

test("yesterday is a calendar day even across a DST change", () => {
  // US fall-back: Nov 1 2026 has 25 hours in New York.
  const now = new Date("2026-11-02T01:30:00-05:00");
  expect(relativeDayLabel("2026-11-01", now, "America/New_York")).toBe(
    "Yesterday",
  );
});

test("centres an item in its scroll container", () => {
  const box = { scrollTop: 100, clientHeight: 200, top: 50 };
  expect(centeredScrollTop(box, { top: 450, height: 40 })).toBe(420);
  expect(centeredScrollTop(box, { top: 0, height: 40 })).toBe(0);
});
