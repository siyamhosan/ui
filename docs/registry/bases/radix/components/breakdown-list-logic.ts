import { wholePercentText } from "@/registry/bases/radix/lib/percent-text";

export type BreakdownSort = "desc" | "none";
export type CollapseRest = "other" | "show-more" | "none";

export type BreakdownInput = {
  id: string;
  /** Plain-text name for screen readers and sorting ties. */
  text: string;
  value: number;
};

export type BreakdownRow<T extends BreakdownInput> = {
  item: T;
  /** Share of the total, 0 to 1, capped at 1. */
  share: number;
  /** Bar width in percent. */
  barPct: number;
};

export type BreakdownOther = {
  count: number;
  value: number;
  share: number;
  barPct: number;
};

export type PrepareOptions = {
  total?: number;
  sort?: BreakdownSort;
  maxRows?: number;
  collapseRest?: CollapseRest;
  /** Shows every row when collapseRest is "show-more". */
  expanded?: boolean;
  barScale?: "max" | "total";
};

export type PreparedRows<T extends BreakdownInput> = {
  rows: BreakdownRow<T>[];
  other?: BreakdownOther;
  /** Rows kept out of `rows` for "show-more". */
  hiddenCount: number;
  /** Rows "show-more" folds, counted whether or not it is expanded. */
  foldableCount: number;
  total: number;
};

export const MIN_BAR_PCT = 2;

export function barPercent(value: number, max: number): number {
  if (!(value > 0) || !(max > 0)) return 0;
  return Math.min(100, Math.max(MIN_BAR_PCT, (value / max) * 100));
}

export function shareOf(value: number, total: number): number {
  if (!(value > 0) || !(total > 0)) return 0;
  return Math.min(1, value / total);
}

export const shareText = wholePercentText;

export function prepareRows<T extends BreakdownInput>(
  items: readonly T[],
  {
    total,
    sort = "desc",
    maxRows,
    collapseRest = "none",
    expanded = false,
    barScale = "max",
  }: PrepareOptions = {},
): PreparedRows<T> {
  const valid = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => Number.isFinite(item.value) && item.value >= 0);
  if (sort === "desc")
    valid.sort(
      (a, b) =>
        b.item.value - a.item.value ||
        a.item.text.localeCompare(b.item.text) ||
        a.index - b.index,
    );
  const sorted = valid.map(({ item }) => item);
  const sum = sorted.reduce((n, i) => n + i.value, 0);
  const base = total !== undefined && total > 0 ? total : sum;
  const max = Math.max(0, ...sorted.map((i) => i.value));
  const scale = barScale === "total" ? base : max;
  const toRow = (item: T): BreakdownRow<T> => ({
    item,
    share: shareOf(item.value, base),
    barPct: barPercent(item.value, scale),
  });

  const limit = maxRows !== undefined ? Math.max(1, maxRows) : undefined;
  if (limit === undefined || sorted.length <= limit || collapseRest === "none")
    return {
      rows: sorted.map(toRow),
      hiddenCount: 0,
      foldableCount: 0,
      total: base,
    };

  if (collapseRest === "show-more") {
    const foldable = sorted.length - limit;
    if (expanded)
      return {
        rows: sorted.map(toRow),
        hiddenCount: 0,
        foldableCount: foldable,
        total: base,
      };
    return {
      rows: sorted.slice(0, limit).map(toRow),
      hiddenCount: foldable,
      foldableCount: foldable,
      total: base,
    };
  }

  const folded = sorted.slice(limit);
  if (folded.length < 2)
    return {
      rows: sorted.map(toRow),
      hiddenCount: 0,
      foldableCount: 0,
      total: base,
    };
  const value = folded.reduce((n, i) => n + i.value, 0);
  return {
    rows: sorted.slice(0, limit).map(toRow),
    other: {
      count: folded.length,
      value,
      share: shareOf(value, base),
      barPct: barPercent(value, scale),
    },
    hiddenCount: 0,
    foldableCount: 0,
    total: base,
  };
}

export function rowAriaLabel(
  row: Pick<BreakdownRow<BreakdownInput>, "item" | "share">,
  formatValue: (n: number) => string,
  showShare = true,
): string {
  const parts = [row.item.text, formatValue(row.item.value)];
  if (showShare) parts.push(shareText(row.share));
  return parts.join(", ");
}
