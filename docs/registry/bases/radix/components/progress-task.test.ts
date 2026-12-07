import { expect, test } from "vitest";

import {
  STATUS,
  STEP,
  taskProgress,
} from "@/registry/bases/radix/components/progress-task-logic";

test("succeeded is 100 and queued 0 regardless of percent", () => {
  expect(taskProgress("succeeded", 10)).toBe(100);
  expect(taskProgress("queued", 80)).toBe(0);
});

test("running without percent is indeterminate", () => {
  expect(taskProgress("running")).toBeUndefined();
  expect(taskProgress("running", 30)).toBe(30);
});

test("failed keeps where it stopped, else 0", () => {
  expect(taskProgress("failed", 50)).toBe(50);
  expect(taskProgress("failed")).toBe(0);
});

test("every step state has a spoken word and icon", () => {
  for (const state of ["pending", "running", "done", "failed"] as const) {
    expect(STEP[state].word.length).toBeGreaterThan(0);
    expect(STEP[state].icon).toBeDefined();
  }
});

test("every status has a label", () => {
  for (const s of Object.values(STATUS)) expect(s.label).not.toBe("");
});

test("bar tone follows the task status", () => {
  expect(STATUS.succeeded.bar).toBe("success");
  expect(STATUS.failed.bar).toBe("error");
  expect(STATUS.running.bar).toBe("info");
  expect(STATUS.queued.bar).toBe("default");
});
