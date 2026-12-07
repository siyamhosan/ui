import { describe, expect, it } from "vitest";

import {
  columnClasses,
  formatGenerated,
  pageStyleCss,
  printableState,
  reportAnnouncement,
  resolveReportState,
  sectionBreakClass,
} from "@/registry/bases/radix/components/report-layout-logic";

describe("resolveReportState", () => {
  it("lets feature-off and forbidden beat loading", () => {
    expect(resolveReportState({ loading: true, allowed: false })).toBe(
      "forbidden",
    );
    expect(
      resolveReportState({ loading: true, allowed: false, featureOn: false }),
    ).toBe("feature-off");
  });

  it("treats cached data while loading as ready", () => {
    expect(resolveReportState({ loading: true, hasData: true })).toBe("ready");
  });

  it("keeps data when a refresh fails", () => {
    expect(resolveReportState({ failed: true, hasData: true })).toBe(
      "stale-error",
    );
    expect(resolveReportState({ failed: true })).toBe("error");
  });

  it("separates empty from filtered-empty", () => {
    expect(resolveReportState({ filtersActive: true })).toBe("filtered-empty");
    expect(resolveReportState({})).toBe("empty");
  });

  it("puts not-found before error", () => {
    expect(resolveReportState({ notFound: true, failed: true })).toBe(
      "not-found",
    );
  });
});

describe("columnClasses", () => {
  it("builds literal classes", () => {
    const out = columnClasses({ base: 1, md: 3, print: 3 });
    expect(out).toContain("grid-cols-1 md:grid-cols-3 print:grid-cols-3");
  });

  it("falls back for invalid values", () => {
    expect(columnClasses({ base: 9 as never, md: 8 as never })).toBe(
      "grid-cols-1",
    );
    expect(columnClasses()).toBe("grid-cols-1");
  });
});

describe("sectionBreakClass", () => {
  it("breaks before when asked", () => {
    expect(sectionBreakClass("before", "auto", 0)).toBe(
      "print:break-before-page",
    );
  });

  it("applies always to later sections only", () => {
    expect(sectionBreakClass("auto", "always", 0)).toBe("");
    expect(sectionBreakClass("auto", "always", 2)).toBe(
      "print:break-before-page",
    );
  });

  it("avoids a break inside when asked", () => {
    expect(sectionBreakClass("avoid", "auto", 1)).toBe(
      "print:break-inside-avoid",
    );
  });
});

describe("sectionBreakClass with avoid", () => {
  it("keeps the page break from always", () => {
    expect(sectionBreakClass("avoid", "always", 2)).toBe(
      "print:break-before-page print:break-inside-avoid",
    );
    expect(sectionBreakClass("avoid", "always", 0)).toBe(
      "print:break-inside-avoid",
    );
  });
});

describe("pageStyleCss", () => {
  it("defaults to A4 portrait", () => {
    expect(pageStyleCss()).toBe("@page { size: A4 portrait; margin: 12mm; }");
  });

  it("supports landscape letter", () => {
    expect(
      pageStyleCss({ paper: "letter", orientation: "landscape", marginMm: 8 }),
    ).toBe("@page { size: letter landscape; margin: 8mm; }");
  });
});

describe("formatGenerated", () => {
  it("formats a date", () => {
    expect(formatGenerated("2026-12-06T10:42:00Z", "en-GB", "UTC")).toBe(
      "Generated 6 Dec 2026, 10:42",
    );
  });

  it("never renders midnight as 24:00", () => {
    expect(formatGenerated("2026-12-06T00:05:00Z", "en-US", "UTC")).toContain(
      "00:05",
    );
  });

  it("returns empty text for missing or invalid input", () => {
    expect(formatGenerated(null)).toBe("");
    expect(formatGenerated(undefined)).toBe("");
    expect(formatGenerated("not a date")).toBe("");
  });
});

describe("printableState", () => {
  it("prints only states with a sheet to show", () => {
    expect(printableState("ready")).toBe(true);
    expect(printableState("stale-error")).toBe(true);
    expect(printableState("empty")).toBe(true);
    expect(printableState("error")).toBe(false);
    expect(printableState("forbidden")).toBe(false);
    expect(printableState("loading")).toBe(false);
  });
});

describe("reportAnnouncement", () => {
  it("announces each kind", () => {
    expect(reportAnnouncement("loading", "report", 0)).toBe("Loading report");
    expect(reportAnnouncement("ready", "report", 3)).toBe(
      "Report ready, 3 sections",
    );
    expect(reportAnnouncement("ready", "report", 1)).toBe(
      "Report ready, 1 section",
    );
    expect(reportAnnouncement("error", "report", 0)).toBe(
      "Could not load report",
    );
    expect(reportAnnouncement("forbidden", "report", 0)).toContain("access");
  });
});
