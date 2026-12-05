"use client";

import type { ReactNode } from "react";

import {
  defaultIsEmpty,
  errorMessage,
} from "@/registry/bases/radix/components/query-boundary-logic";
import {
  type SkeletonVariant,
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type QueryLike<T> = {
  data: T | undefined;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  isFetching?: boolean;
  refetch: () => unknown;
};

export type QueryBoundaryProps<T> = {
  query: QueryLike<T>;
  /** Render the data. Only called when `data` is defined and not empty. */
  children: (data: T) => ReactNode;
  /** Decide "empty"; defaults to empty arrays. */
  isEmpty?: (data: T) => boolean;
  /** Copy for the empty state (rendered through EmptyState, with an icon by default). */
  emptyState?: ViewStateProps["emptyState"];
  /** Fully custom empty node. Prefer `emptyState`. */
  empty?: ReactNode;
  /** Custom loading skeleton; defaults to `skeleton` rows. */
  loading?: ReactNode;
  skeleton?: SkeletonVariant;
  rows?: number;
  /** Noun for messages, e.g. "teams". */
  label?: string;
  className?: string;
};

export function QueryBoundary<T>({
  query,
  children,
  isEmpty = defaultIsEmpty,
  emptyState,
  empty,
  loading,
  skeleton = "list",
  rows = 4,
  label = "items",
  className,
}: QueryBoundaryProps<T>) {
  const { data, isPending, isError, error, isFetching, refetch } = query;
  const hasData = data !== undefined && !isEmpty(data);
  return (
    <ViewState
      label={label}
      count={hasData ? 1 : 0}
      loading={data === undefined && isPending}
      error={isError ? errorMessage(error) : null}
      onRetry={() => void refetch()}
      retrying={Boolean(isFetching)}
      skeleton={loading ?? skeleton}
      skeletonRows={rows}
      emptyState={emptyState}
      empty={empty}
      className={cn("min-w-0", className)}
    >
      {hasData ? children(data) : null}
    </ViewState>
  );
}
