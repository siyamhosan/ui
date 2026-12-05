import { describe, expect, test } from "vitest";

import {
  createStatusRegistry,
  genericStatusRegistry,
  statusLabel,
} from "@/registry/bases/radix/components/status-tone-logic";
import { appStatus } from "@/registry/bases/radix/lib/status-registry";

const VALID = new Set(["success", "warning", "error", "info", "neutral"]);

describe("createStatusRegistry", () => {
  const reg = createStatusRegistry({
    job: { queued: "info", done: "success" },
  });
  test("maps known statuses, unknown is neutral", () => {
    expect(reg.tone("job", "done")).toBe("success");
    expect(reg.tone("job", "mystery")).toBe("neutral");
  });
});

describe("genericStatusRegistry", () => {
  test("ships neutral generic statuses", () => {
    expect(genericStatusRegistry.tone("generic", "failed")).toBe("error");
    expect(genericStatusRegistry.tone("generic", "pending")).toBe("warning");
    expect(genericStatusRegistry.tone("generic", "active")).toBe("success");
  });
});

describe("appStatus", () => {
  test("maps known statuses", () => {
    expect(appStatus.tone("registration", "approved")).toBe("success");
    expect(appStatus.tone("registration", "awaiting_review")).toBe("warning");
    expect(appStatus.tone("hostname", "failed")).toBe("error");
    expect(appStatus.tone("record", "mystery")).toBe("neutral");
  });
  test("every registered tone is valid", () => {
    for (const reg of [appStatus, genericStatusRegistry])
      for (const map of Object.values(reg.map))
        for (const tone of Object.values(map))
          expect(VALID.has(tone)).toBe(true);
  });
});

describe("statusLabel", () => {
  test("humanises", () => {
    expect(statusLabel("awaiting_review")).toBe("Awaiting review");
    expect(statusLabel("cancelled_by_organizer")).toBe(
      "Cancelled by organizer",
    );
    expect(statusLabel("")).toBe("");
  });
});
