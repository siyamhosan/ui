import { describe, expect, it } from "vitest";

import {
  breakpointQuery,
  cardAriaLabel,
  type CardColumn,
  pickView,
  planCard,
  sortOptionsFrom,
  textOf,
} from "@/registry/bases/radix/components/responsive-table-logic";

const col = (key: string, extra: Partial<CardColumn> = {}): CardColumn => ({
  key,
  ...extra,
});

describe("planCard", () => {
  it("places each role", () => {
    const plan = planCard([
      col("number", { mobile: "title" }),
      col("customer", { mobile: "subtitle" }),
      col("status", { mobile: "badge" }),
      col("amount", { mobile: "trailing" }),
      col("due", { mobile: "meta" }),
      col("internal", { mobile: "hidden" }),
    ]);
    expect(plan.title.key).toBe("number");
    expect(plan.subtitle?.key).toBe("customer");
    expect(plan.badge?.key).toBe("status");
    expect(plan.trailing?.key).toBe("amount");
    expect(plan.meta.map((c) => c.key)).toEqual(["due"]);
    expect(plan.dropped.map((c) => c.key)).toEqual(["internal"]);
    expect(plan.warnings).toEqual([]);
  });

  it("uses the first visible column as title when none is set", () => {
    const plan = planCard([col("name"), col("city"), col("members")]);
    expect(plan.title.key).toBe("name");
    expect(plan.meta.map((c) => c.key)).toEqual(["city", "members"]);
  });

  it("skips a hidden first column when picking the title", () => {
    const plan = planCard([
      col("id", { mobile: "hidden" }),
      col("name"),
      col("city"),
    ]);
    expect(plan.title.key).toBe("name");
  });

  it("prefers an unroled column over a badge for the fallback title", () => {
    const plan = planCard([col("status", { mobile: "badge" }), col("name")]);
    expect(plan.title.key).toBe("name");
    expect(plan.badge?.key).toBe("status");
  });

  it("turns a second title into the subtitle with a warning", () => {
    const plan = planCard([
      col("a", { mobile: "title" }),
      col("b", { mobile: "title" }),
      col("c"),
    ]);
    expect(plan.title.key).toBe("a");
    expect(plan.subtitle?.key).toBe("b");
    expect(plan.warnings).toHaveLength(1);
    expect(plan.meta.map((c) => c.key)).toEqual(["c"]);
  });

  it("moves extra badges and trailing columns to meta", () => {
    const plan = planCard([
      col("name"),
      col("s1", { mobile: "badge" }),
      col("s2", { mobile: "badge" }),
      col("t1", { mobile: "trailing" }),
      col("t2", { mobile: "trailing" }),
    ]);
    expect(plan.meta.map((c) => c.key)).toEqual(["s2", "t2"]);
  });

  it("drops hideBelow columns without a role and warns", () => {
    const plan = planCard([col("name"), col("city", { hideBelow: "sm" })]);
    expect(plan.dropped.map((c) => c.key)).toEqual(["city"]);
    expect(plan.warnings).toHaveLength(1);
  });

  it("keeps a hideBelow column that has a role", () => {
    const plan = planCard([
      col("name"),
      col("city", { hideBelow: "sm", mobile: "meta" }),
    ]);
    expect(plan.meta.map((c) => c.key)).toEqual(["city"]);
    expect(plan.warnings).toEqual([]);
  });

  it("throws when nothing is left", () => {
    expect(() => planCard([col("a", { mobile: "hidden" })])).toThrow();
    expect(() => planCard([])).toThrow();
  });
});

describe("sortOptionsFrom", () => {
  it("lists sortable columns by sort key and header", () => {
    expect(
      sortOptionsFrom([
        { key: "name", header: "Project", sortable: true },
        { key: "city" },
        { key: "members", sortable: { sortKey: "member_count" }, align: "end" },
        { key: "owner", sortable: true, header: { type: "span" } as never },
      ]),
    ).toEqual([
      { value: "name", label: "Project", kind: "text" },
      { value: "member_count", label: "Members", kind: "number" },
      { value: "owner", label: "Owner", kind: "text" },
    ]);
  });
});

describe("pickView", () => {
  it("follows the width in auto", () => {
    expect(pickView({ wide: true })).toBe("table");
    expect(pickView({ wide: false })).toBe("cards");
  });

  it("honours a forced view", () => {
    expect(pickView({ view: "cards", wide: true })).toBe("cards");
    expect(pickView({ view: "table", wide: false })).toBe("table");
  });
});

describe("breakpointQuery", () => {
  it("maps names to widths", () => {
    expect(breakpointQuery("sm")).toBe("(min-width: 640px)");
    expect(breakpointQuery("md")).toBe("(min-width: 768px)");
    expect(breakpointQuery("lg")).toBe("(min-width: 1024px)");
  });
});

describe("cardAriaLabel and textOf", () => {
  it("joins title and subtitle", () => {
    expect(cardAriaLabel("INV-001", "Northwind")).toBe("INV-001, Northwind");
    expect(cardAriaLabel("INV-001")).toBe("INV-001");
    expect(cardAriaLabel("  ", "x")).toBeUndefined();
    expect(cardAriaLabel(undefined)).toBeUndefined();
  });

  it("reads text from simple nodes only", () => {
    expect(textOf("a")).toBe("a");
    expect(textOf(5)).toBe("5");
    expect(textOf({})).toBeUndefined();
  });
});
