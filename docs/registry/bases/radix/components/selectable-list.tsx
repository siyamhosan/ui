"use client";

import { useState } from "react";

import { NoResultsState } from "@/registry/bases/radix/components/empty-state";
import { FilterSearch } from "@/registry/bases/radix/components/filter-bar";
import {
  ListRow,
  type ListRowProps,
  ListRowSkeleton,
  RowList,
} from "@/registry/bases/radix/components/list-row";
import {
  filterBySearch,
  itemToActivate,
} from "@/registry/bases/radix/components/selectable-list-logic";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type SelectableListProps<T> = {
  items: readonly T[];
  getId: (item: T) => string;
  getRow: (
    item: T,
  ) => Pick<
    ListRowProps,
    | "leading"
    | "code"
    | "title"
    | "subtitle"
    | "chips"
    | "chipsNarrow"
    | "status"
    | "meta"
    | "actions"
    | "actionsVisible"
    | "href"
    | "disabled"
  >;
  /** Id of the item shown in the detail pane. */
  activeId?: string | null;
  onActiveChange: (id: string, item: T) => void;
  /** Arrow keys activate as they move focus (email-client feel). Default: Enter/click. */
  followFocus?: boolean;
  /** Adds a local search box matching against this text per item. */
  searchText?: (item: T) => string;
  /** Accessible name of the list and noun in the empty states, e.g. "messages". */
  label: string;
  loading?: boolean;
  /** Failure message; replaces the rows with an error state. */
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Caps height and scrolls inside, so the search box stays put. */
  maxHeight?: string;
  className?: string;
};

export function SelectableList<T>({
  items,
  getId,
  getRow,
  activeId,
  onActiveChange,
  followFocus = false,
  searchText,
  label,
  loading,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  maxHeight,
  className,
}: SelectableListProps<T>) {
  const [query, setQuery] = useState("");
  const q = query.trim();
  const visible = filterBySearch(items, query, searchText);

  return (
    <div
      data-slot="selectable-list"
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      {searchText ? (
        <FilterSearch
          value={query}
          onValueChange={setQuery}
          label={`Search ${label}`}
          placeholder={`Search ${label}`}
          focusKey={false}
          debounceMs={120}
          className="max-w-none min-w-0"
        />
      ) : null}
      <output className="sr-only">
        {q && !loading ? `${visible.length} of ${items.length} ${label}` : ""}
      </output>
      <ViewState
        label={label}
        count={items.length}
        loading={loading}
        error={error}
        onRetry={onRetry}
        skeleton={
          <RowList aria-label={`Loading ${label}`}>
            {Array.from({ length: 6 }, (_, i) => (
              <ListRowSkeleton key={i} />
            ))}
          </RowList>
        }
        emptyState={{
          size: "sm",
          title: emptyTitle ?? `No ${label}`,
          description: emptyDescription,
        }}
      >
        {visible.length === 0 ? (
          <NoResultsState
            size="sm"
            title={`No ${label} match "${q}"`}
            description="Try a different search."
            clearLabel="Clear search"
            onClear={() => setQuery("")}
          />
        ) : (
          <RowList
            aria-label={label}
            className={cn(maxHeight && "overflow-y-auto")}
            style={maxHeight ? { maxHeight } : undefined}
            onKeyUp={(e) => {
              if (!followFocus) return;
              const focusedId = (e.target as HTMLElement)
                .closest<HTMLElement>("[data-item-id]")
                ?.getAttribute("data-item-id");
              const item = itemToActivate(
                e.key,
                focusedId,
                activeId,
                visible,
                getId,
              );
              if (item && focusedId) onActiveChange(focusedId, item);
            }}
          >
            {visible.map((item) => {
              const id = getId(item);
              return (
                <ListRow
                  key={id}
                  data-item-id={id}
                  density="compact"
                  active={id === activeId}
                  onOpen={() => onActiveChange(id, item)}
                  {...getRow(item)}
                />
              );
            })}
          </RowList>
        )}
      </ViewState>
    </div>
  );
}
