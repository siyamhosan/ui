import { describe, expect, test } from "vitest";

import {
  resolveCommit,
  shouldRelease,
} from "@/registry/bases/radix/components/inline-edit-logic";

const required = (v: string) => (v ? null : "Required");

describe("resolveCommit", () => {
  test("unchanged (ignoring whitespace) is a noop", () => {
    expect(resolveCommit("  Project A ", "Project A")).toEqual({
      kind: "noop",
    });
  });
  test("validation failure is reported", () => {
    expect(resolveCommit("  ", "Project A", required)).toEqual({
      kind: "invalid",
      message: "Required",
    });
  });
  test("valid change saves the trimmed value", () => {
    expect(resolveCommit(" Project B ", "Project A", required)).toEqual({
      kind: "save",
      value: "Project B",
    });
  });
});

describe("shouldRelease", () => {
  const held = { next: "B", base: "A" };
  test("holds while saving or until the parent catches up", () => {
    expect(shouldRelease(held, "A", true)).toBe(false);
    expect(shouldRelease(held, "A", false)).toBe(false);
  });
  test("releases when value equals the saved one or moved elsewhere", () => {
    expect(shouldRelease(held, "B", false)).toBe(true);
    expect(shouldRelease(held, "C", false)).toBe(true);
  });
  test("nothing held, nothing to release", () => {
    expect(shouldRelease(null, "A", false)).toBe(false);
  });
});
