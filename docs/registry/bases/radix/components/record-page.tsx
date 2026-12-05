"use client";

import type { ReactNode } from "react";

import {
  DetailHeader,
  type DetailHeaderProps,
} from "@/registry/bases/radix/components/detail-header";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export function RecordPage({
  header,
  rail,
  railLabel = "Properties",
  loading,
  notFound,
  children,
  className,
}: {
  header: DetailHeaderProps;
  /** Properties and activity (InfoPanel, RecentActivity). */
  rail?: ReactNode;
  /** Names the rail landmark. */
  railLabel?: string;
  loading?: boolean;
  /** Replaces the whole page, e.g. an EmptyState with a back link. */
  notFound?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  if (notFound) {
    return (
      <div data-slot="record-page" data-state="not-found" className={className}>
        {notFound}
      </div>
    );
  }
  return (
    <div
      data-slot="record-page"
      data-state={loading ? "loading" : "ready"}
      aria-busy={loading || undefined}
      className={cn("@container flex min-w-0 flex-col gap-6", className)}
    >
      <DetailHeader {...header} loading={loading || header.loading} />
      <div
        className={cn(
          "grid min-w-0 gap-6",
          rail && "@3xl:grid-cols-[minmax(0,1fr)_20rem]",
        )}
      >
        <div className="flex min-w-0 flex-col gap-6">
          {loading ? <BodySkeleton /> : children}
        </div>
        {rail ? (
          <aside
            aria-label={railLabel}
            className="flex min-w-0 flex-col gap-6 @3xl:sticky @3xl:top-4 @3xl:self-start"
          >
            {loading ? <Skeleton className="h-48 w-full rounded-xl" /> : rail}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

function BodySkeleton() {
  return (
    <>
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
    </>
  );
}
