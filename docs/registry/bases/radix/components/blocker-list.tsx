"use client";

import Link from "next/link";

import {
  type Blocker,
  blockerLine,
  jumpTo,
} from "@/registry/bases/radix/components/blocker-logic";

const MAX_ROWS = 3;

export function BlockerList({
  blockers,
  max = MAX_ROWS,
  id,
  className,
}: {
  blockers: readonly Blocker[];
  /** Rows shown before "and N more". */
  max?: number;
  /** For `aria-describedby` on the button it explains. */
  id?: string;
  className?: string;
}) {
  if (blockers.length === 0) return null;
  return (
    <ul
      id={id}
      data-slot="blocker-list"
      className={className ?? "grid gap-0.5"}
    >
      {blockers.slice(0, max).map((b, i) => (
        <li key={`${b.focusId ?? "-"}:${i}`} className="text-xs">
          {b.href && !b.focusId && !b.onGo ? (
            <Link
              href={b.href}
              className="text-destructive underline underline-offset-2"
            >
              {blockerLine(b)}
            </Link>
          ) : b.focusId || b.onGo ? (
            <button
              type="button"
              className="text-left text-destructive underline underline-offset-2"
              onClick={() => jumpTo(b, document)}
            >
              {blockerLine(b)}
            </button>
          ) : (
            <span className="text-muted-foreground">{blockerLine(b)}</span>
          )}
        </li>
      ))}
      {blockers.length > max ? (
        <li className="text-xs text-muted-foreground">
          and {blockers.length - max} more
        </li>
      ) : null}
    </ul>
  );
}
