import { describe, expect, it } from "vitest";

import { paneToFocus } from "@/registry/bases/radix/components/split-pane-logic";
import {
  asideMode,
  clampListWidth,
  neighbourAfterRemoval,
  nextSelection,
  positionAnnouncement,
  resizeKey,
  scrollMemory,
  singularOf,
  stateToView,
  visiblePanes,
} from "@/registry/bases/radix/components/workspace-layout-logic";

const ids = ["a", "b", "c"];
const bounds = { min: 224, max: 416 };

describe("visiblePanes", () => {
  it("shows only the list when narrow with no selection", () => {
    expect(visiblePanes(false, true, true)).toEqual({
      list: true,
      detail: false,
      aside: false,
    });
  });
  it("shows only the detail when narrow with a selection", () => {
    expect(visiblePanes(true, true, false)).toEqual({
      list: false,
      detail: true,
      aside: false,
    });
  });
  it("shows list and detail when resized wide with a selection", () => {
    expect(visiblePanes(true, false, false)).toEqual({
      list: true,
      detail: true,
      aside: false,
    });
    expect(visiblePanes(true, false, true).aside).toBe(true);
  });
});

describe("asideMode", () => {
  it("is inline at 1280 and a disclosure at 1279", () => {
    expect(asideMode(1280)).toBe("inline");
    expect(asideMode(1279)).toBe("disclosure");
  });
  it("is off when the page opts out", () => {
    expect(asideMode(1600, "off")).toBe("off");
  });
});

describe("clampListWidth", () => {
  it("respects the minimum and maximum", () => {
    expect(clampListWidth(100, 1200, bounds)).toBe(224);
    expect(clampListWidth(900, 1200, bounds)).toBe(416);
    expect(clampListWidth(300, 1200, bounds)).toBe(300);
  });
  it("keeps the detail pane at its minimum", () => {
    expect(clampListWidth(416, 700, bounds)).toBe(316);
  });
  it("never goes under the list minimum in a tiny container", () => {
    expect(clampListWidth(300, 400, bounds)).toBe(224);
  });
});

describe("resizeKey", () => {
  it("steps by 16 and by 64 with Shift", () => {
    expect(resizeKey("ArrowRight", false, 300, bounds)).toBe(316);
    expect(resizeKey("ArrowLeft", true, 300, bounds)).toBe(236);
  });
  it("jumps to the ends with Home and End", () => {
    expect(resizeKey("Home", false, 300, bounds)).toBe(224);
    expect(resizeKey("End", false, 300, bounds)).toBe(416);
  });
  it("clamps and ignores other keys", () => {
    expect(resizeKey("ArrowRight", true, 400, bounds)).toBe(416);
    expect(resizeKey("a", false, 300, bounds)).toBeNull();
  });
});

describe("nextSelection", () => {
  it("returns null at the ends", () => {
    expect(nextSelection(ids, "c", "j")).toBeNull();
    expect(nextSelection(ids, "a", "k")).toBeNull();
  });
  it("starts at the first row for an unknown active id", () => {
    expect(nextSelection(ids, "zzz", "j")).toBe("a");
    expect(nextSelection(ids, null, "ArrowDown")).toBe("a");
  });
  it("moves one row", () => {
    expect(nextSelection(ids, "a", "j")).toBe("b");
    expect(nextSelection(ids, "c", "ArrowUp")).toBe("b");
  });
});

describe("neighbourAfterRemoval", () => {
  it("picks the next, then the previous, then null", () => {
    expect(neighbourAfterRemoval(ids, "b")).toBe("c");
    expect(neighbourAfterRemoval(ids, "c")).toBe("b");
    expect(neighbourAfterRemoval(["a"], "a")).toBeNull();
    expect(neighbourAfterRemoval(ids, "x")).toBeNull();
  });
});

describe("stateToView", () => {
  it("lets loading beat error beat empty", () => {
    expect(stateToView("loading", false, false)).toBe("skeleton");
    expect(stateToView("error", false, false)).toBe("error");
    expect(stateToView("empty", false, false)).toBe("empty");
  });
  it("separates filtered-empty from empty", () => {
    expect(stateToView("ready", false, true)).toBe("filtered-empty");
    expect(stateToView("ready", false, false)).toBe("empty");
    expect(stateToView("ready", true, true)).toBe("ready");
  });
  it("maps outcome kinds", () => {
    expect(stateToView("forbidden", true, false)).toBe("outcome");
    expect(stateToView("feature-off", true, false)).toBe("outcome");
    expect(stateToView("not-found", true, false)).toBe("outcome");
  });
});

describe("scrollMemory", () => {
  it("restores 0 by default and the saved value after", () => {
    const map = new Map<string, number>();
    expect(scrollMemory.restore(map, "list")).toBe(0);
    scrollMemory.save(map, "list", 120);
    expect(scrollMemory.restore(map, "list")).toBe(120);
  });
});

describe("positionAnnouncement", () => {
  it("names the position", () => {
    expect(positionAnnouncement("Task", ids, "b")).toBe(
      "Task 2 of 3 selected.",
    );
    expect(positionAnnouncement("Task", ids, null)).toBe("");
  });
  it("capitalises a lowercase noun", () => {
    expect(positionAnnouncement("task", ids, "a")).toBe(
      "Task 1 of 3 selected.",
    );
  });
});

describe("paneToFocus", () => {
  it("does nothing when the selection is unchanged", () => {
    expect(paneToFocus(true, true, true)).toBeNull();
  });
  it("focuses the detail on select and the list on back when narrow", () => {
    expect(paneToFocus(false, true, true)).toBe("detail");
    expect(paneToFocus(true, false, true)).toBe("master");
  });
});

describe("singularOf", () => {
  it("drops a plural ending", () => {
    expect(singularOf("tickets")).toBe("ticket");
    expect(singularOf("companies")).toBe("company");
    expect(singularOf("access")).toBe("access");
  });
  it("keeps words that end in us and strips es plurals", () => {
    expect(singularOf("status")).toBe("status");
    expect(singularOf("statuses")).toBe("status");
    expect(singularOf("addresses")).toBe("address");
    expect(singularOf("boxes")).toBe("box");
    expect(singularOf("cases")).toBe("case");
  });
});
