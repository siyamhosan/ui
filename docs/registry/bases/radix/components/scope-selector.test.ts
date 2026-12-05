import { describe, expect, test } from "vitest";

import {
  normalizeScope,
  presentationFor,
  scopeCorrection,
} from "@/registry/bases/radix/components/scope-selector-logic";

const opts = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
];

describe("scope selector", () => {
  test("presentation", () => {
    expect(presentationFor(3, "auto")).toBe("segmented");
    expect(presentationFor(5, "auto")).toBe("select");
    expect(presentationFor(9, "segmented")).toBe("segmented");
  });
  test("normalize", () => {
    expect(normalizeScope("a", opts, true)).toBe("a");
    expect(normalizeScope("gone", opts, true)).toBe("");
    expect(normalizeScope("gone", opts, false)).toBe("a");
    expect(normalizeScope("", opts, false)).toBe("a");
  });
});

describe("scopeCorrection", () => {
  test("reports the fallback for a scope that no longer exists", () => {
    expect(scopeCorrection("gone", opts, true)).toBe("");
    expect(scopeCorrection("gone", opts, false)).toBe("a");
    expect(scopeCorrection("", opts, false)).toBe("a");
  });
  test("nothing to report for a valid scope", () => {
    expect(scopeCorrection("b", opts, true)).toBeNull();
    expect(scopeCorrection("", opts, true)).toBeNull();
  });
  test("never clears a stored scope while options are still loading", () => {
    expect(scopeCorrection("b", [], true)).toBeNull();
    expect(scopeCorrection("b", [], false)).toBeNull();
  });
});
