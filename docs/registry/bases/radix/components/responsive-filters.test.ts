import { describe, expect, it } from "vitest";

import {
  activeSummary,
  appliedMessage,
  applyLabel,
  clearAll,
  countActive,
  isDirty,
  mergeDraft,
  triggerLabel,
} from "@/registry/bases/radix/components/responsive-filters-logic";

type F = {
  q: string;
  status: string[];
  owner?: string;
  attachments: boolean;
  range: { min: number | null; max: number | null };
};

const defaults: F = {
  q: "",
  status: [],
  attachments: false,
  range: { min: null, max: null },
};

describe("countActive", () => {
  it("is zero for the defaults", () => {
    expect(countActive(defaults, defaults)).toBe(0);
  });

  it("counts changed keys", () => {
    expect(
      countActive(
        { ...defaults, status: ["open"], attachments: true },
        defaults,
      ),
    ).toBe(2);
  });

  it("treats blank strings, empty arrays and undefined as inactive", () => {
    expect(countActive({ ...defaults, q: "   " }, defaults)).toBe(0);
    expect(countActive({ ...defaults, owner: "" }, defaults)).toBe(0);
    expect(
      countActive(
        { ...defaults, status: [] },
        { ...defaults, status: undefined as never },
      ),
    ).toBe(0);
  });

  it("compares nested values deeply", () => {
    expect(
      countActive({ ...defaults, range: { min: null, max: null } }, defaults),
    ).toBe(0);
    expect(
      countActive({ ...defaults, range: { min: 10, max: null } }, defaults),
    ).toBe(1);
  });

  it("skips ignored keys", () => {
    expect(countActive({ ...defaults, q: "atlas" }, defaults, ["q"])).toBe(0);
  });

  it("uses a custom predicate", () => {
    const value = { ...defaults, q: "atlas", attachments: true };
    expect(
      countActive(value, defaults, [], (key) => key === "attachments"),
    ).toBe(1);
  });
});

describe("isDirty", () => {
  it("compares deeply", () => {
    expect(isDirty({ a: [1] }, { a: [1] })).toBe(false);
    expect(isDirty({ a: [1] }, { a: [2] })).toBe(true);
  });
});

describe("clearAll", () => {
  it("returns the defaults and keeps ignored keys", () => {
    const current = { ...defaults, q: "atlas", status: ["open"] };
    expect(clearAll(defaults, current, ["q"])).toEqual({
      ...defaults,
      q: "atlas",
    });
    expect(clearAll(defaults, current)).toEqual(defaults);
  });
});

describe("mergeDraft", () => {
  it("does not mutate", () => {
    const draft = { ...defaults };
    const next = mergeDraft(draft, { q: "x" });
    expect(next.q).toBe("x");
    expect(draft.q).toBe("");
  });
});

describe("applyLabel", () => {
  it("covers each form", () => {
    expect(applyLabel()).toBe("Show results");
    expect(applyLabel(1)).toBe("Show 1 result");
    expect(applyLabel(24)).toBe("Show 24 results");
    expect(applyLabel(0)).toBe("Show 0 results");
    expect(applyLabel(1200)).toBe("Show 1,200 results");
  });
});

describe("appliedMessage and triggerLabel", () => {
  it("words the status", () => {
    expect(appliedMessage(3, 24)).toBe("3 filters applied, 24 results");
    expect(appliedMessage(1)).toBe("1 filter applied");
    expect(appliedMessage(0, 1)).toBe("Filters cleared, 1 result");
  });

  it("names the trigger", () => {
    expect(triggerLabel("Filters", 0)).toBe("Filters");
    expect(triggerLabel("Filters", 3)).toBe("Filters, 3 active");
  });
});

describe("activeSummary", () => {
  it("lists active filters that have a label", () => {
    const value = {
      ...defaults,
      status: ["open", "late"],
      attachments: true,
      q: "x",
    };
    expect(
      activeSummary(value, defaults, {
        status: "Status",
        attachments: "Attachments",
      }),
    ).toEqual([
      { key: "status", label: "Status", value: "open, late" },
      { key: "attachments", label: "Attachments", value: "Yes" },
    ]);
  });
});
