import { expect, test } from "vitest";

import {
  etaText,
  jobSegments,
  jobState,
} from "@/registry/bases/radix/components/job-progress-logic";

test("segments clamp overflow and negatives", () => {
  const s = jobSegments({ total: 10, succeeded: 8, failed: 4, cancelled: -2 });
  expect(s.processed).toBe(10);
  expect(s.succeeded).toBe(8);
  expect(s.failed).toBe(2);
  expect(s.remaining).toBe(0);
});

test("zero total is safe", () => {
  const s = jobSegments({ total: 0, succeeded: 0 });
  expect(s.donePct).toBe(0);
  expect(s.pct.remaining).toBe(0);
});

test("percentages", () => {
  const s = jobSegments({ total: 200, succeeded: 50, failed: 10 });
  expect(s.pct.succeeded).toBe(25);
  expect(s.donePct).toBe(30);
});

test("state roll-up", () => {
  expect(jobState(jobSegments({ total: 5, succeeded: 0 }))).toBe("queued");
  expect(jobState(jobSegments({ total: 5, succeeded: 2 }))).toBe("running");
  expect(jobState(jobSegments({ total: 5, succeeded: 2 }), "paused")).toBe(
    "paused",
  );
  expect(jobState(jobSegments({ total: 5, succeeded: 5 }))).toBe("completed");
  expect(jobState(jobSegments({ total: 5, succeeded: 4, failed: 1 }))).toBe(
    "completed-with-failures",
  );
  expect(jobState(jobSegments({ total: 5, succeeded: 0, cancelled: 5 }))).toBe(
    "cancelled",
  );
});

test("eta", () => {
  expect(etaText(100, 0)).toBeNull();
  expect(etaText(30, 10)).toBe("about 3 min left");
  expect(etaText(5, 10)).toBe("less than a minute left");
});

test("failed and cancelled hints win over remaining work", () => {
  const s = jobSegments({ total: 10, succeeded: 3, failed: 1 });
  expect(jobState(s, "failed")).toBe("failed");
  expect(jobState(s, "cancelled")).toBe("cancelled");
  expect(jobState(s, "running")).toBe("running");
});
