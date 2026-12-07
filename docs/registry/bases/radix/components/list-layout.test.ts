import { describe, expect, it } from "vitest";

import {
  hasBottomClearance,
  partOrder,
  rangeAnnouncement,
  resolveListState,
  sectionsVisible,
  stickyOffset,
  viewInputs,
} from "@/registry/bases/radix/components/list-layout-logic";

describe("resolveListState", () => {
  it("lets forbidden beat loading", () => {
    expect(
      resolveListState({ forbidden: true, loading: true, count: 0 }).state,
    ).toBe("forbidden");
  });
  it("lets feature-off beat error", () => {
    expect(
      resolveListState({ featureOff: true, error: "x", count: 0 }).state,
    ).toBe("feature-off");
  });
  it("resolves not-found", () => {
    expect(resolveListState({ notFound: true, count: 0 }).state).toBe(
      "not-found",
    );
  });
  it("keeps rows with an error as ready and stale", () => {
    expect(resolveListState({ error: "x", count: 3 })).toEqual({
      state: "ready",
      stale: true,
    });
  });
  it("is loading with no rows", () => {
    expect(resolveListState({ loading: true, count: 0 }).state).toBe("loading");
  });
  it("is error with no rows", () => {
    expect(resolveListState({ error: "x", count: 0 }).state).toBe("error");
  });
  it("is no-results when filtered and empty", () => {
    expect(resolveListState({ filtered: true, count: 0 }).state).toBe(
      "no-results",
    );
  });
  it("is empty when unfiltered and empty", () => {
    expect(resolveListState({ count: 0 }).state).toBe("empty");
  });
  it("lets forceState win", () => {
    expect(
      resolveListState({ forceState: "error", forbidden: true, count: 9 }),
    ).toEqual({
      state: "error",
      stale: false,
    });
  });
});

describe("sectionsVisible", () => {
  it("hides the toolbar on empty and forbidden", () => {
    expect(sectionsVisible("empty").toolbar).toBe(false);
    expect(sectionsVisible("forbidden").toolbar).toBe(false);
    expect(sectionsVisible("forbidden").header).toBe(true);
  });
  it("hides the summary on error and empty", () => {
    expect(sectionsVisible("error").summary).toBe(false);
    expect(sectionsVisible("empty").summary).toBe(false);
    expect(sectionsVisible("no-results").summary).toBe(true);
  });
  it("shows the footer only when ready", () => {
    expect(sectionsVisible("ready").footer).toBe(true);
    expect(sectionsVisible("loading").footer).toBe(false);
  });
});

describe("rangeAnnouncement", () => {
  const base = { label: "invoices" };
  it("handles no total", () => {
    expect(
      rangeAnnouncement({ ...base, page: 1, pageSize: 25, total: 0 }),
    ).toBe("No invoices");
  });
  it("handles a middle page", () => {
    expect(
      rangeAnnouncement({ ...base, page: 2, pageSize: 25, total: 312 }),
    ).toBe("Showing 26 to 50 of 312 invoices");
  });
  it("handles a partial last page", () => {
    expect(
      rangeAnnouncement({ ...base, page: 13, pageSize: 25, total: 312 }),
    ).toBe("Showing 301 to 312 of 312 invoices");
  });
  it("handles a single page", () => {
    expect(
      rangeAnnouncement({ ...base, page: 1, pageSize: 25, total: 7 }),
    ).toBe("Showing all 7 invoices");
  });
  it("handles a page size larger than the total", () => {
    expect(
      rangeAnnouncement({ ...base, page: 3, pageSize: 100, total: 40 }),
    ).toBe("Showing all 40 invoices");
  });
});

describe("stickyOffset", () => {
  it("clears the shell chrome with no extras", () => {
    expect(stickyOffset()).toBe(
      "calc(var(--app-header-height, 0px) + var(--app-subnav-height, 0px))",
    );
    expect(stickyOffset("0px", "0px")).toBe(stickyOffset());
  });
  it("adds one extra", () => {
    expect(stickyOffset("0px", "var(--list-toolbar-height)")).toContain(
      "+ var(--list-toolbar-height))",
    );
    expect(stickyOffset("8px")).toContain("+ 8px)");
  });
  it("composes both extras", () => {
    expect(stickyOffset("8px", "3rem")).toContain("calc(8px + 3rem)");
  });
});

describe("hasBottomClearance", () => {
  it("is true with a selection or a sticky action", () => {
    expect(hasBottomClearance({ selectedCount: 2 })).toBe(true);
    expect(
      hasBottomClearance({ selectedCount: 0, hasStickyAction: true }),
    ).toBe(true);
  });
  it("is false otherwise", () => {
    expect(hasBottomClearance({ selectedCount: 0 })).toBe(false);
  });
});

describe("partOrder", () => {
  const items = [
    { id: "x", part: undefined },
    { id: "f", part: "footer" },
    { id: "h", part: "header" },
    { id: "r", part: "results" },
    { id: "t", part: "toolbar" },
    { id: "s", part: "selection" },
    { id: "y", part: undefined },
  ] as const;
  it("orders parts and keeps unknown children after Results", () => {
    const out = partOrder(items, (i) => i.part as never);
    expect(out.map((i) => i.id)).toEqual(["h", "t", "r", "x", "y", "f", "s"]);
  });
});

describe("viewInputs", () => {
  it("maps states to view inputs", () => {
    expect(viewInputs("loading", { count: 5 }).loading).toBe(true);
    expect(viewInputs("error", { count: 0 }).error).toBe(
      "Something went wrong.",
    );
    expect(viewInputs("no-results", { count: 0 }).filtered).toBe(true);
    expect(viewInputs("ready", { count: 0 }).count).toBe(1);
    expect(viewInputs("ready", { count: 4, error: "x" }).error).toBe("x");
  });
});
