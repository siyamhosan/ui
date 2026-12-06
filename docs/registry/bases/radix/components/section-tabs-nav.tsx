"use client";

import Link from "next/link";

import { Hint } from "@/registry/bases/radix/components/hint";
import { ScrollAreaX } from "@/registry/bases/radix/components/scroll-area-x";
import {
  formatCount,
  itemAccessibleName,
  type SectionNavItem,
  visibleItems,
} from "@/registry/bases/radix/components/section-tabs-nav-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { SectionNavItem } from "@/registry/bases/radix/components/section-tabs-nav-logic";

const COUNT_TONE = {
  warning: "bg-[color:var(--warning-soft)] text-foreground",
  error: "bg-[color:var(--danger-soft)] text-foreground",
} as const;

export type SectionTabsNavProps = {
  items: readonly SectionNavItem[];
  activeKey: string;
  /** Required: names the landmark ("Project sections"). */
  "aria-label": string;
  /** `underline` is a tab strip; `rail` is a vertical list from lg up and a strip below. */
  variant?: "underline" | "rail";
  /** Fires on click (also for same-page anchors), so the caller can track the active key. */
  onNavigate?: (key: string) => void;
  className?: string;
};

export function SectionTabsNav({
  items,
  activeKey,
  "aria-label": ariaLabel,
  variant = "underline",
  onNavigate,
  className,
}: SectionTabsNavProps) {
  const rail = variant === "rail";
  return (
    <nav
      aria-label={ariaLabel}
      data-slot="section-tabs-nav"
      data-variant={variant}
      className={cn("min-w-0", !rail && "border-b border-edge", className)}
    >
      <ScrollAreaX activeKey={activeKey} arrows>
        <ul
          className={cn(
            "flex w-max min-w-full gap-1",
            rail && "lg:w-auto lg:min-w-0 lg:flex-col",
          )}
        >
          {visibleItems(items).map((item) => {
            const active = item.key === activeKey;
            const body = (
              <>
                <span className="truncate">{item.label}</span>
                {item.count !== undefined ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[0.6875rem] leading-5 font-medium tabular-nums",
                      item.countTone
                        ? COUNT_TONE[item.countTone]
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {formatCount(item.count)}
                  </span>
                ) : null}
              </>
            );
            const base = cn(
              "flex items-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              rail
                ? "rounded-md px-3 py-1.5 lg:w-full"
                : "relative -mb-px rounded-t-sm border-b-2 px-3 py-2",
              active && "forced-colors:underline",
              active
                ? rail
                  ? "bg-accent text-foreground"
                  : "border-foreground text-foreground"
                : cn(
                    "text-muted-foreground hover:text-foreground",
                    rail ? "hover:bg-accent/50" : "border-transparent",
                  ),
            );
            return (
              <li key={item.key} className="shrink-0">
                {item.disabled ? (
                  <Hint content={item.disabledReason}>
                    <span
                      aria-disabled="true"
                      className={cn(base, "cursor-not-allowed opacity-50")}
                    >
                      {body}
                      {item.disabledReason ? (
                        <span className="sr-only">
                          , unavailable: {item.disabledReason}
                        </span>
                      ) : null}
                    </span>
                  </Hint>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => onNavigate?.(item.key)}
                    aria-current={active ? "page" : undefined}
                    aria-label={
                      item.count !== undefined
                        ? itemAccessibleName(item)
                        : undefined
                    }
                    className={base}
                  >
                    {body}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </ScrollAreaX>
    </nav>
  );
}
