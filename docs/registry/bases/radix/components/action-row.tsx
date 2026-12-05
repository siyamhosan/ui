import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export function ActionRowList({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="action-row-list"
      className={cn(
        "min-w-0 divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
      {...props}
    />
  );
}

export function ActionRow({
  leading,
  title,
  badges,
  children,
  trailing,
  pending,
  className,
  ...props
}: Omit<ComponentProps<"li">, "title"> & {
  leading?: ReactNode;
  title: ReactNode;
  /** Status or "Current" badges placed after the title. */
  badges?: ReactNode;
  /** Detail lines under the title (one muted line each). */
  children?: ReactNode;
  trailing?: ReactNode;
  pending?: boolean;
}) {
  return (
    <li
      data-slot="action-row"
      aria-busy={pending || undefined}
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 transition-opacity duration-[var(--dur-base)]",
        pending && "opacity-60",
        className,
      )}
      {...props}
    >
      {leading ? <span className="shrink-0">{leading}</span> : null}
      <div className="grid min-w-0 flex-1 basis-48 gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
          <div className="max-w-full min-w-0 truncate">{title}</div>
          {badges}
        </div>
        {children}
      </div>
      {trailing ? (
        <div className="flex shrink-0 items-center gap-2">{trailing}</div>
      ) : null}
    </li>
  );
}

export function ActionRowLine({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      data-slot="action-row-line"
      className={cn(
        "min-w-0 truncate text-xs text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ActionRowSkeleton({ className }: { className?: string }) {
  return (
    <li
      data-slot="action-row-skeleton"
      aria-hidden
      className={cn("flex items-center gap-3 px-3 py-3", className)}
    >
      <Skeleton className="size-8 shrink-0 rounded-full" />
      <div className="grid flex-1 gap-1.5">
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-8 w-20" />
    </li>
  );
}
