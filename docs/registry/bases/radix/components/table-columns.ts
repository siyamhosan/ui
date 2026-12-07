import type { ReactNode } from "react";

export type ProportionalWidth = { type: "proportional"; value: number };
export type PixelWidth = { type: "pixel"; value: number };
export type ColumnWidth = ProportionalWidth | PixelWidth;
export type TableColumnAlign = "start" | "center" | "end";

export const proportional = (value: number): ProportionalWidth => ({
  type: "proportional",
  value,
});

export const pixel = (value: number): PixelWidth => ({
  type: "pixel",
  value,
});

export type TableSortableColumnConfig = { sortKey?: string };

/** Describes one column of a table. */
export interface TableColumn<T extends Record<string, unknown>> {
  key: string;
  header?: ReactNode;
  width?: ColumnWidth;
  align?: TableColumnAlign;
  resizable?: boolean;
  /** Right-aligned figures use tabular-nums so digits line up. Implied by `align: "end"`. */
  numeric?: boolean;
  sortable?: boolean | TableSortableColumnConfig;
  /** Hides the column below this breakpoint (sm 640 px, md 768 px). Never the first column. */
  hideBelow?: "sm" | "md";
  /** Runs during render, so it must not call hooks; render a component instead. */
  renderCell?: (item: T) => ReactNode;
}

export function columnSortKey<T extends Record<string, unknown>>(
  column: TableColumn<T>,
): string | null {
  if (!column.sortable) return null;
  return typeof column.sortable === "object"
    ? (column.sortable.sortKey ?? column.key)
    : column.key;
}

export function columnHeaderLabel<T extends Record<string, unknown>>(
  column: TableColumn<T>,
): ReactNode {
  if (column.header !== undefined) return column.header;
  return column.key.charAt(0).toUpperCase() + column.key.slice(1);
}
