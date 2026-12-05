"use client";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { cn } from "@/registry/bases/radix/lib/utils";

export type BidTickerEntry = {
  id: string;
  /** Formatted price, "16,500". */
  amount: string;
  /** Who bid. */
  who: string;
  colour?: string | null;
  /** Server time, formatted by the caller. */
  at: string;
  /** Set for a refused bid: the reason in plain words. */
  refused?: string | null;
  /** A small tag, e.g. the channel a bid came in through. */
  mark?: string | null;
  /** An undone bid stays in the list, struck through. */
  voided?: boolean;
};

export function BidTicker(props: {
  entries: readonly BidTickerEntry[];
  label?: string;
  onSelect?(id: string): void;
  /** Title and description for the empty state. */
  empty?: string;
  emptyDescription?: string;
  className?: string;
}) {
  if (props.entries.length === 0)
    return (
      <EmptyState
        size="sm"
        bordered={false}
        title={props.empty ?? "No bids yet"}
        description={props.emptyDescription}
      />
    );
  return (
    <ol
      aria-label={props.label ?? "Bids"}
      className={cn("grid gap-0.5 text-sm", props.className)}
    >
      {props.entries.map((e) => {
        const body = (
          <>
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full bg-muted-foreground/50"
              style={
                e.colour && !e.refused
                  ? { backgroundColor: e.colour }
                  : undefined
              }
            />
            <span
              className={cn(
                "w-20 shrink-0 text-right font-medium tabular-nums",
                (e.refused || e.voided) && "text-muted-foreground",
                e.voided && "line-through",
              )}
            >
              {e.amount}
            </span>
            <span className="min-w-0 flex-1 truncate">
              {e.who}
              {e.mark ? (
                <span className="text-muted-foreground"> ({e.mark})</span>
              ) : null}
              {e.refused ? (
                <span className="text-muted-foreground">
                  {" "}
                  · Refused: {e.refused}
                </span>
              ) : null}
              {e.voided ? (
                <span className="text-muted-foreground"> · Undone</span>
              ) : null}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {e.at}
            </span>
          </>
        );
        return (
          <li key={e.id} className={cn(e.refused && "opacity-75")}>
            {props.onSelect ? (
              <button
                type="button"
                onClick={() => props.onSelect?.(e.id)}
                className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-ring"
              >
                {body}
              </button>
            ) : (
              <div className="flex min-w-0 items-center gap-2 px-2 py-1">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
