"use client";

import {
  type ElementType,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import {
  DataTable,
  type DataTableProps,
} from "@/registry/bases/radix/components/data-table";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { Hint } from "@/registry/bases/radix/components/hint";
import {
  type Breakpoint,
  breakpointQuery,
  cardAriaLabel,
  type MobileRole,
  pickView,
  planCard,
  sortOptionsFrom,
  textOf,
} from "@/registry/bases/radix/components/responsive-table-logic";
import { SortControl } from "@/registry/bases/radix/components/sort-control";
import {
  columnHeaderLabel,
  pixel,
  type TableColumn,
} from "@/registry/bases/radix/components/table-columns";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type { MobileRole } from "@/registry/bases/radix/components/responsive-table-logic";

export type ResponsiveColumn<T extends Record<string, unknown>> =
  TableColumn<T> & {
    /** Where the column goes on a card. Columns without a role are listed as label and value pairs. */
    mobile?: MobileRole;
    /** Label for the column in a card's list of details. Defaults to the header. */
    mobileLabel?: ReactNode;
    /** Replaces the cell content on a card. */
    renderMobile?: (row: T) => ReactNode;
  };

export type ResponsiveTableProps<T extends Record<string, unknown>> = Omit<
  DataTableProps<T>,
  "columns"
> & {
  columns: readonly ResponsiveColumn<T>[];
  /** Width from which the table shows; cards show below it. Defaults to `md`. */
  breakpoint?: Breakpoint;
  /** Same node on the table and on the cards, such as an action menu. */
  rowActions?: (row: T) => ReactNode;
  /** Names the table and the card list for assistive technology. */
  caption: string;
  emptyState?: ReactNode;
  loading?: boolean;
  skeletonRows?: number;
  cardClassName?: string;
  /** Forces one rendering instead of following the width. */
  view?: "auto" | "table" | "cards";
  /** View used for the server render and before the width is known. Defaults to `table`. */
  defaultView?: "table" | "cards";
  /** Replaces the sort choices derived from sortable columns. */
  sortOptions?: { value: string; label: string }[];
  /** Component for card links, such as your router's Link. Defaults to `a`. */
  linkComponent?: ElementType;
};

const ACTIONS_KEY = "__actions";

function useWide(breakpoint: Breakpoint, fallback: boolean) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(breakpointQuery(breakpoint));
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(breakpointQuery(breakpoint)).matches,
    () => fallback,
  );
}

export function ResponsiveTable<T extends Record<string, unknown>>(
  props: ResponsiveTableProps<T>,
) {
  const {
    columns,
    breakpoint = "md",
    rowActions,
    caption,
    emptyState,
    loading,
    skeletonRows = 5,
    cardClassName,
    view,
    defaultView = "table",
    sortOptions,
    linkComponent,
    ...tableProps
  } = props;
  const wide = useWide(breakpoint, defaultView === "table");
  const mode = pickView({ view, wide });
  const root = useRef<HTMLElement>(null);
  const focused = useRef<{ id: string; kind: "select" | "actions" } | null>(
    null,
  );

  const tableColumns = useMemo<TableColumn<T>[]>(
    () =>
      rowActions
        ? [
            ...columns,
            {
              key: ACTIONS_KEY,
              header: <span className="sr-only">Actions</span>,
              width: pixel(56),
              align: "end",
              renderCell: (row) => (
                <div data-row-actions className="flex justify-end">
                  {rowActions(row)}
                </div>
              ),
            },
          ]
        : [...columns],
    [columns, rowActions],
  );

  const plan = useMemo(() => planCard(columns), [columns]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    for (const warning of plan.warnings)
      console.warn(`ResponsiveTable: ${warning}`);
  }, [plan]);

  useEffect(() => {
    const target = focused.current;
    if (root.current?.dataset.view !== mode) return;
    if (!target || document.activeElement !== document.body) return;
    const row = root.current?.querySelector(
      `[data-row-id="${CSS.escape(target.id)}"]`,
    );
    row
      ?.querySelector<HTMLElement>(
        target.kind === "select"
          ? "[role='checkbox']"
          : "[data-row-actions] button",
      )
      ?.focus();
  }, [mode]);

  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    const el = event.target;
    const id = el.closest("[data-row-id]")?.getAttribute("data-row-id");
    if (!id) return;
    if (el.matches("[role='checkbox']"))
      focused.current = { id, kind: "select" };
    else if (el.closest("[data-row-actions]"))
      focused.current = { id, kind: "actions" };
  };

  const options = sortOptions ?? sortOptionsFrom(columns);
  const empty = !loading && tableProps.data.length === 0;
  const body = empty ? (
    (emptyState ?? <EmptyState title="Nothing to show" />)
  ) : loading ? (
    mode === "table" ? (
      <TableSkeleton columns={columns} rows={skeletonRows} />
    ) : (
      <CardSkeleton rows={skeletonRows} className={cardClassName} />
    )
  ) : mode === "table" ? (
    <DataTable {...tableProps} columns={tableColumns} />
  ) : (
    <CardList
      {...tableProps}
      plan={plan}
      caption={caption}
      options={options}
      rowActions={rowActions}
      cardClassName={cardClassName}
      linkComponent={linkComponent}
    />
  );

  return (
    <section
      ref={root}
      aria-label={caption}
      aria-busy={loading || undefined}
      data-slot="responsive-table"
      data-view={mode}
      onFocus={onFocus}
    >
      {body}
    </section>
  );
}

function TableSkeleton<T extends Record<string, unknown>>({
  columns,
  rows,
}: {
  columns: readonly ResponsiveColumn<T>[];
  rows: number;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((c) => (
            <TableHead key={c.key}>{columnHeaderLabel(c)}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: rows }, (_, i) => (
          <TableRow key={i}>
            {columns.map((c) => (
              <TableCell key={c.key}>
                <Skeleton className="h-4 w-3/4" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function CardSkeleton({
  rows,
  className,
}: {
  rows: number;
  className?: string;
}) {
  return (
    <ul className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className={cn(
            "flex flex-col gap-2 rounded-lg border border-edge bg-surface p-3",
            className,
          )}
        >
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-3 w-2/3" />
        </li>
      ))}
    </ul>
  );
}

type CardListProps<T extends Record<string, unknown>> = Omit<
  DataTableProps<T>,
  "columns"
> & {
  plan: ReturnType<typeof planCard<ResponsiveColumn<T>>>;
  caption: string;
  options: { value: string; label: string }[];
  rowActions?: (row: T) => ReactNode;
  cardClassName?: string;
  linkComponent?: ElementType;
};

function CardList<T extends Record<string, unknown>>({
  plan,
  caption,
  options,
  rowActions,
  cardClassName,
  linkComponent,
  ...props
}: CardListProps<T>) {
  const Link: ElementType = linkComponent ?? "a";
  const selectable = Boolean(props.selectedIds && props.onSelectedIdsChange);
  const rowId = (row: T) => String(row[props.idKey]);
  const reasonFor = (row: T) => props.selectionDisabledReason?.(row);
  const canSelect = (row: T) =>
    props.isRowSelectable?.(row) !== false && !reasonFor(row);
  const allIds = props.data.filter(canSelect).map(rowId);
  const allSelected =
    allIds.length > 0 && allIds.every((id) => props.selectedIds?.has(id));
  const someSelected = allIds.some((id) => props.selectedIds?.has(id));
  const showSort = Boolean(props.onSortChange) && options.length > 0;

  const cell = (column: ResponsiveColumn<T>, row: T): ReactNode =>
    column.renderMobile
      ? column.renderMobile(row)
      : column.renderCell
        ? column.renderCell(row)
        : (textOf(row[column.key]) ?? "");

  return (
    <div className="flex flex-col gap-3">
      {selectable || showSort ? (
        <div className="flex items-center justify-between gap-3">
          {selectable ? (
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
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
              Select all
            </label>
          ) : null}
          {showSort ? (
            <SortControl
              className="ml-auto min-w-0 flex-1 sm:flex-none"
              options={options}
              value={{
                key: props.sort ?? options[0]?.value ?? "",
                direction: props.order ?? "asc",
              }}
              onChange={(next) =>
                props.onSortChange?.(next.key, next.direction)
              }
            />
          ) : null}
        </div>
      ) : null}
      <ul aria-label={caption} className="flex flex-col gap-2">
        {props.data.map((row) => {
          const id = rowId(row);
          const href = props.rowHref?.(row);
          const clickable = !href && props.onRowClick;
          const label = props.rowLabel?.(row);
          const selected = props.selectedIds?.has(id) ?? false;
          const active = props.activeRowId === id;
          const title = cell(plan.title, row);
          const subtitle = plan.subtitle ? cell(plan.subtitle, row) : null;
          const stretch =
            "outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring";
          return (
            <li
              key={id}
              data-row-id={id}
              data-state={selected || active ? "selected" : undefined}
              aria-current={active || undefined}
              aria-label={cardAriaLabel(label, textOf(subtitle))}
              className={cn(
                "relative flex gap-3 rounded-lg border border-edge bg-surface p-3 shadow-[var(--depth-sm)]",
                (href || clickable) && "active:bg-muted/50",
                selected &&
                  "bg-[color-mix(in_oklab,var(--primary)_6%,var(--surface))]",
                active && "shadow-[inset_3px_0_0_var(--primary)]",
                cardClassName,
              )}
            >
              {selectable ? (
                <div className="relative z-10 pt-0.5">
                  <Hint content={reasonFor(row)}>
                    <span className="inline-flex">
                      <Checkbox
                        aria-label={label ? `Select ${label}` : "Select row"}
                        disabled={!canSelect(row)}
                        checked={selected}
                        onCheckedChange={(checked) => {
                          const next = new Set(props.selectedIds);
                          if (checked === true) next.add(id);
                          else next.delete(id);
                          props.onSelectedIdsChange?.(next);
                        }}
                      />
                    </span>
                  </Hint>
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium break-words">
                      {href ? (
                        <Link href={href} className={stretch}>
                          {title}
                        </Link>
                      ) : clickable ? (
                        <button
                          type="button"
                          className={cn("text-left", stretch)}
                          onClick={() => props.onRowClick?.(row)}
                        >
                          {title}
                        </button>
                      ) : (
                        title
                      )}
                    </div>
                    {subtitle ? (
                      <div className="text-sm break-words text-muted-foreground">
                        {subtitle}
                      </div>
                    ) : null}
                  </div>
                  {plan.badge || plan.trailing ? (
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {plan.badge ? cell(plan.badge, row) : null}
                      {plan.trailing ? (
                        <div className="font-medium whitespace-nowrap tabular-nums">
                          {cell(plan.trailing, row)}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                  {rowActions ? (
                    <div
                      data-row-actions
                      className="relative z-10 -mt-1 -mr-1 shrink-0"
                    >
                      {rowActions(row)}
                    </div>
                  ) : null}
                </div>
                {plan.meta.length > 0 ? (
                  <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
                    {plan.meta.map((column) => (
                      <div key={column.key} className="min-w-0">
                        <dt className="text-xs text-muted-foreground">
                          {column.mobileLabel ?? columnHeaderLabel(column)}
                        </dt>
                        <dd className="break-words">{cell(column, row)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
