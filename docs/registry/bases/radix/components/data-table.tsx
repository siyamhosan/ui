"use client";

import {
  type ColumnDef,
  flexRender,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useMemo } from "react";

import type { ToggleMods } from "@/registry/bases/radix/components/query-wide-selection-logic";

import { rovingTabStop } from "@/registry/bases/radix/components/data-table-logic";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  columnHeaderLabel,
  columnSortKey,
  type TableColumn,
} from "@/registry/bases/radix/components/table-columns";
import { useRangeSelect } from "@/registry/bases/radix/components/use-range-select";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

const features = tableFeatures({});

const alignClass = {
  start: "text-left",
  center: "text-center",
  end: "text-right",
} as const;

const hideClass = { sm: "max-sm:hidden", md: "max-md:hidden" } as const;

export type DataTableProps<T extends Record<string, unknown>> = {
  data: readonly T[];
  columns: readonly TableColumn<T>[];
  idKey: keyof T & string;
  density?: "compact" | "balanced" | "spacious";
  hasHover?: boolean;
  isStriped?: boolean;
  truncate?: boolean;
  sort?: string;
  order?: "asc" | "desc";
  onSortChange?: (sort: string, order: "asc" | "desc") => void;
  /** Click handler for rows without an `href`; a click on a control inside the row is left to that control. */
  onRowClick?: (row: T) => void;
  /** Roving focus for clickable rows: only the open row, or else the first, is a Tab stop. */
  rovingFocus?: boolean;
  /** Rows scroll inside the table under a fixed header; for lists of a few dozen rows. */
  scrollBody?: boolean;
  /** Id of the row that is open elsewhere (a peek sheet, a detail pane): tinted, aria-current. */
  activeRowId?: string | null;
  /** Real link per row (supports Cmd/Ctrl-click and middle-click). Wins over onRowClick. */
  rowHref?: (row: T) => string | undefined;
  /** Human name of a row, used in accessible labels such as "Select <name>". */
  rowLabel?: (row: T) => string;
  /** Adds a leading checkbox column when both are provided. */
  selectedIds?: ReadonlySet<string>;
  onSelectedIdsChange?: (ids: Set<string>) => void;
  /** Takes over a row checkbox click; `mods.range` is Shift and `mods.extend` is Ctrl or Cmd. */
  onToggleRow?: (id: string, checked: boolean, mods: ToggleMods) => void;
  /** Rows that return false get a disabled checkbox and are skipped by select-all and ranges. */
  isRowSelectable?: (row: T) => boolean;
  /** Why a row cannot be selected; shown as a tooltip on its disabled checkbox. */
  selectionDisabledReason?: (row: T) => string | undefined;
};

const isNumeric = (column: { numeric?: boolean; align?: string }) =>
  column.numeric === true || column.align === "end";

const cellDensity = {
  compact: "px-2 py-1",
  balanced: "px-3 py-2",
  spacious: "px-4 py-3",
} as const;

function renderSlot<P>(slot: unknown, props: P): ReactNode {
  if (typeof slot === "function") return (slot as (p: P) => ReactNode)(props);
  return flexRender(slot as never, props as never) as ReactNode;
}

export function DataTable<T extends Record<string, unknown>>(
  props: DataTableProps<T>,
) {
  const defs = useMemo<ColumnDef<typeof features, T>[]>(
    () =>
      props.columns.map((column) => ({
        id: column.key,
        header: () => columnHeaderLabel(column),
        cell: ({ row }) =>
          column.renderCell
            ? column.renderCell(row.original)
            : String(row.original[column.key] ?? ""),
        meta: column,
      })),
    [props.columns],
  );
  const data = useMemo(() => [...props.data], [props.data]);
  const table = useTable({
    features,
    data,
    columns: defs,
    getRowId: (row) => String(row[props.idKey]),
  });

  const selectable = Boolean(props.selectedIds && props.onSelectedIdsChange);
  const rowId = (row: T) => String(row[props.idKey]);
  const reasonFor = (row: T) => props.selectionDisabledReason?.(row);
  const canSelect = (row: T) =>
    props.isRowSelectable?.(row) !== false && !reasonFor(row);
  const orderedIds = props.data.map(rowId);
  const tabStopId = props.rovingFocus
    ? rovingTabStop(props.activeRowId, orderedIds)
    : undefined;
  const unselectable = new Set(
    props.data.filter((row) => !canSelect(row)).map(rowId),
  );
  // Shift and Ctrl or Cmd also select ticks and clickable rows.
  const range = useRangeSelect({
    orderedIds,
    selected: props.selectedIds ?? new Set(),
    onChange: (next) => props.onSelectedIdsChange?.(next),
    onToggle: props.onToggleRow,
    isSelectable: (rid) => !unselectable.has(rid),
  });
  const allIds = orderedIds.filter((id) => !unselectable.has(id));
  const allSelected =
    allIds.length > 0 && allIds.every((id) => props.selectedIds?.has(id));
  const someSelected = allIds.some((id) => props.selectedIds?.has(id));
  const density = cellDensity[props.density ?? "balanced"];
  const proportionalTotal = props.columns.reduce(
    (sum, c) => sum + (c.width?.type === "proportional" ? c.width.value : 0),
    0,
  );
  const widthStyle = (column: TableColumn<T>) => {
    if (column.width?.type === "pixel") {
      return { width: column.width.value, minWidth: column.width.value };
    }
    if (column.width?.type === "proportional" && proportionalTotal > 0) {
      return {
        width: `${(column.width.value / proportionalTotal) * 100}%`,
      };
    }
    return undefined;
  };

  return (
    <Table
      containerClassName={
        props.scrollBody
          ? "max-h-[max(20rem,calc(100dvh-18rem))] overflow-y-auto"
          : undefined
      }
    >
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {selectable ? (
              <TableHead
                className={cn(
                  density,
                  "sticky top-0 z-10 w-8 bg-surface-sunken",
                )}
              >
                <Checkbox
                  aria-label="Select all rows"
                  disabled={allIds.length === 0}
                  checked={
                    allSelected ? true : someSelected ? "indeterminate" : false
                  }
                  onCheckedChange={(checked) =>
                    props.onSelectedIdsChange?.(
                      checked === true ? new Set(allIds) : new Set(),
                    )
                  }
                />
              </TableHead>
            ) : null}
            {group.headers.map((header) => {
              const column = header.column.columnDef.meta as TableColumn<T>;
              const sortKey = columnSortKey(column);
              const active = sortKey !== null && props.sort === sortKey;
              const sortable = sortKey !== null && props.onSortChange;
              const label = renderSlot(
                header.column.columnDef.header,
                header.getContext(),
              );
              return (
                <TableHead
                  key={header.id}
                  className={cn(
                    density,
                    "sticky top-0 z-10 bg-surface-sunken",
                    alignClass[column.align ?? "start"],
                    isNumeric(column) && "tabular-nums",
                    column.hideBelow && hideClass[column.hideBelow],
                  )}
                  style={widthStyle(column)}
                  aria-sort={
                    active
                      ? props.order === "desc"
                        ? "descending"
                        : "ascending"
                      : undefined
                  }
                >
                  {sortable ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 uppercase hover:text-foreground"
                      onClick={() =>
                        props.onSortChange?.(
                          sortKey,
                          active && props.order !== "desc" ? "desc" : "asc",
                        )
                      }
                    >
                      {label}
                      {active ? (
                        props.order === "desc" ? (
                          <ArrowDown className="size-3.5" aria-hidden />
                        ) : (
                          <ArrowUp className="size-3.5" aria-hidden />
                        )
                      ) : (
                        <ChevronsUpDown
                          className="size-3.5 text-muted-foreground"
                          aria-hidden
                        />
                      )}
                    </button>
                  ) : (
                    label
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row, index) => {
          const href = props.rowHref?.(row.original);
          const label = props.rowLabel?.(row.original);
          const clickable = !href && props.onRowClick;
          let linked = false;
          const active =
            props.activeRowId != null && row.id === props.activeRowId;
          return (
            <TableRow
              key={row.id}
              data-row-id={row.id}
              data-state={
                props.selectedIds?.has(row.id) || active
                  ? "selected"
                  : undefined
              }
              aria-current={active || undefined}
              className={cn(
                props.hasHover === false && "hover:bg-transparent",
                props.isStriped && index % 2 === 1 && "bg-muted/40",
                (href || clickable) && "cursor-pointer",
                clickable &&
                  "outline-none focus-visible:bg-[color-mix(in_oklab,var(--primary)_8%,transparent)] focus-visible:shadow-[inset_3px_0_0_var(--primary)]",
                active && "shadow-[inset_3px_0_0_var(--primary)]",
                href &&
                  "relative [&_a:not([data-row-link])]:relative [&_a:not([data-row-link])]:z-10 [&_button]:relative [&_button]:z-10 [&_input]:relative [&_input]:z-10",
              )}
              {...(clickable
                ? {
                    tabIndex:
                      props.rovingFocus && row.id !== tabStopId ? -1 : 0,
                    ...(props.rovingFocus ? { onFocus: moveTabStop } : {}),
                    onClick: (event: React.MouseEvent<HTMLElement>) => {
                      if (fromInnerControl(event)) return;
                      if (selectable && range.clickItem(row.id, event)) return;
                      props.onRowClick?.(row.original);
                    },
                    // Shift-click would otherwise select the row text.
                    onMouseDown: (event: React.MouseEvent<HTMLElement>) => {
                      if (selectable && event.shiftKey) event.preventDefault();
                    },
                    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === "Enter") {
                        event.preventDefault();
                        props.onRowClick?.(row.original);
                      }
                    },
                  }
                : {})}
            >
              {selectable ? (
                <TableCell className={cn(density, "relative z-10 w-8")}>
                  <Hint content={reasonFor(row.original)}>
                    <span className="inline-flex">
                      <Checkbox
                        aria-label={label ? `Select ${label}` : "Select row"}
                        disabled={!canSelect(row.original)}
                        checked={props.selectedIds?.has(row.id) ?? false}
                        onClick={range.captureMods}
                        onCheckedChange={(checked) =>
                          range.toggle(row.id, checked === true)
                        }
                      />
                    </span>
                  </Hint>
                </TableCell>
              ) : null}
              {row.getAllCells().map((cell) => {
                const column = cell.column.columnDef.meta as TableColumn<T>;
                const content = renderSlot(
                  cell.column.columnDef.cell,
                  cell.getContext(),
                );
                // The first cell carries a stretched link that covers the whole row.
                const withLink = href && !linked;
                if (withLink) linked = true;
                return (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      density,
                      alignClass[column.align ?? "start"],
                      isNumeric(column) && "tabular-nums",
                      props.truncate && "max-w-0 truncate",
                      column.hideBelow && hideClass[column.hideBelow],
                    )}
                  >
                    {withLink ? (
                      <Link
                        href={href}
                        data-row-link
                        className="outline-offset-4 after:absolute after:inset-0 after:content-['']"
                      >
                        {content}
                      </Link>
                    ) : (
                      content
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function fromInnerControl(event: React.MouseEvent<HTMLElement>): boolean {
  const target = event.target as HTMLElement | null;
  const control = target?.closest(
    "a, button, input, select, textarea, label, [role=checkbox], [role=menuitem], [role=combobox], [contenteditable=true]",
  );
  return Boolean(control && control !== event.currentTarget);
}

function moveTabStop(event: React.FocusEvent<HTMLElement>) {
  const row = event.currentTarget;
  if (event.target !== row || row.tabIndex === 0) return;
  for (const other of row.parentElement?.querySelectorAll<HTMLElement>(
    ":scope > [data-row-id][tabindex='0']",
  ) ?? [])
    other.tabIndex = -1;
  row.tabIndex = 0;
}
