"use client";

import {
  DataTable,
  type DataTableProps,
} from "@/registry/bases/radix/components/data-table";
import {
  ResourceView,
  type ResourceViewProps,
} from "@/registry/bases/radix/components/resource-view";
import { columnHeaderLabel } from "@/registry/bases/radix/components/table-columns";
import { useResourceRows } from "@/registry/bases/radix/components/use-resource-rows";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type ResourceTableProps<T extends Record<string, unknown>> =
  ResourceViewProps &
    Omit<DataTableProps<T>, "data"> & {
      items: readonly T[];
      skeletonRows?: number;
      /** Scroll the table inside this CSS max-height; the header row stays pinned. */
      maxHeight?: string;
    };

export function ResourceTable<T extends Record<string, unknown>>({
  items,
  columns,
  idKey,
  density,
  hasHover = true,
  isStriped,
  truncate,
  sort,
  order,
  onSortChange,
  onRowClick,
  rowHref,
  rowLabel,
  selectedIds,
  onSelectedIdsChange,
  onToggleRow,
  isRowSelectable,
  selectionDisabledReason,
  skeletonRows,
  maxHeight,
  ...view
}: ResourceTableProps<T>) {
  const { rows, load } = useResourceRows(items, view.load);
  const selectable = Boolean(selectedIds && onSelectedIdsChange);
  const rowCount =
    skeletonRows ?? Math.min(10, Math.max(3, view.pagination?.pageSize ?? 6));
  return (
    <ResourceView
      {...view}
      load={load}
      itemCount={rows.length}
      selection={
        selectable
          ? {
              count: selectedIds?.size ?? 0,
              onClear: () => onSelectedIdsChange?.(new Set()),
            }
          : undefined
      }
      skeleton={
        <div
          aria-hidden
          className="overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
        >
          <Table>
            <TableHeader>
              <TableRow>
                {selectable ? <TableHead className="w-8" /> : null}
                {columns.map((c) => (
                  <TableHead key={c.key}>{columnHeaderLabel(c)}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: rowCount }, (_, r) => (
                <TableRow key={r}>
                  {selectable ? (
                    <TableCell>
                      <Skeleton className="size-4" />
                    </TableCell>
                  ) : null}
                  {columns.map((c, i) => (
                    <TableCell key={c.key}>
                      <Skeleton className={i === 0 ? "h-4 w-40" : "h-4 w-20"} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      }
    >
      <div
        data-slot="resource-table"
        style={maxHeight ? { maxHeight } : undefined}
        className={cn(
          "rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
          maxHeight
            ? "overflow-auto [&_[data-slot=table-container]]:overflow-visible"
            : "overflow-hidden",
        )}
      >
        <DataTable
          data={rows}
          columns={columns}
          idKey={idKey}
          density={density}
          hasHover={hasHover}
          isStriped={isStriped}
          truncate={truncate}
          sort={sort}
          order={order}
          onSortChange={onSortChange}
          onRowClick={onRowClick}
          rowHref={rowHref}
          rowLabel={rowLabel}
          selectedIds={selectedIds}
          onSelectedIdsChange={onSelectedIdsChange}
          onToggleRow={onToggleRow}
          isRowSelectable={isRowSelectable}
          selectionDisabledReason={selectionDisabledReason}
        />
      </div>
    </ResourceView>
  );
}
