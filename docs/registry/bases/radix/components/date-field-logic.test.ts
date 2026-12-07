import { describe, expect, test } from "vitest";

import {
  addDate,
  dateToIso,
  formatDate,
  isIsoDate,
  isoToDate,
  normalizeTypedDate,
  rangeProblem,
  sortDates,
  toggleDate,
} from "@/registry/bases/radix/components/date-field-logic";

describe("normalizeTypedDate", () => {
  test("accepts iso, unpadded, compact and day-first forms", () => {
    expect(normalizeTypedDate("2026-11-03")).toBe("2026-11-03");
    expect(normalizeTypedDate(" 2026/1/5 ")).toBe("2026-01-05");
    expect(normalizeTypedDate("20261103")).toBe("2026-11-03");
    expect(normalizeTypedDate("3/11/2026")).toBe("2026-11-03");
  });
  test("rejects impossible dates and junk", () => {
    expect(normalizeTypedDate("2026-02-30")).toBeNull();
    expect(normalizeTypedDate("2026-13-01")).toBeNull();
    expect(normalizeTypedDate("tomorrow")).toBeNull();
    expect(normalizeTypedDate("")).toBeNull();
  });
  test("leap day", () => {
    expect(normalizeTypedDate("2028-02-29")).toBe("2028-02-29");
    expect(normalizeTypedDate("2026-02-29")).toBeNull();
  });
});

describe("range", () => {
  test("inclusive bounds", () => {
    expect(rangeProblem("2026-11-03", "2026-11-03", "2026-11-03")).toBeNull();
    expect(rangeProblem("2026-11-02", "2026-11-03")).toContain("on or after");
    expect(rangeProblem("2026-11-04", undefined, "2026-11-03")).toContain(
      "on or before",
    );
  });
});

describe("DatesField set logic", () => {
  test("sortDates sorts, dedupes and drops invalid", () => {
    expect(
      sortDates(["2026-11-05", "2026-11-03", "2026-11-05", "nope"]),
    ).toEqual(["2026-11-03", "2026-11-05"]);
  });
  test("addDate keeps sorted order", () => {
    expect(addDate(["2026-11-05"], "2026-11-03")).toEqual({
      ok: true,
      dates: ["2026-11-03", "2026-11-05"],
    });
  });
  test("addDate refuses duplicate, range and maxCount", () => {
    expect(addDate(["2026-11-05"], "2026-11-05").ok).toBe(false);
    expect(addDate([], "2026-11-01", { min: "2026-11-02" }).ok).toBe(false);
    const full = addDate(["2026-11-05"], "2026-11-06", { maxCount: 1 });
    expect(full).toEqual({ ok: false, reason: "At most 1 dates." });
  });
  test("toggleDate removes a present date even at maxCount", () => {
    expect(toggleDate(["2026-11-05"], "2026-11-05", { maxCount: 1 })).toEqual({
      ok: true,
      dates: [],
    });
  });
});

describe("conversion", () => {
  test("iso round trip and validity", () => {
    expect(isIsoDate("2026-11-03")).toBe(true);
    expect(isIsoDate("2026-11-3")).toBe(false);
    const d = isoToDate("2026-11-03");
    expect(d && dateToIso(d)).toBe("2026-11-03");
    expect(isoToDate("bad")).toBeUndefined();
  });
});

describe("formatDate", () => {
  test("the label does not depend on the runtime locale (server and browser must agree)", () => {
    const label = formatDate("2026-11-03");
    expect(label).toContain("3");
    expect(label).toContain("Nov");
    expect(label).toContain("2026");
    expect(label).toBe(formatDate("2026-11-03", "en-GB"));
  });
  test("falls back to the raw text for something that is not a date", () => {
    expect(formatDate("soon")).toBe("soon");
  });
});
