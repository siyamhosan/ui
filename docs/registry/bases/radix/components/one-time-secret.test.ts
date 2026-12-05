import { describe, expect, it } from "vitest";

import {
  maskLines,
  secretCopyValue,
  secretLines,
} from "@/registry/bases/radix/components/one-time-secret-logic";

describe("secretLines", () => {
  it("splits on LF and CRLF and drops trailing blanks", () => {
    expect(secretLines("a\r\nb\n\n")).toEqual(["a", "b"]);
    expect(secretLines("")).toEqual([""]);
  });
});

describe("maskLines", () => {
  it("masks each line fully, keeps blank lines, caps the dots", () => {
    expect(maskLines("ab\n\ncde")).toEqual(["••", "", "•••"]);
    expect(maskLines("x".repeat(40))[0]).toHaveLength(24);
  });
  it("never leaks a character", () => {
    expect(maskLines("user: bob\npass: hunter2").join("")).not.toMatch(
      /[a-z0-9]/i,
    );
  });
});

describe("secretCopyValue", () => {
  it("prefers copyValue (e.g. TSV) over the shown value", () => {
    expect(secretCopyValue("a\nb", "a\tb")).toBe("a\tb");
    expect(secretCopyValue("a\nb")).toBe("a\nb");
    expect(secretCopyValue("a", "")).toBe("");
  });
});
