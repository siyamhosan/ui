import { describe, expect, it } from "vitest";

import {
  announceSelection,
  barOffset,
  type SelectionAction,
  selectionLabel,
  shouldAnnounce,
  shouldClearOnEscape,
  splitActions,
} from "@/registry/bases/radix/components/selection-toolbar-logic";

const act = (
  id: string,
  extra: Partial<SelectionAction> = {},
): SelectionAction => ({
  id,
  label: id,
  onSelect: () => {},
  ...extra,
});

describe("selectionLabel", () => {
  it("is empty for zero", () => {
    expect(selectionLabel({ count: 0 })).toBe("");
  });

  it("covers the plain and noun forms", () => {
    expect(selectionLabel({ count: 3 })).toBe("3 selected");
    expect(selectionLabel({ count: 3, noun: "projects" })).toBe(
      "3 projects selected",
    );
    expect(selectionLabel({ count: 1, noun: "projects" })).toBe(
      "1 project selected",
    );
    expect(selectionLabel({ count: 1, noun: "categories" })).toBe(
      "1 category selected",
    );
    expect(
      selectionLabel({ count: 1, noun: "people", nounSingular: "person" }),
    ).toBe("1 person selected");
  });

  it("shows the total when it is larger", () => {
    expect(selectionLabel({ count: 3, total: 20, noun: "projects" })).toBe(
      "3 of 20 projects selected",
    );
    expect(selectionLabel({ count: 20, total: 20, noun: "projects" })).toBe(
      "20 projects selected",
    );
  });

  it("describes all matching and groups digits", () => {
    expect(
      selectionLabel({ count: 240, noun: "projects", allMatching: true }),
    ).toBe("All 240 matching projects selected");
    expect(selectionLabel({ count: 1200, allMatching: true })).toBe(
      "All 1,200 matching selected",
    );
  });
});

describe("splitActions", () => {
  it("keeps everything inline up to the limit", () => {
    expect(splitActions([], 3)).toEqual({ inline: [], overflow: [] });
    const three = [act("a"), act("b"), act("c")];
    expect(splitActions(three, 3).overflow).toEqual([]);
  });

  it("moves the rest to overflow at max + 1", () => {
    const { inline, overflow } = splitActions(
      [act("a"), act("b"), act("c"), act("d")],
      3,
    );
    expect(inline.map((a) => a.id)).toEqual(["a", "b", "c"]);
    expect(overflow.map((a) => a.id)).toEqual(["d"]);
  });

  it("puts primary first and destructive last", () => {
    const { inline, overflow } = splitActions(
      [
        act("del", { destructive: true }),
        act("a"),
        act("b"),
        act("go", { primary: true }),
      ],
      2,
    );
    expect(inline.map((a) => a.id)).toEqual(["go", "a"]);
    expect(overflow.map((a) => a.id)).toEqual(["b", "del"]);
  });

  it("keeps a lone destructive action inline when it fits", () => {
    expect(
      splitActions([act("del", { destructive: true })], 2).inline,
    ).toHaveLength(1);
  });

  it("keeps disabled actions in place", () => {
    const { inline } = splitActions(
      [act("a", { disabled: "Needs access." }), act("b")],
      2,
    );
    expect(inline.map((a) => a.id)).toEqual(["a", "b"]);
  });

  it("handles a zero limit", () => {
    const { inline, overflow } = splitActions([act("a")], 0);
    expect(inline).toEqual([]);
    expect(overflow.map((a) => a.id)).toEqual(["a"]);
  });
});

describe("announceSelection", () => {
  it("announces counts and clearing", () => {
    expect(announceSelection(0, 3)).toBe("3 selected");
    expect(announceSelection(3, 5)).toBe("5 selected");
    expect(announceSelection(3, 0)).toBe("Selection cleared");
  });

  it("stays quiet when nothing changed", () => {
    expect(announceSelection(2, 2)).toBeNull();
    expect(announceSelection(0, 0)).toBeNull();
  });
});

describe("shouldAnnounce", () => {
  it("waits out the debounce window", () => {
    expect(shouldAnnounce(null, 1000)).toBe(true);
    expect(shouldAnnounce(1000, 1200)).toBe(false);
    expect(shouldAnnounce(1000, 1300)).toBe(true);
  });
});

describe("shouldClearOnEscape", () => {
  const base = {
    key: "Escape",
    defaultPrevented: false,
    targetInEditable: false,
    openOverlay: false,
  };

  it("clears on a plain Escape", () => {
    expect(shouldClearOnEscape(base)).toBe(true);
  });

  it("ignores other keys, handled events, inputs and overlays", () => {
    expect(shouldClearOnEscape({ ...base, key: "Enter" })).toBe(false);
    expect(shouldClearOnEscape({ ...base, defaultPrevented: true })).toBe(
      false,
    );
    expect(shouldClearOnEscape({ ...base, targetInEditable: true })).toBe(
      false,
    );
    expect(shouldClearOnEscape({ ...base, openOverlay: true })).toBe(false);
  });
});

describe("barOffset", () => {
  it("formats the height", () => {
    expect(barOffset(56)).toBe("56px");
    expect(barOffset(55.6)).toBe("56px");
    expect(barOffset(-4)).toBe("0px");
  });

  it("adds the safe area", () => {
    expect(barOffset(56, { safeArea: true })).toBe(
      "calc(56px + env(safe-area-inset-bottom, 0px))",
    );
  });
});
