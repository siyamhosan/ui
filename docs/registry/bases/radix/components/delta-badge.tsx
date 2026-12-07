import type { ReactNode } from "react";

import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";

import {
  type DeltaKind,
  deltaSentence,
  deltaTone,
  resolveDelta,
} from "@/registry/bases/radix/components/delta-badge-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_PANEL, TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type DeltaBadgeProps = {
  /** Percent points, a plain number, or minor units for `kind="money"`; `null` shows the fallback and `Infinity` shows "New". */
  value: number | null | undefined;
  kind?: DeltaKind;
  /** ISO code for `kind="money"`. */
  currency?: string;
  /** Lower is better, so a decrease reads as good. */
  invert?: boolean;
  /** Changes within this size count as flat. */
  neutralThreshold?: number;
  precision?: number;
  /** Read out after the value, e.g. "from last period". */
  comparison?: string;
  /** Read out before the value, e.g. "Revenue". */
  subject?: string;
  showIcon?: boolean;
  /** `text` drops the pill, for table cells. */
  variant?: "soft" | "text";
  size?: "sm" | "md";
  locale?: string;
  fallback?: ReactNode;
  loading?: boolean;
  className?: string;
};

const ICON = { up: ArrowUpIcon, down: ArrowDownIcon, flat: MinusIcon } as const;

const TONE_KEY = {
  positive: "success",
  negative: "error",
  neutral: "neutral",
} as const;

export function DeltaBadge({
  value,
  kind = "percent",
  currency,
  invert,
  neutralThreshold,
  precision,
  comparison,
  subject,
  showIcon = true,
  variant = "soft",
  size = "md",
  locale,
  fallback = "—",
  loading,
  className,
}: DeltaBadgeProps) {
  if (loading) {
    return (
      <output aria-busy="true" className="inline-block align-middle">
        <span className="sr-only">Loading</span>
        <Skeleton className={cn("h-5 w-14", size === "sm" && "h-4 w-12")} />
      </output>
    );
  }
  const d = resolveDelta(value, {
    kind,
    currency,
    precision,
    locale,
    neutralThreshold,
  });
  const tone = deltaTone(d.direction, invert);
  const Icon = d.direction === "none" ? null : ICON[d.direction];
  const sentence = deltaSentence({
    subject,
    direction: d.direction,
    text: d.magnitude,
    comparison,
    isNew: d.isNew,
  });
  const soft = variant === "soft";
  return (
    <span
      data-slot="delta-badge"
      data-direction={d.direction}
      data-tone={tone}
      className={cn(
        "inline-flex w-fit items-center gap-1 font-medium whitespace-nowrap tabular-nums",
        TONE_VAR[TONE_KEY[tone]],
        size === "sm" ? "text-xs" : "text-sm",
        soft
          ? cn(
              "rounded-full border px-2",
              TONE_PANEL,
              size === "sm" ? "py-0" : "py-0.5",
            )
          : tone === "neutral"
            ? "text-muted-foreground"
            : "text-[color:color-mix(in_oklab,var(--tone)_85%,var(--foreground))]",
        className,
      )}
    >
      {showIcon && Icon ? (
        <Icon
          aria-hidden="true"
          className={cn("size-3 shrink-0", soft && "text-[color:var(--tone)]")}
        />
      ) : null}
      <span aria-hidden="true">
        {d.direction === "none" ? fallback : d.text}
      </span>
      <span className="sr-only">{sentence}</span>
    </span>
  );
}
