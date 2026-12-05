"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { visibleRange } from "@/registry/bases/radix/components/virtual-table-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/bases/radix/ui/table";

export type VirtualColumn<T> = {
  key: string;
  header: ReactNode;
  /** Width class, e.g. "w-48". The table is fixed layout. */
  className?: string;
  /** One line high: the row height is fixed. */
  cell(row: T, index: number): ReactNode;
};

export function VirtualTable<T>({
  label,
  count,
  row,
  rowKey,
  columns,
  rowHeight = 44,
  height = 520,
  overscan = 8,
  onRangeChange,
  rowClassName,
  empty,
  className,
}: {
  /** What the table lists, for screen readers. */
  label: string;
  /** Every row there is, loaded or not. */
  count: number;
  row(index: number): T | undefined;
  rowKey(row: T, index: number): string;
  columns: readonly VirtualColumn<T>[];
  /** Pixels. Every row has this height. */
  rowHeight?: number;
  /** Pixels of the scrolling body (the header adds its own). */
  height?: number;
  overscan?: number;
  onRangeChange?(range: { start: number; end: number }): void;
  rowClassName?(row: T, index: number): string | undefined;
  /** Shown instead of the table when `count` is 0. */
  empty?: ReactNode;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(height);
  const range = visibleRange({
    scrollTop,
    viewportHeight: viewport,
    rowHeight,
    count,
    overscan,
  });

  useEffect(() => {
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setViewport(el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const reported = useRef("");
  useEffect(() => {
    const key = `${range.start}:${range.end}`;
    if (key === reported.current) return;
    reported.current = key;
    onRangeChange?.(range);
  });

  if (count === 0 && empty) return <>{empty}</>;

  // Header row plus the body, never taller than `height` of rows; +2 for the border.
  const boxHeight = Math.min(height, count * rowHeight) + rowHeight + 2;
  return (
    <div
      ref={scroller}
      data-slot="virtual-table"
      className={cn(
        "min-w-0 overflow-auto rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]",
        className,
      )}
      style={{ height: boxHeight }}
      onScroll={(event) => {
        const top = event.currentTarget.scrollTop;
        requestAnimationFrame(() => setScrollTop(top));
      }}
    >
      <Table
        aria-label={label}
        aria-rowcount={count + 1}
        className="table-fixed"
        containerClassName="overflow-visible"
      >
        <TableHeader className="sticky top-0 z-10 shadow-[0_1px_0_var(--border)]">
          <TableRow aria-rowindex={1}>
            {columns.map((column) => (
              <TableHead key={column.key} className={column.className}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {range.start > 0 ? (
            <TableRow
              aria-hidden
              className="border-0 hover:bg-transparent"
              style={{ height: range.start * rowHeight }}
            />
          ) : null}
          {Array.from({ length: range.end - range.start }, (_, i) => {
            const index = range.start + i;
            const item = row(index);
            return (
              <TableRow
                key={item ? rowKey(item, index) : `loading-${index}`}
                aria-rowindex={index + 2}
                data-slot="virtual-table-row"
                className={item ? rowClassName?.(item, index) : undefined}
                style={{ height: rowHeight }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className="overflow-hidden py-1 whitespace-nowrap"
                  >
                    {item ? (
                      column.cell(item, index)
                    ) : (
                      <Skeleton className="h-4 w-3/4" />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
          {range.end < count ? (
            <TableRow
              aria-hidden
              className="border-0 hover:bg-transparent"
              style={{ height: (count - range.end) * rowHeight }}
            />
          ) : null}
        </TableBody>
      </Table>
    </div>
  );
}
