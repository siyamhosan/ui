import { describe, expect, it } from "vitest";

import {
  gapRows,
  kpiColumns,
  normalizeSpan,
  refreshAnnouncement,
  resolvePageState,
  resolveWidgetState,
  rowFill,
  showSectionIndex,
  skeletonRows,
  spanAt,
  spanClasses,
  staleness,
  widgetFromStatus,
} from "@/registry/bases/radix/components/dashboard-layout-logic";

describe("normalizeSpan", () => {
  it("clamps and rounds", () => {
    expect(normalizeSpan({ base: 0 }).base).toBe(1);
    expect(normalizeSpan({ base: 13 }).base).toBe(12);
    expect(normalizeSpan({ base: 12, lg: 4.6 }).lg).toBe(5);
    expect(normalizeSpan({ base: 12, lg: Number.NaN }).lg).toBeUndefined();
  });

  it("defaults a missing base to 12", () => {
    expect(normalizeSpan(undefined)).toEqual({ base: 12 });
    expect(normalizeSpan({ lg: 4 }).base).toBe(12);
  });

  it("stacks a plain number below lg", () => {
    expect(normalizeSpan(8)).toEqual({ base: 12, lg: 8 });
    expect(normalizeSpan(12)).toEqual({ base: 12 });
  });
});

describe("spanAt", () => {
  it("inherits from smaller breakpoints", () => {
    const span = { base: 12, lg: 4 } as const;
    expect(spanAt(span, "md")).toBe(12);
    expect(spanAt(span, "lg")).toBe(4);
    expect(spanAt(span, "xl")).toBe(4);
  });
});

describe("spanClasses", () => {
  it("emits literal classes for set breakpoints only", () => {
    expect(spanClasses({ base: 12, lg: 4 })).toBe("col-span-12 lg:col-span-4");
    expect(spanClasses(undefined)).toBe("col-span-12");
    expect(spanClasses({ base: 6, sm: 3, xl: 2 })).toBe(
      "col-span-6 sm:col-span-3 xl:col-span-2",
    );
  });
});

describe("kpiColumns", () => {
  it("maps counts to column classes", () => {
    expect(kpiColumns(1)).toBe("grid-cols-1");
    expect(kpiColumns(2)).toContain("min-[30rem]:grid-cols-2");
    expect(kpiColumns(3)).toContain("md:grid-cols-3");
    expect(kpiColumns(4)).toContain("lg:grid-cols-4");
  });

  it("keeps five in one row only on xl", () => {
    const five = kpiColumns(5, 5);
    expect(five).toContain("xl:grid-cols-5");
    expect(five).toContain("md:grid-cols-3");
  });

  it("wraps counts above the max", () => {
    expect(kpiColumns(6)).toContain("md:grid-cols-3");
    expect(kpiColumns(5)).toContain("lg:grid-cols-4");
    expect(kpiColumns(0)).toBe("grid-cols-1");
  });
});

describe("resolveWidgetState", () => {
  it("keeps data when a refresh failed", () => {
    expect(resolveWidgetState({ failed: true, count: 3 })).toEqual({
      kind: "content",
      stale: true,
    });
  });

  it("shows loading, error, empty and no-results", () => {
    expect(resolveWidgetState({ loading: true, count: 0 }).kind).toBe(
      "loading",
    );
    expect(resolveWidgetState({ failed: true, count: 0 }).kind).toBe("error");
    expect(resolveWidgetState({ count: 0 }).kind).toBe("empty");
    expect(resolveWidgetState({ count: 0, filtered: true }).kind).toBe(
      "no-results",
    );
  });

  it("never loads over existing data", () => {
    expect(resolveWidgetState({ loading: true, hasData: true }).kind).toBe(
      "content",
    );
  });

  it("maps a status prop", () => {
    expect(widgetFromStatus("loading").kind).toBe("loading");
    expect(widgetFromStatus("empty", { filtered: true }).kind).toBe(
      "no-results",
    );
    expect(widgetFromStatus(undefined, { stale: true })).toEqual({
      kind: "content",
      stale: true,
    });
  });
});

describe("resolvePageState", () => {
  it("lets access states win over loading", () => {
    for (const state of ["forbidden", "feature-off", "not-found"] as const) {
      expect(
        resolvePageState({ state, loading: true, failed: true }).kind,
      ).toBe(state);
    }
  });

  it("errors only when there is nothing to show", () => {
    expect(resolvePageState({ state: "error" }).kind).toBe("error");
    expect(resolvePageState({ state: "error", hasAnyData: true })).toEqual({
      kind: "ready",
      notice: true,
      refreshing: false,
    });
  });

  it("never swaps to loading when data exists", () => {
    expect(resolvePageState({ state: "loading" }).kind).toBe("loading");
    expect(resolvePageState({ state: "loading", hasAnyData: true })).toEqual({
      kind: "ready",
      notice: false,
      refreshing: true,
    });
  });

  it("defaults to ready", () => {
    expect(resolvePageState({}).kind).toBe("ready");
  });
});

describe("rowFill", () => {
  it("accepts 8 + 4", () => {
    expect(rowFill([{ lg: 8 }, { lg: 4 }]).map((r) => r.gap)).toEqual([0]);
  });

  it("wraps 8 + 8", () => {
    const rows = rowFill([{ lg: 8 }, { lg: 8 }]);
    expect(rows).toHaveLength(2);
    expect(rows[0]?.gap).toBe(4);
  });

  it("reports the gap of a lone 8", () => {
    expect(rowFill([{ lg: 8 }])[0]?.gap).toBe(4);
  });

  it("ignores the last row when listing gaps", () => {
    expect(gapRows([{ lg: 8 }, { lg: 8 }])).toHaveLength(1);
    expect(gapRows([{ lg: 8 }, { lg: 4 }, { lg: 8 }])).toHaveLength(0);
  });
});

describe("skeletonRows", () => {
  it("groups spans into the same rows", () => {
    const spans = [{ lg: 8 }, { lg: 4 }, { lg: 4 }, { lg: 4 }, { lg: 4 }];
    expect(skeletonRows(spans).map((r) => r.length)).toEqual([2, 3]);
  });
});

describe("staleness", () => {
  const now = 1_000_000;
  it("flags old and missing timestamps", () => {
    expect(staleness(now - 1000, now)).toBe("live");
    expect(staleness(now - 10 * 60_000, now)).toBe("stale");
    expect(staleness(null, now)).toBe("stale");
    expect(staleness(now - 1000, now, 500)).toBe("stale");
  });
});

describe("showSectionIndex", () => {
  it("is on from four sections in auto mode", () => {
    expect(showSectionIndex("auto", 3)).toBe(false);
    expect(showSectionIndex(undefined, 4)).toBe(true);
    expect(showSectionIndex(true, 2)).toBe(true);
    expect(showSectionIndex(true, 1)).toBe(false);
    expect(showSectionIndex(false, 8)).toBe(false);
  });
});

describe("refreshAnnouncement", () => {
  it("speaks once when a refresh ends", () => {
    expect(refreshAnnouncement(true, false)).toBe("Updated just now");
    expect(refreshAnnouncement(true, false, true)).toBe("Could not refresh");
    expect(refreshAnnouncement(false, false)).toBe("");
    expect(refreshAnnouncement(true, true)).toBe("");
  });
});
