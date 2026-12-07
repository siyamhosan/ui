import type { ReactNode } from "react";

import {
  type AmountDisplay,
  amountTone,
  formatAmount,
  formatRange,
} from "@/registry/bases/radix/components/amount-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

const SIZE = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg",
  inherit: "",
} as const;

const WEIGHT = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
} as const;

const TONE = {
  positive: "text-success",
  negative: "text-destructive",
  muted: "text-muted-foreground",
  none: "",
} as const;

type AmountBaseProps = {
  /** ISO 4217 code. */
  currency: string;
  locale?: string;
  notation?: "standard" | "compact";
  showSymbol?: boolean;
  /** Shows the ISO code instead of the symbol. */
  showCode?: boolean;
  size?: keyof typeof SIZE;
  weight?: keyof typeof WEIGHT;
  fallback?: ReactNode;
  loading?: boolean;
  className?: string;
};

export type AmountProps = AmountBaseProps & {
  /** Integer minor units, such as cents; `null` shows the fallback. */
  value: number | null | undefined;
  /** `signed` always shows + or the minus sign; `accounting` wraps negatives in parentheses. */
  display?: AmountDisplay;
  /** `auto` colours by sign: positive green, negative red, zero muted. */
  tone?: "auto" | "none";
  /** Lower is better, so a negative amount reads as good. */
  invertTone?: boolean;
  /** `false` mutes the amount and adds "(not counted)" for screen readers. */
  counted?: boolean;
};

function Shell({
  size = "inherit",
  weight = "normal",
  tone = "",
  className,
  children,
  title,
  muted,
}: {
  size?: keyof typeof SIZE;
  weight?: keyof typeof WEIGHT;
  tone?: string;
  className?: string;
  children: ReactNode;
  title?: string;
  muted?: boolean;
}) {
  return (
    <span
      data-slot="amount"
      data-muted={muted || undefined}
      title={title}
      className={cn(
        "whitespace-nowrap tabular-nums",
        SIZE[size],
        WEIGHT[weight],
        tone,
        className,
      )}
    >
      {children}
    </span>
  );
}

function Visible({ text, sr }: { text: string; sr: string }) {
  return text === sr ? (
    <bdi>{text}</bdi>
  ) : (
    <>
      <bdi aria-hidden="true">{text}</bdi>
      <span className="sr-only">{sr}</span>
    </>
  );
}

export function Amount({
  value,
  currency,
  locale,
  display = "plain",
  tone = "none",
  invertTone,
  counted = true,
  notation,
  showSymbol,
  showCode,
  size,
  weight,
  fallback = "—",
  loading,
  className,
}: AmountProps) {
  if (loading) {
    return (
      <output aria-busy="true" className="inline-block align-middle">
        <span className="sr-only">Loading</span>
        <Skeleton className="h-4 w-16" />
      </output>
    );
  }
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return (
      <Shell
        size={size}
        weight={weight}
        className={cn("text-muted-foreground", className)}
      >
        <span aria-hidden="true">{fallback}</span>
        <span className="sr-only">No amount</span>
      </Shell>
    );
  }
  const f = formatAmount(value, {
    currency,
    locale,
    display,
    notation,
    showSymbol,
    showCode,
  });
  const kind =
    tone === "auto" || !counted
      ? amountTone(f.sign, { invert: invertTone, counted })
      : "none";
  const compact = notation === "compact";
  return (
    <Shell
      size={size}
      weight={weight}
      tone={TONE[kind]}
      muted={!counted}
      title={compact ? f.srText : undefined}
      className={className}
    >
      <Visible text={f.text} sr={f.srText} />
      {counted ? null : <span className="sr-only"> (not counted)</span>}
    </Shell>
  );
}

export type AmountRangeProps = AmountBaseProps & {
  min: number | null;
  max: number | null;
  /** Shown when both ends are empty. */
  emptyText?: ReactNode;
};

export function AmountRange({
  min,
  max,
  currency,
  locale,
  notation,
  showSymbol,
  showCode,
  size,
  weight,
  fallback = "—",
  emptyText,
  loading,
  className,
}: AmountRangeProps) {
  if (loading) {
    return (
      <output aria-busy="true" className="inline-block align-middle">
        <span className="sr-only">Loading</span>
        <Skeleton className="h-4 w-24" />
      </output>
    );
  }
  const r = formatRange(min, max, {
    currency,
    locale,
    notation,
    showSymbol,
    showCode,
  });
  if (!r) {
    return (
      <Shell
        size={size}
        weight={weight}
        className={cn("text-muted-foreground", className)}
      >
        {emptyText ?? (
          <>
            <span aria-hidden="true">{fallback}</span>
            <span className="sr-only">No amount</span>
          </>
        )}
      </Shell>
    );
  }
  return (
    <Shell size={size} weight={weight} className={className}>
      <Visible text={r.text} sr={r.srText} />
    </Shell>
  );
}
