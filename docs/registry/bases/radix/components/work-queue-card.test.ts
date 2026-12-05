import { expect, test } from "vitest";

import {
  formatQueueCount,
  queueTone,
} from "@/registry/bases/radix/components/work-queue-card-logic";

test("counts cap at 99+", () => {
  expect(formatQueueCount(0)).toBe("0");
  expect(formatQueueCount(99)).toBe("99");
  expect(formatQueueCount(100)).toBe("99+");
  expect(formatQueueCount(-3)).toBe("0");
});

test("tone defaults from the count, explicit wins", () => {
  expect(queueTone(0)).toBe("clear");
  expect(queueTone(4)).toBe("attention");
  expect(queueTone(4, "urgent")).toBe("urgent");
});

test("countCap overrides the 99 default", () => {
  expect(formatQueueCount(10, 9)).toBe("9+");
  expect(formatQueueCount(9, 9)).toBe("9");
  expect(formatQueueCount(1000, 999)).toBe("999+");
  expect(formatQueueCount(1000, undefined)).toBe("99+");
});
