"use client";

import type { ReactNode } from "react";

import type { EmptyStateProps } from "@/registry/bases/radix/components/empty-state";

import {
  type ActiveFilter,
  ActiveFilters,
  FilterBar,
  FilterSearch,
} from "@/registry/bases/radix/components/filter-bar";
import { BulkBar } from "@/registry/bases/radix/components/list-row";
import { PaginationBar } from "@/registry/bases/radix/components/pagination-bar";
import {
  type PagerPlacement,
  pagerPlacement,
} from "@/registry/bases/radix/components/resource-rows-logic";
import {
  type SkeletonVariant,
  ViewState,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type ResourceViewProps = {
  /** Plural noun used in labels and announcements, e.g. "teams". */
  label: string;
  /** Async status of the data. */
  load?: {
    /** First load, nothing to show yet: skeleton. */
    loading?: boolean;
    /** Refetch with rows already on screen: rows dim, controls stay put. */
    fetching?: boolean;
    /** Failure message. With rows on screen it becomes a banner, otherwise the body. */
    error?: string | null;
    onRetry?: () => void;
  };
  /** Search box (debounced inside FilterSearch). Omit to hide it. */
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
  filters?: {
    /** FilterSelect / FilterMultiSelect controls. */
    controls?: ReactNode;
    /** Chips for what is applied; see toActiveFilters. */
    active?: readonly ActiveFilter[];
    onRemove?: (key: string) => void;
    /** Resets query and filters; shown on the chips and the no-results state. */
    onClear?: () => void;
  };
  /** Right side of the toolbar, e.g. a "New team" button. */
  toolbarActions?: ReactNode;
  pagination?: {
    page: number;
    pageSize: number;
    /** Matches across all pages. Drives the count and the range. */
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    pageSizes?: readonly number[];
    /** Above the rows (just under the toolbar) or below them. Default "bottom". */
    placement?: PagerPlacement;
  };
  /** Banner above the rows, below the chips: a stale-data warning, a legend, a summary. */
  notice?: ReactNode;
  /** Short status line announced politely (e.g. "Showing 12 of 40, refreshed 10:42"). */
  status?: string;
  /** Shown when there is nothing at all (no filters active). */
  empty?: Pick<EmptyStateProps, "title" | "description" | "icon" | "actions">;
  /** Buttons inside the floating bulk bar (shown while rows are selected). */
  bulkActions?: ReactNode;
  className?: string;
};

export function ResourceView({
  label,
  load = {},
  search,
  filters = {},
  toolbarActions,
  pagination,
  empty,
  bulkActions,
  notice,
  status,
  className,
  itemCount,
  skeleton,
  selection,
  children,
}: ResourceViewProps & {
  /** Rows currently on screen. */
  itemCount: number;
  skeleton: SkeletonVariant | ReactNode;
  selection?: { count: number; onClear: () => void };
  children: ReactNode;
}) {
  const { loading = false, fetching = false, error, onRetry } = load;
  const { controls, active = [], onRemove, onClear } = filters;
  const busy = loading || fetching;
  const showToolbar = search || controls || toolbarActions;
  const placed = pagerPlacement(pagination);
  const pager = pagination ? (
    <PaginationBar
      label={label}
      page={pagination.page}
      pageSize={pagination.pageSize}
      pageSizes={pagination.pageSizes}
      total={pagination.total}
      busy={busy}
      onPageChange={pagination.onPageChange}
      onPageSizeChange={pagination.onPageSizeChange}
    />
  ) : null;

  return (
    <div
      data-slot="resource-view"
      aria-busy={busy || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {showToolbar ? (
        <FilterBar>
          {search ? (
            <FilterSearch
              value={search.value}
              onValueChange={search.onChange}
              placeholder={search.placeholder ?? `Search ${label}`}
              label={`Search ${label}`}
            />
          ) : null}
          {controls}
          {toolbarActions ? (
            <div className="ml-auto flex items-center gap-2">
              {toolbarActions}
            </div>
          ) : null}
        </FilterBar>
      ) : null}
      {onRemove ? (
        <ActiveFilters
          filters={active}
          onRemove={onRemove}
          onClearAll={onClear}
        />
      ) : null}
      {notice ? <div data-slot="resource-notice">{notice}</div> : null}
      <output
        data-slot="resource-status"
        aria-live="polite"
        className={status ? "text-xs text-muted-foreground" : "sr-only"}
      >
        {status ?? ""}
      </output>
      {placed.top ? pager : null}
      <ViewState
        label={label}
        count={itemCount}
        loading={loading}
        fetching={fetching}
        error={error}
        onRetry={onRetry}
        skeleton={skeleton}
        emptyState={empty}
        noResults={
          active.length > 0 && onClear
            ? { activeCount: active.length, onClear }
            : undefined
        }
      >
        {children}
      </ViewState>
      {selection ? (
        <BulkBar count={selection.count} onClear={selection.onClear}>
          {bulkActions}
        </BulkBar>
      ) : null}
      {placed.bottom ? pager : null}
    </div>
  );
}
