import type { HeaderRows } from "@/registry/bases/radix/lib/column-mapping-types";

export type { HeaderRows };

export type HeaderRowState = "skipped" | "group" | "header" | "data";

export function headerRowState(row: number, rows: HeaderRows): HeaderRowState {
  if (row === rows.headerRowIndex) return "header";
  if (row === rows.groupRowIndex) return "group";
  return row < rows.headerRowIndex ? "skipped" : "data";
}

export function chooseHeaderRow(current: HeaderRows, row: number): HeaderRows {
  return {
    headerRowIndex: row,
    groupRowIndex: current.groupRowIndex !== null && row > 0 ? row - 1 : null,
  };
}
