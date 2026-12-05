import { describe, expect, test } from "vitest";

import {
  EMPTY_TABLE_SELECTION,
  nextTableSelection,
  tableSelectionKeyGesture,
} from "@/registry/bases/radix/components/table-selection";

const rows = ["a", "b", "c", "d", "e"];

describe("table row selection", () => {
  test("plain click selects only the clicked row", () => {
    const next = nextTableSelection(
      { ids: ["a", "c"], anchorId: "a" },
      { type: "click", id: "d", toggle: false, range: false },
      rows,
    );
    expect(next).toEqual({ ids: ["d"], anchorId: "d" });
  });

  test("toggle click adds an unselected row and keeps table order", () => {
    const next = nextTableSelection(
      { ids: ["d"], anchorId: "d" },
      { type: "click", id: "b", toggle: true, range: false },
      rows,
    );
    expect(next).toEqual({ ids: ["b", "d"], anchorId: "b" });
  });

  test("toggle click removes a selected row", () => {
    const next = nextTableSelection(
      { ids: ["b", "d"], anchorId: "b" },
      { type: "click", id: "d", toggle: true, range: false },
      rows,
    );
    expect(next).toEqual({ ids: ["b"], anchorId: "d" });
  });

  test("shift click selects the range from the anchor and keeps the anchor", () => {
    const next = nextTableSelection(
      { ids: ["a", "d"], anchorId: "d" },
      { type: "click", id: "b", toggle: false, range: true },
      rows,
    );
    expect(next).toEqual({ ids: ["b", "c", "d"], anchorId: "d" });
  });

  test("toggle shift click on an unselected row adds the range", () => {
    const next = nextTableSelection(
      { ids: ["a", "b"], anchorId: "b" },
      { type: "click", id: "d", toggle: true, range: true },
      rows,
    );
    expect(next).toEqual({ ids: ["a", "b", "c", "d"], anchorId: "b" });
  });

  test("toggle shift click on a selected row removes the range", () => {
    const next = nextTableSelection(
      { ids: ["a", "b", "c", "d", "e"], anchorId: "b" },
      { type: "click", id: "d", toggle: true, range: true },
      rows,
    );
    expect(next).toEqual({ ids: ["a", "e"], anchorId: "b" });
  });

  test("shift click without a visible anchor acts like a plain click", () => {
    const next = nextTableSelection(
      { ids: ["z"], anchorId: "z" },
      { type: "click", id: "c", toggle: false, range: true },
      rows,
    );
    expect(next).toEqual({ ids: ["c"], anchorId: "c" });
  });

  test("select all selects every visible row and keeps the anchor", () => {
    const next = nextTableSelection(
      { ids: ["b"], anchorId: "b" },
      { type: "selectAll" },
      rows,
    );
    expect(next).toEqual({ ids: ["a", "b", "c", "d", "e"], anchorId: "b" });
  });

  test("clear empties the selection", () => {
    const next = nextTableSelection(
      { ids: ["a", "b"], anchorId: "b" },
      { type: "clear" },
      rows,
    );
    expect(next).toEqual(EMPTY_TABLE_SELECTION);
  });
});

describe("table selection keys", () => {
  test("Ctrl+A and Cmd+A select all", () => {
    expect(
      tableSelectionKeyGesture({ key: "a", ctrlKey: true, metaKey: false }),
    ).toEqual({ type: "selectAll" });
    expect(
      tableSelectionKeyGesture({ key: "A", ctrlKey: false, metaKey: true }),
    ).toEqual({ type: "selectAll" });
  });

  test("Escape clears", () => {
    expect(
      tableSelectionKeyGesture({
        key: "Escape",
        ctrlKey: false,
        metaKey: false,
      }),
    ).toEqual({ type: "clear" });
  });

  test("other keys do nothing", () => {
    expect(
      tableSelectionKeyGesture({ key: "a", ctrlKey: false, metaKey: false }),
    ).toBeNull();
    expect(
      tableSelectionKeyGesture({ key: "Enter", ctrlKey: true, metaKey: false }),
    ).toBeNull();
  });
});

test("empty selection has no rows and no anchor", () => {
  expect(EMPTY_TABLE_SELECTION).toEqual({ ids: [], anchorId: null });
});
