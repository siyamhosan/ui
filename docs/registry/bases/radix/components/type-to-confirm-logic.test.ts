import { describe, expect, test } from "vitest";

import {
  confirmPhraseFor,
  deleteCopy,
} from "@/registry/bases/radix/components/type-to-confirm-logic";

describe("confirmPhraseFor", () => {
  test("trims and collapses whitespace", () => {
    expect(confirmPhraseFor("  Spring   Open\t2026 ")).toBe("Spring Open 2026");
  });
  test("keeps case and punctuation exactly", () => {
    expect(confirmPhraseFor("Acme, Inc.")).toBe("Acme, Inc.");
  });
});

describe("deleteCopy", () => {
  test("builds title and label from kind and normalised name", () => {
    const c = deleteCopy("project", " Spring  Open ");
    expect(c.phrase).toBe("Spring Open");
    expect(c.title).toBe("Delete project “Spring Open”?");
    expect(c.confirmLabel).toBe("Delete project");
  });
  test("takes a custom verb", () => {
    const c = deleteCopy("workspace", "Acme", "Archive");
    expect(c.title).toBe("Archive workspace “Acme”?");
    expect(c.confirmLabel).toBe("Archive workspace");
  });
});
