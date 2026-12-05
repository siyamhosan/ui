import { describe, expect, test } from "vitest";

import {
  EMPTY_SELECTION,
  isSelected,
  modifierClickSelection,
  nextAnchor,
  pageCheckState,
  selectAllMatching,
  selectionBanner,
  selectionCount,
  setPage,
  toggleId,
} from "@/registry/bases/radix/components/query-wide-selection-logic";

const page = ["a", "b", "c"];

describe("query-wide selection", () => {
  test("page checkbox selects and clears a page", () => {
    const on = setPage(EMPTY_SELECTION, page, true);
    expect(pageCheckState(on, page)).toBe(true);
    expect(pageCheckState(setPage(on, page, false), page)).toBe(false);
  });
  test("partial page is indeterminate", () => {
    expect(pageCheckState(toggleId(EMPTY_SELECTION, "a"), page)).toBe(
      "indeterminate",
    );
  });
  test("offer appears only when more rows match than the page", () => {
    const on = setPage(EMPTY_SELECTION, page, true);
    expect(selectionBanner(on, page, 3).kind).toBe("none");
    expect(selectionBanner(on, page, 40)).toEqual({
      kind: "offer",
      pageCount: 3,
      total: 40,
    });
  });
  test("all matching counts minus exclusions", () => {
    const all = toggleId(selectAllMatching(), "b");
    expect(selectionCount(all, 40)).toBe(39);
    expect(isSelected(all, "b")).toBe(false);
    expect(isSelected(all, "zzz")).toBe(true);
    expect(selectionBanner(all, page, 40)).toEqual({
      kind: "all",
      count: 39,
      excluded: 1,
    });
  });
  test("clearing a page in all-matching mode adds exclusions", () => {
    const all = setPage(selectAllMatching(), page, false);
    expect(selectionCount(all, 10)).toBe(7);
    expect(pageCheckState(all, page)).toBe(false);
    expect(pageCheckState(setPage(all, page, true), page)).toBe(true);
  });
});

import { applyRangeSelection } from "@/registry/bases/radix/components/query-wide-selection-logic";

describe("applyRangeSelection", () => {
  const ids = ["a", "b", "c", "d", "e"];
  test("plain click toggles one id and keeps the rest", () => {
    expect([
      ...applyRangeSelection(ids, new Set(["a"]), "a", "c", true),
    ]).toEqual(["a", "c"]);
    expect([
      ...applyRangeSelection(ids, new Set(["a", "c"]), "c", "c", false),
    ]).toEqual(["a"]);
  });
  test("shift selects the span from the anchor, either direction", () => {
    const fwd = applyRangeSelection(ids, new Set(["b"]), "b", "d", true, {
      range: true,
    });
    expect([...fwd].sort()).toEqual(["b", "c", "d"]);
    const back = applyRangeSelection(ids, new Set(["d"]), "d", "b", true, {
      range: true,
    });
    expect([...back].sort()).toEqual(["b", "c", "d"]);
  });
  test("range without extend replaces; with extend keeps outside rows", () => {
    const replace = applyRangeSelection(
      ids,
      new Set(["a", "b"]),
      "b",
      "d",
      true,
      { range: true },
    );
    expect([...replace].sort()).toEqual(["b", "c", "d"]);
    const extend = applyRangeSelection(
      ids,
      new Set(["a", "b"]),
      "b",
      "d",
      true,
      { range: true, extend: true },
    );
    expect([...extend].sort()).toEqual(["a", "b", "c", "d"]);
  });
  test("range unchecks the span when checked is false", () => {
    const out = applyRangeSelection(ids, new Set(ids), "a", "c", false, {
      range: true,
    });
    expect([...out].sort()).toEqual(["d", "e"]);
  });
  test("ineligible rows are skipped", () => {
    const out = applyRangeSelection(
      ids,
      new Set(),
      "a",
      "d",
      true,
      { range: true },
      (id) => id !== "c",
    );
    expect([...out].sort()).toEqual(["a", "b", "d"]);
  });
  test("follows the filtered order, not insertion order", () => {
    const filtered = ["e", "c", "a"];
    const out = applyRangeSelection(filtered, new Set(), "e", "a", true, {
      range: true,
    });
    expect([...out].sort()).toEqual(["a", "c", "e"]);
  });
  test("missing anchor degrades to a single toggle", () => {
    expect([
      ...applyRangeSelection(ids, new Set(), null, "c", true, { range: true }),
    ]).toEqual(["c"]);
    expect([
      ...applyRangeSelection(ids, new Set(), "zz", "c", true, { range: true }),
    ]).toEqual(["c"]);
  });
});

describe("nextAnchor (matches schedule-settings: a range click keeps the anchor)", () => {
  const order = ["a", "b", "c", "d"];
  test("a plain click moves the anchor to the clicked row", () => {
    expect(nextAnchor("a", "c", {}, order)).toBe("c");
  });
  test("a shift click keeps a valid anchor so the next shift click extends from the same row", () => {
    expect(nextAnchor("a", "d", { range: true }, order)).toBe("a");
  });
  test("a shift click with no anchor, or an anchor no longer on the page, starts at the clicked row", () => {
    expect(nextAnchor(null, "c", { range: true }, order)).toBe("c");
    expect(nextAnchor("gone", "c", { range: true }, order)).toBe("c");
  });
});

const ids = ["a", "b", "c", "d", "e"];
const sorted = (s: Set<string> | null) => (s ? [...s].sort() : s);

describe("clicking an item with Shift or Ctrl", () => {
  test("a plain click is not a selection: the item opens", () => {
    expect(modifierClickSelection(ids, new Set(["a"]), "a", "c", {})).toBe(
      null,
    );
  });
  test("Ctrl/Cmd click adds an unselected item and keeps the rest", () => {
    expect(
      sorted(
        modifierClickSelection(ids, new Set(["a"]), "a", "c", {
          extend: true,
        }),
      ),
    ).toEqual(["a", "c"]);
  });
  test("Ctrl/Cmd click removes a selected item", () => {
    expect(
      sorted(
        modifierClickSelection(ids, new Set(["a", "c"]), "a", "c", {
          extend: true,
        }),
      ),
    ).toEqual(["a"]);
  });
  test("Shift click selects from the anchor to the item, replacing the rest", () => {
    expect(
      sorted(
        modifierClickSelection(ids, new Set(["e"]), "b", "d", { range: true }),
      ),
    ).toEqual(["b", "c", "d"]);
  });
  test("Shift+Ctrl click adds the range to what is selected", () => {
    expect(
      sorted(
        modifierClickSelection(ids, new Set(["e"]), "d", "b", {
          range: true,
          extend: true,
        }),
      ),
    ).toEqual(["b", "c", "d", "e"]);
  });
  test("Shift click with no anchor selects just the item", () => {
    expect(
      sorted(
        modifierClickSelection(ids, new Set(), null, "c", { range: true }),
      ),
    ).toEqual(["c"]);
  });
});
