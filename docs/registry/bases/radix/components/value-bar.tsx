import type { ReactNode } from "react";

import { barPercent } from "@/registry/bases/radix/components/value-bar-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export function ValueBar({
  value,
  max,
  children,
  className,
}: {
  value: number;
  /** Value that fills the bar. */
  max: number;
  /** The formatted number or text. */
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      data-slot="value-bar"
      className={cn("inline-flex items-center justify-end gap-2", className)}
    >
      <span className="tabular-nums">{children}</span>
      <span
        aria-hidden
        className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-muted forced-colors:border forced-colors:border-[CanvasText]"
      >
        <span
          className="block h-full rounded-full bg-primary transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none forced-colors:bg-[Highlight]"
          style={{ width: `${barPercent(value, max)}%` }}
        />
      </span>
    </span>
  );
}
