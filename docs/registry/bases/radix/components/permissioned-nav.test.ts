import { describe, expect, test } from "vitest";

import {
  applyPermissions,
  reachableKey,
} from "@/registry/bases/radix/components/permissioned-nav-logic";

const items = [
  { key: "a", label: "A", href: "#a" },
  { key: "b", label: "B", href: "#b", permission: "billing.read" },
];

describe("permissioned nav", () => {
  test("hide removes denied items", () => {
    const out = applyPermissions(items, () => false);
    expect(out[0]?.hidden).toBeUndefined();
    expect(out[1]?.hidden).toBe(true);
    expect("permission" in (out[1] ?? {})).toBe(false);
  });
  test("lock keeps them with a reason", () => {
    const out = applyPermissions(items, () => false, { denied: "lock" });
    expect(out[1]).toMatchObject({
      disabled: true,
      disabledReason: "Requires billing.read",
    });
  });
  test("allowed items are untouched", () => {
    const out = applyPermissions(items, (p) => p === "billing.read", {
      denied: "lock",
    });
    expect(out[1]?.disabled).toBeUndefined();
  });
  test("reachableKey falls back", () => {
    const out = applyPermissions(items, () => false);
    expect(reachableKey(out, "b")).toBe("a");
    expect(reachableKey(out, "a")).toBe("a");
    expect(reachableKey([], "x")).toBeUndefined();
  });
});
