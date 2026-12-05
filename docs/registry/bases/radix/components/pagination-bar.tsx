"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

function pageWindow(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }
  const last = pageCount;
  if (page <= 4) return [1, 2, 3, 4, 5, null, last];
  if (page >= last - 3) {
    return [1, null, last - 4, last - 3, last - 2, last - 1, last];
  }
  return [1, null, page - 1, page, page + 1, null, last];
}

type PaginationBarProps = {
  /** 1-based current page. */
  page: number;
  /** Derived from total + pageSize when omitted. */
  pageCount?: number;
  total?: number;
  pageSize?: number;
  pageSizes?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /** Plural noun for the range label and aria-label, e.g. "teams". */
  label?: string;
  /** Request in flight: keeps prior rows visible, disables controls, sets aria-busy. */
  busy?: boolean;
  /** "auto" shows numbered buttons from sm up when pageCount > 1. */
  pageNumbers?: "auto" | "always" | "never";
  className?: string;
};

function PaginationBar({
  page,
  pageCount: pageCountProp,
  total,
  pageSize,
  pageSizes = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
  label = "results",
  busy = false,
  pageNumbers = "auto",
  className,
}: PaginationBarProps) {
  const pageCount =
    pageCountProp ??
    (total !== undefined && pageSize
      ? Math.max(1, Math.ceil(total / pageSize))
      : 1);
  const current = Math.min(Math.max(1, page), pageCount);
  const atStart = current <= 1;
  const atEnd = current >= pageCount;
  const go = (n: number) => {
    if (!busy && n !== current)
      onPageChange(Math.min(Math.max(1, n), pageCount));
  };
  const fmt = new Intl.NumberFormat();

  let range: string | null = null;
  if (total !== undefined) {
    if (total === 0) range = `0 ${label}`;
    else if (pageSize) {
      const from = (current - 1) * pageSize + 1;
      const to = Math.min(current * pageSize, total);
      range = `${fmt.format(from)}-${fmt.format(to)} of ${fmt.format(total)}`;
    } else range = `${fmt.format(total)} ${label}`;
  }

  const sizes =
    pageSize && !pageSizes.includes(pageSize)
      ? [...pageSizes, pageSize].sort((a, b) => a - b)
      : pageSizes;
  const showNumbers = pageNumbers !== "never" && pageCount > 1;

  return (
    <nav
      data-slot="pagination-bar"
      aria-label={`${label} pagination`}
      aria-busy={busy || undefined}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm",
        busy && "[&_[data-slot=pagination-range]]:opacity-60",
        className,
      )}
    >
      <p
        data-slot="pagination-range"
        aria-live="polite"
        className="text-muted-foreground tabular-nums transition-opacity"
      >
        {range ?? `Page ${current} of ${pageCount}`}
      </p>
      <div className="flex items-center gap-2">
        {onPageSizeChange && pageSize ? (
          <Select
            value={String(pageSize)}
            onValueChange={(v) => onPageSizeChange(Number(v))}
            disabled={busy}
          >
            <SelectTrigger size="sm" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="First page"
            className="max-sm:hidden"
            disabled={atStart}
            softDisabled={busy}
            onClick={() => go(1)}
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous page"
            disabled={atStart}
            softDisabled={busy}
            onClick={() => go(current - 1)}
          >
            <ChevronLeft />
          </Button>
          {showNumbers ? (
            <ol
              className={cn(
                "items-center gap-1",
                pageNumbers === "always" ? "flex" : "hidden sm:flex",
              )}
            >
              {pageWindow(current, pageCount).map((n, i) =>
                n === null ? (
                  <li
                    key={`gap-${i}`}
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center text-muted-foreground"
                  >
                    ...
                  </li>
                ) : (
                  <li key={n}>
                    <Button
                      variant={n === current ? "secondary" : "ghost"}
                      size="icon-sm"
                      aria-label={`Page ${n}`}
                      aria-current={n === current ? "page" : undefined}
                      softDisabled={busy}
                      className="tabular-nums"
                      onClick={() => go(n)}
                    >
                      {n}
                    </Button>
                  </li>
                ),
              )}
            </ol>
          ) : null}
          <span
            style={{ minWidth: `${String(pageCount).length * 2 + 5}ch` }}
            className={cn(
              "px-2 text-center text-muted-foreground tabular-nums",
              showNumbers && pageNumbers !== "always" ? "sm:hidden" : "",
              showNumbers && pageNumbers === "always" ? "hidden" : "",
            )}
          >
            {current} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next page"
            disabled={atEnd}
            softDisabled={busy}
            onClick={() => go(current + 1)}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Last page"
            className="max-sm:hidden"
            disabled={atEnd}
            softDisabled={busy}
            onClick={() => go(pageCount)}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </nav>
  );
}

export { PaginationBar, pageWindow };
export type { PaginationBarProps };
