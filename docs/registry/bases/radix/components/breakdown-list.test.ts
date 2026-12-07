import { describe, expect, it } from "vitest";

import {
  barPercent,
  prepareRows,
  rowAriaLabel,
  shareText,
} from "@/registry/bases/radix/components/breakdown-list-logic";

const it_ = (id: string, value: number, text = id) => ({ id, text, value });

describe("barPercent", () => {
  it("scales against the max", () => {
    expect(barPercent(50, 100)).toBe(50);
    expect(barPercent(100, 100)).toBe(100);
  });

  it("gives non-zero values a minimum width and zero none", () => {
    expect(barPercent(0.1, 100)).toBe(2);
    expect(barPercent(0, 100)).toBe(0);
    expect(barPercent(5, 0)).toBe(0);
  });
});

describe("prepareRows", () => {
  it("sorts descending with ties by label", () => {
    const { rows } = prepareRows([it_("b", 5), it_("a", 5), it_("c", 9)]);
    expect(rows.map((r) => r.item.id)).toEqual(["c", "a", "b"]);
  });

  it("keeps input order with sort none", () => {
    const { rows } = prepareRows([it_("b", 1), it_("a", 9)], { sort: "none" });
    expect(rows.map((r) => r.item.id)).toEqual(["b", "a"]);
  });

  it("drops negative and NaN values", () => {
    const { rows } = prepareRows([it_("a", 4), it_("b", -1), it_("c", NaN)]);
    expect(rows.map((r) => r.item.id)).toEqual(["a"]);
  });

  it("computes shares of the sum and bars of the max", () => {
    const { rows } = prepareRows([it_("a", 75), it_("b", 25)]);
    expect(rows[0]?.share).toBe(0.75);
    expect(rows[0]?.barPct).toBe(100);
    expect(rows[1]?.barPct).toBeCloseTo(33.33, 1);
  });

  it("uses share as the bar in total scale", () => {
    const { rows } = prepareRows([it_("a", 75), it_("b", 25)], {
      barScale: "total",
    });
    expect(rows[0]?.barPct).toBe(75);
  });

  it("caps shares at 100% when total is below the sum", () => {
    const { rows } = prepareRows([it_("a", 80), it_("b", 40)], { total: 50 });
    expect(rows.map((r) => r.share)).toEqual([1, 0.8]);
  });

  it("returns zero shares and no bars for zero values", () => {
    const { rows } = prepareRows([it_("a", 0), it_("b", 0)]);
    expect(rows.map((r) => [r.share, r.barPct])).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });

  it("folds the rest into Other when two or more remain", () => {
    const items = [10, 9, 8, 7].map((v, i) => it_(`r${i}`, v));
    const { rows, other } = prepareRows(items, {
      maxRows: 2,
      collapseRest: "other",
    });
    expect(rows).toHaveLength(2);
    expect(other).toMatchObject({ count: 2, value: 15 });
  });

  it("keeps a single leftover row instead of an Other of one", () => {
    const items = [10, 9, 8].map((v, i) => it_(`r${i}`, v));
    const { rows, other } = prepareRows(items, {
      maxRows: 2,
      collapseRest: "other",
    });
    expect(rows).toHaveLength(3);
    expect(other).toBeUndefined();
  });

  it("hides rows for show-more until expanded", () => {
    const items = [5, 4, 3, 2].map((v, i) => it_(`r${i}`, v));
    const opts = { maxRows: 2, collapseRest: "show-more" as const };
    const closed = prepareRows(items, opts);
    expect(closed.rows).toHaveLength(2);
    expect(closed.hiddenCount).toBe(2);
    const open = prepareRows(items, { ...opts, expanded: true });
    expect(open.rows).toHaveLength(4);
    expect(open.hiddenCount).toBe(0);
  });

  it("counts only valid rows as foldable", () => {
    const items = [5, 4, 3, -1, Number.NaN].map((v, i) => it_(`r${i}`, v));
    const opts = { maxRows: 2, collapseRest: "show-more" as const };
    expect(prepareRows(items, opts).foldableCount).toBe(1);
    expect(prepareRows(items, { ...opts, expanded: true }).foldableCount).toBe(
      1,
    );
    expect(prepareRows(items.slice(0, 2), opts).foldableCount).toBe(0);
  });

  it("returns nothing for no items", () => {
    expect(prepareRows([]).rows).toEqual([]);
  });
});

describe("text helpers", () => {
  it("formats shares with a floor label", () => {
    expect(shareText(0.001)).toBe("<1%");
    expect(shareText(0.38)).toBe("38%");
  });

  it("reads a row as label, value and share", () => {
    const { rows } = prepareRows([it_("a", 38, "Search"), it_("b", 62)]);
    const row = rows.find((r) => r.item.id === "a");
    expect(rowAriaLabel(row!, (n) => n.toLocaleString("en-US"))).toBe(
      "Search, 38, 38%",
    );
  });

  it("can leave the share out", () => {
    const { rows } = prepareRows([it_("a", 1204, "Search")]);
    expect(
      rowAriaLabel(rows[0]!, (n) => n.toLocaleString("en-US"), false),
    ).toBe("Search, 1,204");
  });
});
