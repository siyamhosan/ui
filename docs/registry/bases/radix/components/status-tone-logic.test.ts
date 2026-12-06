import { describe, expect, test } from "vitest";

import { statusLabel } from "@/registry/bases/radix/components/status-tone-logic";

describe("statusLabel", () => {
  test("humanises", () => {
    expect(statusLabel("awaiting_review")).toBe("Awaiting review");
    expect(statusLabel("cancelled_by_organizer")).toBe(
      "Cancelled by organizer",
    );
    expect(statusLabel("")).toBe("");
  });
});
