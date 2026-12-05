"use client";

import type { ReactNode } from "react";

import { itemTextClass } from "@/registry/bases/radix/components/item-list-logic";
import {
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export function ItemList<T>({
  items,
  getKey,
  title,
  description,
  leading,
  trailing,
  isPending,
  label,
  loading,
  error,
  onRetry,
  emptyState,
  skeletonRows = 3,
  wrap,
  className,
}: {
  items: readonly T[];
  getKey(item: T): string;
  title(item: T): ReactNode;
  description?(item: T): ReactNode;
  leading?(item: T): ReactNode;
  /** Right side of the row: buttons, RowActions, a status badge. */
  trailing?(item: T): ReactNode;
  /** Dims the row and sets aria-busy while an action on it is in flight. */
  isPending?(item: T): boolean;
  /** Plural noun: the list's accessible name and default empty copy. */
  label: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: Partial<NonNullable<ViewStateProps["emptyState"]>>;
  skeletonRows?: number;
  /** Wrap title and description instead of truncating, e.g. for failure reasons. */
  wrap?: boolean;
  className?: string;
}) {
  return (
    <ViewState
      label={label}
      count={items.length}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyState={{
        size: "sm",
        ...emptyState,
        title: emptyState?.title ?? `No ${label}`,
      }}
      className={className}
      skeleton={
        <ul
          aria-hidden
          className="divide-y divide-edge rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
        >
          {Array.from({ length: skeletonRows }, (_, i) => (
            <li key={i} className="flex items-center gap-3 px-3 py-3">
              <Skeleton className="size-8 rounded-full" />
              <span className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </span>
            </li>
          ))}
        </ul>
      }
    >
      <ul
        data-slot="item-list"
        aria-label={label}
        className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {items.map((item) => {
          const pending = isPending?.(item);
          return (
            <li
              key={getKey(item)}
              data-slot="item-list-row"
              aria-busy={pending || undefined}
              className={cn(
                "flex min-w-0 gap-3 px-3 py-2.5 transition-opacity duration-[var(--dur-base)]",
                wrap ? "items-start" : "items-center",
                pending && "opacity-60",
              )}
            >
              {leading ? <div className="shrink-0">{leading(item)}</div> : null}
              <div className="min-w-0 flex-1">
                <div className={cn(itemTextClass(wrap), "text-sm font-medium")}>
                  {title(item)}
                </div>
                {description ? (
                  <div
                    className={cn(
                      itemTextClass(wrap),
                      "text-xs text-muted-foreground",
                    )}
                  >
                    {description(item)}
                  </div>
                ) : null}
              </div>
              {trailing ? (
                <div className="flex shrink-0 items-center gap-1.5">
                  {trailing(item)}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </ViewState>
  );
}
