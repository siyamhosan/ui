"use client";

import type { ReactNode } from "react";

import type { TableColumn } from "@/registry/bases/radix/components/table-columns";
import type { AdminTableSelection } from "@/registry/bases/radix/components/use-table-row-selection";

import { AdminEmptyState } from "@/registry/bases/radix/components/admin-empty-state";
import { DataTable } from "@/registry/bases/radix/components/data-table";

export function dataTableSelectionProps<T extends Record<string, unknown>>(
  selection: AdminTableSelection | undefined,
  data: readonly T[],
  idKey: keyof T & string,
) {
  if (!selection) {
    return {};
  }
  return {
    selectedIds: new Set(selection.value.ids),
    onSelectedIdsChange: (ids: Set<string>) =>
      selection.onChange({
        ids: data.map((row) => String(row[idKey])).filter((id) => ids.has(id)),
        anchorId: selection.value.anchorId,
      }),
  };
}

export type AdminEmbeddedTableProps<T extends Record<string, unknown>> = {
  data: readonly T[];
  columns: readonly TableColumn<T>[];
  idKey: keyof T & string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActions?: ReactNode;
  density?: "compact" | "balanced" | "comfortable";
  hasHover?: boolean;
  hasCard?: boolean;
  isStriped?: boolean;
  textOverflow?: "wrap" | "truncate";
  rowCount?: number;
  /** Opt-in row selection; see `useAdminTableSelection`. */
  selection?: AdminTableSelection;
  /** Accessible row name for the selection checkbox. */
  getRowLabel?: (row: T) => string;
  /** Opens the row (a peek sheet, a detail pane) on click or Enter. */
  onRowClick?: (row: T) => void;
  /** Id (`idKey` value) of the row that is open: tinted with the brand. */
  selectedId?: string | null;
  /** One Tab stop for the rows; the page moves focus with its own keys. */
  rovingFocus?: boolean;
  /** Rows scroll inside the card under a fixed header. */
  scrollBody?: boolean;
};

export function AdminEmbeddedTable<T extends Record<string, unknown>>(
  props: AdminEmbeddedTableProps<T>,
) {
  if (props.data.length === 0) {
    return (
      <AdminEmptyState
        title={props.emptyTitle ?? "No rows"}
        description={props.emptyDescription}
        actions={props.emptyActions}
        compact
      />
    );
  }

  const table = (
    <DataTable
      data={props.data}
      columns={props.columns}
      idKey={props.idKey}
      density={
        props.density === "comfortable"
          ? "spacious"
          : (props.density ?? "balanced")
      }
      hasHover={props.hasHover ?? true}
      isStriped={props.isStriped}
      truncate={props.textOverflow === "truncate"}
      rowLabel={props.getRowLabel}
      onRowClick={props.onRowClick}
      activeRowId={props.selectedId}
      rovingFocus={props.rovingFocus}
      scrollBody={props.scrollBody}
      {...dataTableSelectionProps(props.selection, props.data, props.idKey)}
    />
  );

  if (props.hasCard) {
    return (
      <div
        data-slot="table-card"
        className="w-full overflow-hidden rounded-xl border bg-card"
      >
        {table}
      </div>
    );
  }
  return table;
}
