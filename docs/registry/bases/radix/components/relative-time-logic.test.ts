import { expect, test } from "vitest";

import {
  agoText,
  compactAge,
  timeDetails,
} from "@/registry/bases/radix/components/relative-time-logic";

const now = new Date("2026-11-03T12:00:00Z");

test("compactAge picks the largest whole unit", () => {
  expect(compactAge("2026-11-03T11:59:40Z", now)).toBe("now");
  expect(compactAge("2026-11-03T11:55:00Z", now)).toBe("5m");
  expect(compactAge("2026-11-03T09:00:00Z", now)).toBe("3h");
  expect(compactAge("2026-10-31T12:00:00Z", now)).toBe("3d");
  expect(compactAge("2026-09-22T12:00:00Z", now)).toBe("6w");
});

test("future and invalid instants return null", () => {
  expect(compactAge("2026-11-04T00:00:00Z", now)).toBeNull();
  expect(compactAge("nope", now)).toBeNull();
});

test("agoText reads naturally", () => {
  expect(agoText("2026-11-03T11:59:50Z", now)).toBe("just now");
  expect(agoText("2026-11-03T09:00:00Z", now)).toBe("3h ago");
});

test("timeDetails gives relative, local and UTC wording", () => {
  const d = timeDetails("2026-11-03T09:00:00Z", now, "Asia/Dhaka");
  expect(d?.relative).toBe("3h ago");
  expect(d?.utc).toBe("Nov 3, 2026, 9:00 AM UTC");
  expect(d?.local).toContain("3:00 PM");
  expect(d?.iso).toBe("2026-11-03T09:00:00.000Z");
});

test("timeDetails words the future and rejects invalid input", () => {
  expect(timeDetails("2026-11-03T14:00:00Z", now, "UTC")?.relative).toBe(
    "in 2h",
  );
  expect(timeDetails("nope", now)).toBeNull();
});
