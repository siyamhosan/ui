"use client";

import type { ReactNode } from "react";

import {
  ListRow,
  type ListRowProps,
  ListRowSkeleton,
  RowList,
  RowListHeader,
} from "@/registry/bases/radix/components/list-row";
import {
  pageSelection,
  togglePageSelection,
} from "@/registry/bases/radix/components/resource-list-state";
import {
  nextSort,
  type SortOrder,
  type SortState,
} from "@/registry/bases/radix/components/resource-rows-logic";
import {
  ResourceView,
  type ResourceViewProps,
} from "@/registry/bases/radix/components/resource-view";
import { SelectAllCheckbox } from "@/registry/bases/radix/components/select-all-bar";
import { SortHeaderButton } from "@/registry/bases/radix/components/sort-header-button";
import { useRangeSelect } from "@/registry/bases/radix/components/use-range-select";
import { useResourceRows } from "@/registry/bases/radix/components/use-resource-rows";
import { cn } from "@/registry/bases/radix/lib/utils";

export type ResourceListRow = Pick<
  ListRowProps,
  | "leading"
  | "code"
  | "title"
  | "subtitle"
  | "chips"
  | "status"
  | "meta"
  | "actions"
  | "chipsNarrow"
  | "actionsVisible"
  | "href"
  | "disabled"
>;

export type ResourceListHeaderCell =
  | string
  | { label: string; sortKey: string };

export type ResourceListProps<T> = ResourceViewProps & {
  items: readonly T[];
  getId: (item: T) => string;
  /** Maps an item to the ListRow slots. Return a RowStatus for `status`. */
  getRow: (item: T) => ResourceListRow;
  onOpenItem?: (item: T) => void;
  /** Highlights the open item in master/detail layouts. */
  activeId?: string;
  /** Provide both to show row checkboxes, a select-all-on-page checkbox and the bulk bar. */
  selectedIds?: ReadonlySet<string>;
  onSelectedIdsChange?: (ids: Set<string>) => void;
  /** Column captions. Omit for a headerless list (selectable lists still get a header row). */
  header?: {
    name?: ResourceListHeaderCell;
    status?: ResourceListHeaderCell;
    meta?: ResourceListHeaderCell;
  };
  /** Active sort; captions with a `sortKey` become buttons that call `onChange`. */
  sort?: SortState & { onChange: (sort: string, order: SortOrder) => void };
  density?: ListRowProps["density"];
  /** Scroll the rows inside this CSS max-height; the header row stays pinned. */
  maxHeight?: string;
  skeletonRows?: number;
};

export function ResourceList<T>({
  items,
  getId,
  getRow,
  onOpenItem,
  activeId,
  selectedIds,
  onSelectedIdsChange,
  header,
  sort,
  density,
  maxHeight,
  skeletonRows,
  ...view
}: ResourceListProps<T>) {
  const { rows, load } = useResourceRows(items, view.load);
  const selectable = Boolean(selectedIds && onSelectedIdsChange);
  const selected = selectedIds ?? new Set<string>();
  const pageIds = rows.map(getId);
  const range = useRangeSelect({
    orderedIds: pageIds,
    selected,
    onChange: (next) => onSelectedIdsChange?.(next),
  });
  const showHeader = selectable || Boolean(header);

  const caption = (cell: ResourceListHeaderCell | undefined): ReactNode => {
    if (cell === undefined || typeof cell === "string") return cell;
    if (!sort) return cell.label;
    return (
      <SortHeaderButton
        label={cell.label}
        active={sort.value === cell.sortKey}
        order={sort.order}
        onSort={() => {
          const next = nextSort(sort, cell.sortKey);
          sort.onChange(next.value, next.order);
        }}
      />
    );
  };

  const headerRow = (disabled?: boolean) =>
    showHeader ? (
      <RowListHeader
        leadingInset={false}
        status={header ? (caption(header.status) ?? null) : null}
        meta={header ? (caption(header.meta) ?? null) : null}
        className={cn(
          "pl-2",
          maxHeight &&
            "sticky top-0 z-10 bg-surface-sunken shadow-[0_1px_0_var(--border)]",
        )}
      >
        <span className="flex min-w-0 items-center gap-3 pl-1">
          {selectable ? (
            <SelectAllCheckbox
              state={pageSelection(pageIds, selected)}
              disabled={disabled || pageIds.length === 0}
              onToggle={(checked) =>
                onSelectedIdsChange?.(
                  togglePageSelection(pageIds, selected, checked),
                )
              }
            />
          ) : null}
          <span aria-live="polite" className="min-w-0 truncate">
            {selected.size > 0 && selectable
              ? `${selected.size} selected`
              : caption(header?.name ?? view.label)}
          </span>
        </span>
      </RowListHeader>
    ) : null;

  const listClass = maxHeight
    ? "rounded-none border-0 overflow-visible"
    : undefined;
  const frame = (list: ReactNode) =>
    maxHeight ? (
      <div
        style={{ maxHeight }}
        className="overflow-auto rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {list}
      </div>
    ) : (
      list
    );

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
              count: selected.size,
              onClear: () => onSelectedIdsChange?.(new Set()),
            }
          : undefined
      }
      skeleton={frame(
        <RowList aria-label={`Loading ${view.label}`} className={listClass}>
          {headerRow(true)}
          {Array.from({ length: rowCount }, (_, i) => (
            <ListRowSkeleton key={i} />
          ))}
        </RowList>,
      )}
    >
      {frame(
        <RowList aria-label={view.label} className={listClass}>
          {headerRow()}
          {rows.map((item) => {
            const id = getId(item);
            return (
              <ListRow
                key={id}
                data-item-id={id}
                density={density}
                active={id === activeId}
                onOpen={onOpenItem ? () => onOpenItem(item) : undefined}
                checked={selectable ? selected.has(id) : undefined}
                onCheckboxClick={selectable ? range.captureMods : undefined}
                onCheckedChange={
                  selectable
                    ? (checked) => range.toggle(id, checked)
                    : undefined
                }
                {...getRow(item)}
              />
            );
          })}
        </RowList>,
      )}
    </ResourceView>
  );
}
