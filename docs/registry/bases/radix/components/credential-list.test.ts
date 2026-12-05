import { describe, expect, test } from "vitest";

import {
  addedLabel,
  atCap,
  capLabel,
  lastUsedLabel,
  revocableOthers,
  revokeVerb,
} from "@/registry/bases/radix/components/credential-list-logic";

describe("credential list logic", () => {
  test("verbs", () => {
    expect(revokeVerb("passkey")).toBe("Remove");
    expect(revokeVerb("session")).toBe("Revoke");
  });
  test("others exclude current", () => {
    const items = [
      { id: "a", kind: "session" as const, current: true },
      { id: "b", kind: "session" as const },
    ];
    expect(revocableOthers(items).map((i) => i.id)).toEqual(["b"]);
  });
  test("cap", () => {
    expect(atCap(3, 3)).toBe(true);
    expect(atCap(2, 3)).toBe(false);
    expect(atCap(9)).toBe(false);
    expect(capLabel(2, 3)).toBe("2 of 3 used");
    expect(capLabel(2)).toBe("2 used");
  });
});

describe("usage copy", () => {
  test("never used only when lastUsedAt is null", () => {
    expect(lastUsedLabel(null)).toBe("never");
    expect(lastUsedLabel(undefined)).toBe("hidden");
    expect(lastUsedLabel("2026-01-01T00:00:00Z")).toBe("date");
  });
  test("added shows only with a createdAt", () => {
    expect(addedLabel(undefined)).toBe(false);
    expect(addedLabel(null)).toBe(false);
    expect(addedLabel("2026-01-01T00:00:00Z")).toBe(true);
  });
});
