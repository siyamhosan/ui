import { describe, expect, it } from "vitest";

import {
  metaLine,
  pagerAnnouncement,
  splitActions,
  truncateDescription,
} from "@/registry/bases/radix/components/page-header-logic";

const ids = (list: { id: string }[]) => list.map((a) => a.id);

describe("splitActions", () => {
  it("handles none and one", () => {
    expect(splitActions([], { isPhone: false })).toEqual({
      inline: [],
      overflow: [],
    });
    const out = splitActions([{ id: "a" }], { isPhone: false });
    expect(ids(out.inline)).toEqual(["a"]);
    expect(out.overflow).toEqual([]);
  });

  it("moves extra actions to the overflow on desktop", () => {
    const out = splitActions([{ id: "a" }, { id: "b" }, { id: "c" }], {
      isPhone: false,
      overflowAfter: 2,
    });
    expect(ids(out.inline)).toEqual(["a", "b"]);
    expect(ids(out.overflow)).toEqual(["c"]);
  });

  it("puts everything in the overflow on phones", () => {
    const out = splitActions([{ id: "a" }, { id: "b" }], { isPhone: true });
    expect(out.inline).toEqual([]);
    expect(ids(out.overflow)).toEqual(["a", "b"]);
  });

  it("returns nothing when all are hidden", () => {
    const out = splitActions([{ id: "a", hidden: true }], { isPhone: false });
    expect(out).toEqual({ inline: [], overflow: [] });
  });

  it("sends destructive actions last in the overflow, even when first", () => {
    const out = splitActions(
      [{ id: "del", destructive: true }, { id: "a" }, { id: "b" }, { id: "c" }],
      { isPhone: false, overflowAfter: 2 },
    );
    expect(ids(out.inline)).toEqual(["a", "b"]);
    expect(ids(out.overflow)).toEqual(["c", "del"]);
  });
});

describe("pagerAnnouncement", () => {
  it("announces the position", () => {
    expect(pagerAnnouncement(2, 12, "Order")).toBe("Order 3 of 12");
  });
  it("clamps the index and blanks an empty set", () => {
    expect(pagerAnnouncement(99, 4, "Order")).toBe("Order 4 of 4");
    expect(pagerAnnouncement(-3, 4, "Order")).toBe("Order 1 of 4");
    expect(pagerAnnouncement(0, 0, "Order")).toBe("");
  });
});

describe("metaLine", () => {
  it("drops falsy parts", () => {
    expect(metaLine(["INV-2041", false, null, "", "Mina"])).toEqual([
      "INV-2041",
      "Mina",
    ]);
  });
  it("returns an empty list when all are falsy", () => {
    expect(metaLine([false, null, undefined, ""])).toEqual([]);
  });
});

describe("truncateDescription", () => {
  it("keeps short text", () => {
    expect(truncateDescription("short text", 20)).toBe("short text");
  });
  it("cuts on a word boundary", () => {
    expect(truncateDescription("alpha beta gamma delta", 13)).toBe(
      "alpha beta",
    );
    expect(truncateDescription("alpha beta gamma", 10)).toBe("alpha beta");
  });
  it("falls back to a hard cut for one long word", () => {
    expect(truncateDescription("abcdefghijkl", 5)).toBe("abcde");
  });
});
