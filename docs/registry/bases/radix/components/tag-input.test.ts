import { describe, expect, it } from "vitest";

import {
  addTokens,
  editToken,
  isEmail,
  isInteger,
  matches,
  moveFocus,
  removeAt,
  summarize,
  tokenize,
} from "@/registry/bases/radix/components/tag-input-logic";

describe("tokenize", () => {
  it("splits on the default delimiters and keeps the partial", () => {
    expect(tokenize("a,b;c\nd")).toEqual({
      tokens: ["a", "b", "c"],
      partial: "d",
    });
  });
  it("skips empty tokens", () => {
    expect(tokenize("  , ,")).toEqual({ tokens: [], partial: "" });
  });
  it("returns an empty partial after a trailing delimiter", () => {
    expect(tokenize("a,b,")).toEqual({ tokens: ["a", "b"], partial: "" });
  });
  it("keeps quoted values whole", () => {
    expect(tokenize('"a, b",c,')).toEqual({
      tokens: ["a, b", "c"],
      partial: "",
    });
  });
  it("handles CRLF", () => {
    expect(tokenize("a\r\nb\r\n").tokens).toEqual(["a", "b"]);
  });
  it("splits on spaces when asked", () => {
    expect(tokenize("a b  c", [","], { splitOnSpace: true }).tokens).toEqual([
      "a",
      "b",
    ]);
  });
  it("keeps unicode", () => {
    expect(tokenize("zoë,日本,").tokens).toEqual(["zoë", "日本"]);
  });
  it("handles a very long paste", () => {
    const text = Array.from({ length: 5000 }, (_, i) => `v${i}`).join(",");
    const r = tokenize(text);
    expect(r.tokens).toHaveLength(4999);
    expect(r.partial).toBe("v4999");
  });
});

describe("addTokens", () => {
  it("normalises and preserves order", () => {
    const r = addTokens(["a"], [" B ", "c"], {
      normalize: (s) => s.trim().toLowerCase(),
    });
    expect(r.next).toEqual(["a", "b", "c"]);
    expect(r.added).toEqual(["b", "c"]);
  });
  it("rejects duplicates case-insensitively by default", () => {
    const r = addTokens(["Foo"], ["foo"]);
    expect(r.rejected).toEqual([{ token: "foo", reason: "duplicate" }]);
  });
  it("can be case sensitive", () => {
    expect(
      addTokens(["Foo"], ["foo"], { caseSensitiveDuplicates: true }).added,
    ).toEqual(["foo"]);
  });
  it("allows duplicates when asked", () => {
    expect(addTokens(["a"], ["a"], { allowDuplicates: true }).next).toEqual([
      "a",
      "a",
    ]);
  });
  it("accepts part of a batch up to max", () => {
    const r = addTokens(["a"], ["b", "c", "d"], { max: 3 });
    expect(r.next).toEqual(["a", "b", "c"]);
    expect(r.rejected).toEqual([{ token: "d", reason: "max" }]);
  });
  it("keeps invalid tokens flagged by default", () => {
    const r = addTokens([], ["x@y.co", "nope"], { validate: isEmail });
    expect(r.next).toEqual(["x@y.co", "nope"]);
    expect(r.invalid).toEqual([{ token: "nope", reason: "not an email" }]);
  });
  it("rejects invalid tokens when allowInvalid is false", () => {
    const r = addTokens([], ["nope"], {
      validate: isEmail,
      allowInvalid: false,
    });
    expect(r.next).toEqual([]);
    expect(r.rejected[0]).toMatchObject({
      reason: "invalid",
      message: "not an email",
    });
  });
  it("flags tokens over maxLength", () => {
    expect(addTokens([], ["abcdef"], { maxLength: 3 }).invalid).toHaveLength(1);
  });
  it("ignores blanks", () => {
    expect(addTokens(["a"], ["  ", ""]).next).toEqual(["a"]);
  });
  it("does not mutate the input", () => {
    const cur = ["a"];
    addTokens(cur, ["b"]);
    expect(cur).toEqual(["a"]);
  });
});

describe("removeAt and moveFocus", () => {
  it("removes by index", () => {
    expect(removeAt(["a", "b", "c"], 1)).toEqual(["a", "c"]);
  });
  it("moves from the input to the last chip", () => {
    expect(moveFocus("input", "ArrowLeft", 3)).toBe(2);
    expect(moveFocus("input", "ArrowLeft", 0)).toBe("input");
  });
  it("moves between chips and back to the input", () => {
    expect(moveFocus(1, "ArrowLeft", 3)).toBe(0);
    expect(moveFocus(0, "ArrowLeft", 3)).toBe(0);
    expect(moveFocus(1, "ArrowRight", 3)).toBe(2);
    expect(moveFocus(2, "ArrowRight", 3)).toBe("input");
    expect(moveFocus(2, "Home", 3)).toBe(0);
    expect(moveFocus(0, "End", 3)).toBe("input");
  });
});

describe("editToken", () => {
  it("replaces a chip", () => {
    expect(editToken(["a", "b"], 0, " c ")).toEqual({
      next: ["c", "b"],
      error: null,
    });
  });
  it("removes the chip when emptied", () => {
    expect(editToken(["a", "b"], 0, " ").next).toEqual(["b"]);
  });
  it("rejects a collision with another chip", () => {
    expect(editToken(["a", "b"], 0, "B")).toEqual({
      next: ["a", "b"],
      error: "duplicate",
    });
  });
  it("allows keeping the same value", () => {
    expect(editToken(["a", "b"], 0, "a").error).toBeNull();
  });
});

describe("summarize", () => {
  it("lists each part", () => {
    const r = addTokens(["a"], ["a", "b", "bad", "c"], {
      validate: matches(/^[a-c]$/, "bad"),
    });
    expect(summarize(r)).toBe("3 added, 1 duplicate skipped, 1 invalid");
  });
  it("counts tokens over the limit", () => {
    expect(summarize(addTokens([], ["a", "b"], { max: 1 }))).toBe(
      "1 added, 1 over the limit skipped",
    );
  });
  it("says so when nothing happened", () => {
    expect(summarize(addTokens([], []))).toBe("Nothing added");
  });
});

describe("validators", () => {
  it("isEmail", () => {
    expect(isEmail("a@b.co")).toBeNull();
    expect(isEmail("a@b")).toBe("not an email");
  });
  it("isInteger", () => {
    const v = isInteger({ min: 1, max: 1000 });
    expect(v("10")).toBeNull();
    expect(v("0")).toBe("below 1");
    expect(v("1001")).toBe("above 1000");
    expect(v("1.5")).toBe("not a whole number");
  });
});
