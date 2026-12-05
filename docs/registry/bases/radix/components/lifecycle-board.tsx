"use client";

import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  nextCardPosition,
  tabStop,
} from "@/registry/bases/radix/components/lifecycle-board-logic";
import {
  StatusDot,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export { groupByColumn } from "@/registry/bases/radix/components/lifecycle-board-logic";

export type BoardColumn = { key: string; label: string; tone?: StatusTone };

export function LifecycleBoard<T>({
  columns,
  items,
  getKey,
  renderCard,
  onSelect,
  selectedKey,
  label,
  loading,
  emptyColumnLabel = "Nothing here",
  layout = "scroll",
  className,
}: {
  columns: readonly BoardColumn[];
  /** Items per column key. Missing keys are empty columns. */
  items: Readonly<Record<string, readonly T[]>>;
  getKey(item: T): string;
  renderCard(item: T): ReactNode;
  onSelect?(item: T): void;
  selectedKey?: string | null;
  /** Accessible name of the board, e.g. "Matches by status". */
  label: string;
  loading?: boolean;
  emptyColumnLabel?: string;
  /** Sideways-scrolling single row (`scroll`) or a wrapping grid (`grid`) for boards with few stages. */
  layout?: "scroll" | "grid";
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const counts = columns.map((c) => items[c.key]?.length ?? 0);
  const [tab, setTab] = useState<{ col: number; row: number } | null>(null);
  const stop = tabStop(tab, counts);

  const onKeyDown = (
    e: KeyboardEvent<HTMLElement>,
    col: number,
    row: number,
  ) => {
    const to = nextCardPosition(e.key, col, row, counts);
    if (!to) return;
    e.preventDefault();
    root.current
      ?.querySelector<HTMLElement>(`[data-card="${to.col}:${to.row}"]`)
      ?.focus();
  };

  return (
    <section
      ref={root}
      aria-label={label}
      aria-busy={loading || undefined}
      data-slot="lifecycle-board"
      data-layout={layout}
      className={cn(
        layout === "grid"
          ? "grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-3"
          : "flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-2",
        className,
      )}
    >
      {columns.map((col, ci) => {
        const list = items[col.key] ?? [];
        return (
          <div
            key={col.key}
            className={cn(
              "flex min-w-0 flex-col gap-2 rounded-lg border border-edge bg-muted/30 p-2",
              layout === "scroll" && "w-72 shrink-0 snap-start",
            )}
          >
            <header className="flex items-center gap-2 px-1 text-sm font-medium">
              <StatusDot tone={col.tone ?? "neutral"} />
              <h4 className="min-w-0 flex-1 truncate">{col.label}</h4>
              <Badge variant="secondary" className="tabular-nums">
                {loading ? "-" : list.length}
              </Badge>
            </header>
            {loading ? (
              <div aria-hidden className="flex flex-col gap-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : list.length === 0 ? (
              <EmptyState
                size="sm"
                title={emptyColumnLabel}
                bordered={false}
                className="py-4"
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {list.map((item, ri) => {
                  const key = getKey(item);
                  const selected = selectedKey === key;
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        data-card={`${ci}:${ri}`}
                        aria-current={selected || undefined}
                        tabIndex={stop.col === ci && stop.row === ri ? 0 : -1}
                        onFocus={() => setTab({ col: ci, row: ri })}
                        onClick={() => onSelect?.(item)}
                        onKeyDown={(e) => onKeyDown(e, ci, ri)}
                        className={cn(
                          "w-full min-w-0 rounded-lg border border-edge bg-surface p-2.5 text-left text-sm shadow-[var(--depth-sm)] transition-colors duration-[var(--dur-fast)] outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                          selected && "border-ring bg-accent/60",
                          !onSelect && "cursor-default",
                        )}
                      >
                        {renderCard(item)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
