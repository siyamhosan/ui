import { expect, test } from "vitest";

import {
  effectiveStatus,
  exportActions,
  normalizeStatus,
} from "@/registry/bases/radix/components/export-job-list-logic";

test("actions per status", () => {
  expect(exportActions("ready")).toEqual({ download: true, retry: false });
  expect(exportActions("failed")).toEqual({ download: false, retry: true });
  expect(exportActions("running")).toEqual({ download: false, retry: false });
});

test("ready past expiry reads as expired", () => {
  const now = new Date("2026-11-03T00:00:00Z");
  expect(effectiveStatus("ready", "2026-11-02T00:00:00Z", now)).toBe("expired");
  expect(effectiveStatus("ready", "2026-11-04T00:00:00Z", now)).toBe("ready");
  expect(effectiveStatus("failed", "2026-11-02T00:00:00Z", now)).toBe("failed");
});

test("retryOn decides which states offer a retry", () => {
  expect(exportActions("expired").retry).toBe(true);
  expect(exportActions("expired", ["failed"]).retry).toBe(false);
  expect(exportActions("failed", ["failed"]).retry).toBe(true);
});

test("statusAlias maps domain statuses onto the known set", () => {
  expect(normalizeStatus("completed", { completed: "ready" })).toBe("ready");
  expect(normalizeStatus("failed", { completed: "ready" })).toBe("failed");
  expect(normalizeStatus("weird")).toBe("queued");
});
