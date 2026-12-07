"use client";

import { InboxIcon, TriangleAlertIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

import { BusyLine } from "@/registry/bases/radix/components/busy-line";
import { Callout } from "@/registry/bases/radix/components/callout";
import {
  EmptyState,
  type EmptyStateProps,
  NoResultsState,
} from "@/registry/bases/radix/components/empty-state";
import { RetryButton } from "@/registry/bases/radix/components/retry-notice";
import {
  isSkeletonVariant,
  resolveViewState,
  type SkeletonVariant,
  viewStateAnnouncement,
} from "@/registry/bases/radix/components/view-state-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type { SkeletonVariant };

export function ViewSkeleton({
  variant = "list",
  rows = 4,
  className,
}: {
  variant?: SkeletonVariant;
  rows?: number;
  className?: string;
}) {
  if (variant === "page") {
    return (
      <div
        aria-hidden
        data-slot="view-skeleton"
        className={cn("flex min-w-0 flex-col gap-5", className)}
      >
        <div className="grid gap-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
        <ViewSkeleton variant="list" rows={rows} />
      </div>
    );
  }
  if (variant === "form") {
    return (
      <div
        aria-hidden
        data-slot="view-skeleton"
        className={cn(
          "grid gap-4 rounded-lg border border-edge bg-surface p-4 shadow-[var(--depth-md)]",
          className,
        )}
      >
        {Array.from({ length: Math.min(rows, 6) }, (_, i) => (
          <div key={i} className="grid gap-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        ))}
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>
    );
  }
  if (variant === "video") {
    return (
      <div
        aria-hidden
        data-slot="view-skeleton"
        className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}
      >
        {Array.from({ length: Math.min(rows, 6) }, (_, i) => (
          <div key={i} className="grid gap-2">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        ))}
      </div>
    );
  }
  if (variant === "cards") {
    return (
      <div
        aria-hidden
        data-slot="view-skeleton"
        className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}
      >
        {Array.from({ length: Math.min(rows, 6) }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
    );
  }
  return (
    <div
      aria-hidden
      data-slot="view-skeleton"
      className={cn(
        "divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
    >
      {variant === "table" ? (
        <div className="h-9 bg-muted/30 px-3.5 py-2.5">
          <Skeleton className="h-3 w-24" />
        </div>
      ) : null}
      {Array.from({ length: rows }, (_, i) =>
        variant === "table" ? (
          <div key={i} className="flex h-10 items-center gap-6 px-3.5">
            <Skeleton className="h-3.5 w-40 max-w-[40%]" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="ml-auto hidden h-3.5 w-16 sm:block" />
          </div>
        ) : (
          <div key={i} className="flex items-center gap-3 px-3.5 py-3">
            <Skeleton className="size-8 shrink-0 rounded-md" />
            <div className="grid min-w-0 flex-1 gap-1.5">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="hidden h-5 w-16 sm:block" />
          </div>
        ),
      )}
    </div>
  );
}

export type ViewStateProps = {
  /** Plural noun for announcements and default copy, e.g. "projects". */
  label: string;
  /** Items available to render. 0 hands control to the loading/error/empty rungs. */
  count: number;
  /** First load, nothing to show yet. */
  loading?: boolean;
  /** Refetch with content on screen: content dims. */
  fetching?: boolean;
  /** Failure message. With content it becomes a banner; without, the body. */
  error?: string | null;
  onRetry?: () => void;
  /** Disables Retry and shows its spinner while a retry is in flight. */
  retrying?: boolean;
  /** Overrides the failure copy (title of the full state / of the stale banner). */
  errorTitle?: string;
  staleTitle?: string;
  /** Skeleton variant, or your own node. */
  skeleton?: SkeletonVariant | ReactNode;
  skeletonRows?: number;
  /** Copy for the empty rung, rendered through EmptyState; prefer this to `empty`. */
  emptyState?: Pick<
    EmptyStateProps,
    "title" | "description" | "icon" | "actions" | "size"
  >;
  /** Replaces the whole empty rung. Prefer `emptyState`. */
  empty?: ReactNode;
  /** When set and there are no items, shows "no results" with a clear button. */
  noResults?: { activeCount?: number; onClear: () => void };
  /** Draws a dashed frame around the empty, no-results and error rungs; pass false inside a card. */
  bordered?: boolean;
  className?: string;
  children: ReactNode;
};

function useHeldHeight(hold: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!hold || !el) return;
    el.style.minHeight = `${el.offsetHeight}px`;
    return () => {
      el.style.minHeight = "";
    };
  }, [hold]);
  return ref;
}

export function ViewState({
  label,
  count,
  loading,
  fetching,
  error,
  onRetry,
  retrying,
  errorTitle,
  staleTitle,
  skeleton = "list",
  skeletonRows,
  emptyState,
  empty,
  noResults,
  bordered = true,
  className,
  children,
}: ViewStateProps) {
  const decision = resolveViewState({
    count,
    loading,
    failed: Boolean(error),
    filtered: Boolean(noResults),
  });
  const contentRef = useHeldHeight(
    Boolean(fetching) && decision.kind === "content",
  );
  const retry = onRetry ? (
    <RetryButton onRetry={onRetry} retrying={retrying} />
  ) : undefined;

  let body: ReactNode;
  switch (decision.kind) {
    case "loading":
      // Appears after a beat: a read that finishes at once never flashes it.
      body = (
        <div className="animate-in duration-200 fade-in-0 fill-mode-backwards [animation-delay:250ms]">
          {isSkeletonVariant(skeleton) ? (
            <ViewSkeleton variant={skeleton} rows={skeletonRows} />
          ) : (
            skeleton
          )}
        </div>
      );
      break;
    case "error":
      body = (
        <EmptyState
          size="md"
          tone="error"
          bordered={bordered}
          icon={TriangleAlertIcon}
          title={errorTitle ?? `Could not load ${label}`}
          description={error}
          actions={retry}
        />
      );
      break;
    case "no-results":
      body = noResults ? (
        <NoResultsState
          size="md"
          bordered={bordered}
          activeCount={noResults.activeCount}
          onClear={noResults.onClear}
        />
      ) : null;
      break;
    case "empty":
      body = empty ?? (
        <EmptyState
          size="md"
          icon={InboxIcon}
          bordered={bordered}
          {...emptyState}
          title={emptyState?.title ?? `No ${label} yet`}
        />
      );
      break;
    case "content":
      body = (
        <div
          ref={contentRef}
          className={cn(
            "transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
            fetching && "opacity-60 [transition-delay:150ms]",
          )}
        >
          {children}
        </div>
      );
      break;
  }

  return (
    <div
      data-slot="view-state"
      data-state={decision.kind}
      aria-busy={loading || fetching || undefined}
      className={cn("relative flex min-w-0 flex-col gap-3", className)}
    >
      <BusyLine active={Boolean(fetching) && decision.kind === "content"} />
      <output aria-live="polite" className="sr-only">
        {viewStateAnnouncement(decision, label, fetching)}
      </output>
      {decision.stale ? (
        <Callout
          compact
          tone="warning"
          title={staleTitle ?? `Could not refresh ${label}`}
          action={retry}
        >
          {error}
        </Callout>
      ) : null}
      {body}
    </div>
  );
}
