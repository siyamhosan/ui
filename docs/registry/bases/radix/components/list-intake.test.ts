import { describe, expect, it } from "vitest";

import {
  confirmText,
  isTooLarge,
  lineRange,
  parseList,
  splitLines,
  summaryText,
  trimLines,
  sameParsed,
} from "@/registry/bases/radix/components/list-intake-logic";

describe("splitLines", () => {
  it("handles mixed line endings and keeps numbering across blanks", () => {
    expect(splitLines("a\r\n\r\nb\rc\nd")).toEqual([
      { line: 1, raw: "a" },
      { line: 3, raw: "b" },
      { line: 4, raw: "c" },
      { line: 5, raw: "d" },
    ]);
  });
  it("ignores a trailing newline and whitespace-only input", () => {
    expect(splitLines("a\n")).toHaveLength(1);
    expect(splitLines("  \n \t ")).toEqual([]);
  });
  it("strips a BOM", () => {
    expect(splitLines("﻿a")[0]?.raw).toBe("a");
  });
  it("splits on extra delimiters within a line", () => {
    expect(splitLines("a,b;c\nd", { delimiters: [",", ";"] })).toEqual([
      { line: 1, raw: "a" },
      { line: 1, raw: "b" },
      { line: 1, raw: "c" },
      { line: 2, raw: "d" },
    ]);
  });
});

describe("parseList", () => {
  const email = (v: string) =>
    /^\S+@\S+\.\S+$/.test(v) ? null : "not an email";
  it("marks later copies as duplicates of the first", () => {
    const r = parseList("a@x.co\nb@x.co\nA@x.co", { validate: email });
    expect(r.valid).toEqual(["a@x.co", "b@x.co"]);
    expect(r.duplicates).toEqual([
      expect.objectContaining({ line: 3, reason: "Same as line 1" }),
    ]);
  });
  it("can be case sensitive", () => {
    expect(parseList("a\nA", { caseSensitive: true }).valid).toEqual([
      "a",
      "A",
    ]);
  });
  it("keeps repeats when dedupe is off", () => {
    expect(parseList("a\na", { dedupe: false }).valid).toEqual(["a", "a"]);
  });
  it("never reports an invalid line as a duplicate", () => {
    const r = parseList("foo@\nfoo@", { validate: email });
    expect(r.invalid).toHaveLength(2);
    expect(r.duplicates).toHaveLength(0);
  });
  it("flags lines over max", () => {
    const r = parseList("a\nb\nc", { max: 2 });
    expect(r.valid).toEqual(["a", "b"]);
    expect(r.truncated).toBe(true);
    expect(r.invalid[0]).toMatchObject({
      line: 3,
      reason: "Over the limit of 2",
    });
  });
  it("normalises before validating", () => {
    expect(
      parseList(" a ", { normalize: (s) => s.trim().toUpperCase() }).valid,
    ).toEqual(["A"]);
  });
  it("parses 10k lines quickly", () => {
    const text = Array.from({ length: 10000 }, (_, i) => `id-${i}`).join("\n");
    const start = performance.now();
    expect(parseList(text).valid).toHaveLength(10000);
    expect(performance.now() - start).toBeLessThan(250);
  });
});

describe("summaryText", () => {
  it("omits zero parts", () => {
    expect(summaryText(parseList("a\nb"))).toBe("2 valid.");
  });
  it("lists every part", () => {
    expect(
      summaryText(
        parseList("a\na\nb", { validate: (v) => (v === "b" ? "x" : null) }),
      ),
    ).toBe("1 valid, 1 duplicate removed, 1 invalid.");
  });
  it("says so when empty", () => {
    expect(summaryText(parseList(""))).toBe("Nothing to add yet.");
  });
});

describe("confirmText", () => {
  it("pluralises the noun", () => {
    expect(confirmText(1, { one: "code", many: "codes" })).toBe("Add 1 code");
    expect(confirmText(128, { one: "code", many: "codes" })).toBe(
      "Add 128 codes",
    );
  });
});

describe("lineRange", () => {
  it("finds first, middle and last lines", () => {
    const text = "ab\ncde\nf";
    expect(lineRange(text, 1)).toEqual([0, 2]);
    expect(lineRange(text, 2)).toEqual([3, 6]);
    expect(lineRange(text, 3)).toEqual([7, 8]);
  });
  it("handles CRLF", () => {
    expect(lineRange("ab\r\ncd", 2)).toEqual([4, 6]);
  });
  it("clamps past the end", () => {
    expect(lineRange("ab", 5)).toEqual([2, 2]);
  });
});

describe("isTooLarge and trimLines", () => {
  it("counts bytes, not characters", () => {
    expect(isTooLarge("日本", 5)).toBe(true);
    expect(isTooLarge("ab", 5)).toBe(false);
    expect(isTooLarge({ size: 10 }, 5)).toBe(true);
    expect(isTooLarge("abc", undefined)).toBe(false);
  });
  it("trims lines and drops blanks", () => {
    expect(trimLines(" a \n\n b\r\n")).toBe("a\nb");
  });
});

describe("sameParsed", () => {
  it("treats separate parses of the same text as equal", () => {
    expect(sameParsed(parseList("a\nb\na"), parseList("a\nb\na"))).toBe(true);
  });
  it("detects changed lines", () => {
    expect(sameParsed(parseList("a\nb"), parseList("a\nc"))).toBe(false);
    expect(sameParsed(parseList("a\nb"), parseList("a"))).toBe(false);
  });
});
