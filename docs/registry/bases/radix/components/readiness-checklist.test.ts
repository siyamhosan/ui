import { expect, test } from "vitest";

import {
  readinessHeadline,
  type ReadinessItem,
  summarizeReadiness,
  visibleReadiness,
} from "@/registry/bases/radix/components/readiness-checklist-logic";

const items: ReadinessItem[] = [
  { id: "a", state: "done", label: "A" },
  { id: "b", state: "blocked", label: "B" },
  { id: "c", state: "skipped", label: "C" },
  { id: "d", state: "warn", label: "D" },
];

test("skipped items are excluded from totals", () => {
  const s = summarizeReadiness(items);
  expect(s).toMatchObject({ done: 1, total: 3, blocked: 1, warn: 1 });
  expect(s.percent).toBe(33);
  expect(s.allDone).toBe(false);
});

test("allDone needs at least one counted item", () => {
  expect(summarizeReadiness([]).allDone).toBe(false);
  expect(
    summarizeReadiness([
      { id: "a", state: "done", label: "A" },
      { id: "c", state: "skipped", label: "C" },
    ]).allDone,
  ).toBe(true);
});

test("onlyOpen hides done and skipped", () => {
  expect(visibleReadiness(items, true).map((i) => i.id)).toEqual(["b", "d"]);
  expect(visibleReadiness(items, false)).toHaveLength(4);
});

test("headline", () => {
  expect(readinessHeadline(summarizeReadiness(items))).toBe(
    "1 of 3 ready, 1 blocked",
  );
  expect(readinessHeadline(summarizeReadiness([]))).toBe("Nothing to check");
});

test("only optional warnings left: ready, with the count to look at", () => {
  const warnOnly = summarizeReadiness([
    { id: "a", state: "done", label: "A" },
    { id: "d", state: "warn", label: "D" },
  ]);
  expect(readinessHeadline(warnOnly, "Ready to go live")).toBe(
    "Ready to go live; 1 optional item needs attention",
  );
  const two = summarizeReadiness([
    { id: "d", state: "warn", label: "D" },
    { id: "e", state: "warn", label: "E" },
  ]);
  expect(readinessHeadline(two)).toBe("Ready; 2 optional items need attention");
  // A blocker or an unfinished check is not ready.
  expect(readinessHeadline(summarizeReadiness(items))).toBe(
    "1 of 3 ready, 1 blocked",
  );
});
