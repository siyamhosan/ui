import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";

const RAIL_WIDTH = {
  sm: "14rem",
  md: "20rem",
  lg: "22rem",
  xl: "24rem",
} as const;

export function RailLayout({
  rail,
  railLabel,
  side = "end",
  railWidth,
  mobileOrder,
  gap = "default",
  children,
  className,
}: {
  rail: ReactNode;
  /** Accessible name of the rail landmark, e.g. "Properties". */
  railLabel: string;
  side?: "start" | "end";
  /** Rail width at lg+: a preset (`sm`, `md`, `lg`, `xl`) or a CSS length. */
  railWidth?: keyof typeof RAIL_WIDTH | (string & {});
  /** Stacking order below lg; `"rail-first"` lifts an end rail above the main column. */
  mobileOrder?: "rail-first" | "main-first";
  /** `tight` (16px) for a working screen of cards; default is 24px. */
  gap?: "default" | "tight";
  children: ReactNode;
  className?: string;
}) {
  const start = side === "start";
  const width = railWidth ?? (start ? "sm" : "md");
  const railNode = (
    <aside
      aria-label={railLabel}
      data-slot="rail-layout-rail"
      className={cn(
        "flex min-w-0 flex-col gap-4 lg:sticky lg:top-(--header-h) lg:self-start",
        // order-* applies only below lg; at lg the grid columns decide.
        mobileOrder === "rail-first" && "order-first lg:order-none",
        mobileOrder === "main-first" && "order-last lg:order-none",
      )}
    >
      {rail}
    </aside>
  );
  return (
    <div
      data-slot="rail-layout"
      data-side={side}
      style={
        {
          "--rail-w": RAIL_WIDTH[width as keyof typeof RAIL_WIDTH] ?? width,
        } as CSSProperties
      }
      className={cn(
        "grid min-w-0",
        gap === "tight" ? "gap-4" : "gap-6",
        start
          ? "lg:grid-cols-[var(--rail-w)_minmax(0,1fr)]"
          : "lg:grid-cols-[minmax(0,1fr)_var(--rail-w)]",
        className,
      )}
    >
      {start ? railNode : null}
      <div
        data-slot="rail-layout-main"
        className={cn(
          "flex min-w-0 flex-col",
          gap === "tight" ? "gap-4" : "gap-6",
        )}
      >
        {children}
      </div>
      {start ? null : railNode}
    </div>
  );
}
