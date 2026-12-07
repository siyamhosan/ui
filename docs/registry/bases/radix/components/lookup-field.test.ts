import { describe, expect, it } from "vitest";

import {
  createLatestGuard,
  nextActive,
  normalizeQuery,
  normalizers,
  shouldSearch,
  statusMessage,
} from "@/registry/bases/radix/components/lookup-field-logic";

describe("createLatestGuard", () => {
  it("drops a response that resolves after a newer request", () => {
    const guard = createLatestGuard();
    const first = guard.next();
    const second = guard.next();
    expect(guard.isCurrent(first)).toBe(false);
    expect(guard.isCurrent(second)).toBe(true);
  });
  it("cancel makes every pending token stale", () => {
    const guard = createLatestGuard();
    const token = guard.next();
    guard.cancel();
    expect(guard.isCurrent(token)).toBe(false);
  });
});

describe("shouldSearch", () => {
  it("does not run for whitespace or short text", () => {
    expect(shouldSearch("   ", 2).run).toBe(false);
    expect(shouldSearch("a", 2)).toEqual({
      run: false,
      hint: "Type 2 or more characters",
    });
  });
  it("runs once the minimum is met", () => {
    expect(shouldSearch(" ab ", 2)).toEqual({ run: true });
  });
  it("reports a failing kind validation as invalid", () => {
    const kind = {
      validate: (q: string) => (/^\d+$/.test(q) ? null : "Digits only"),
    };
    expect(shouldSearch("ab", 2, kind)).toEqual({
      run: false,
      hint: "Digits only",
      invalid: true,
    });
    expect(shouldSearch("12", 2, kind).run).toBe(true);
  });
});

describe("normalizeQuery", () => {
  it("trims by default", () => {
    expect(normalizeQuery(undefined, "  Jane ")).toBe("Jane");
  });
  it("applies the kind's normalizer", () => {
    expect(
      normalizeQuery({ normalize: normalizers.email }, " Jane@Example.COM "),
    ).toBe("jane@example.com");
    expect(
      normalizeQuery({ normalize: normalizers.phone }, "(555) 010-2030"),
    ).toBe("5550102030");
  });
});

describe("statusMessage", () => {
  it("covers each phase", () => {
    expect(statusMessage({ phase: "idle" })).toBe("");
    expect(
      statusMessage({ phase: "hint", hint: "Type 2 or more characters" }),
    ).toBe("Type 2 or more characters");
    expect(statusMessage({ phase: "loading" })).toBe("Searching");
    expect(statusMessage({ phase: "results", count: 1 })).toBe("1 result");
    expect(statusMessage({ phase: "results", count: 3 })).toBe("3 results");
    expect(
      statusMessage({ phase: "empty", query: "zed", kindLabel: "Email" }),
    ).toBe('No match for "zed" in email');
    expect(statusMessage({ phase: "empty", query: "zed" })).toBe(
      'No match for "zed"',
    );
    expect(statusMessage({ phase: "error" })).toBe("Search failed");
    expect(statusMessage({ phase: "selected", selectedName: "Jane Doe" })).toBe(
      "Selected Jane Doe",
    );
  });
});

describe("nextActive", () => {
  it("wraps in both directions", () => {
    expect(nextActive(-1, 3, "ArrowDown")).toBe(0);
    expect(nextActive(2, 3, "ArrowDown")).toBe(0);
    expect(nextActive(-1, 3, "ArrowUp")).toBe(2);
    expect(nextActive(0, 3, "ArrowUp")).toBe(2);
  });
  it("jumps to the ends and handles an empty list", () => {
    expect(nextActive(1, 3, "Home")).toBe(0);
    expect(nextActive(1, 3, "End")).toBe(2);
    expect(nextActive(0, 0, "ArrowDown")).toBe(-1);
  });
});
