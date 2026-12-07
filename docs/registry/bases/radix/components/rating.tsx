"use client";

import { StarIcon } from "lucide-react";
import { type KeyboardEvent, type MouseEvent, useRef, useState } from "react";

import {
  clampRating,
  formatAverage,
  ratingLabel,
  starFills,
  stepRating,
  valueFromPointer,
} from "@/registry/bases/radix/components/rating-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type RatingProps = {
  /** From 0 to `max`; `null` is not rated. */
  value: number | null;
  max?: number;
  count?: number;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
  /** How display rounds the fill (default 0.1). Input steps by 0.5 when this is 0.5, otherwise by 1. */
  precision?: 0.5 | 1 | 0.1;
  label?: string;
  tone?: "warning" | "primary";
  /** Makes the rating an input. Without it the rating is a display. */
  onChange?: (value: number | null) => void;
  /** Choosing the current value again clears it. */
  allowClear?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  required?: boolean;
  invalid?: boolean;
  loading?: boolean;
  className?: string;
};

const ICON = { sm: "size-4", md: "size-5", lg: "size-6" } as const;
const TONE = { warning: "text-warning", primary: "text-primary" } as const;

function Star({ fill, size }: { fill: number; size: keyof typeof ICON }) {
  return (
    <span aria-hidden className={cn("relative inline-block", ICON[size])}>
      <StarIcon
        className={cn("absolute inset-0 text-muted-foreground/60", ICON[size])}
      />
      <span
        className="absolute inset-y-0 start-0 overflow-hidden"
        style={{ width: `${fill * 100}%` }}
      >
        <StarIcon className={cn("fill-current", ICON[size])} />
      </span>
    </span>
  );
}

function Rating({
  value,
  max = 5,
  count,
  showValue,
  size = "md",
  precision = 0.1,
  label = "Rating",
  tone = "warning",
  onChange,
  allowClear,
  disabled,
  readOnly,
  name,
  required,
  invalid,
  loading,
  className,
}: RatingProps) {
  const group = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [hover, setHover] = useState<number | null>(null);

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className={cn("inline-flex items-center gap-2", className)}
      >
        <span className="sr-only">Loading rating</span>
        <Skeleton className={cn("h-5 w-24", size === "lg" && "h-6 w-28")} />
      </div>
    );
  }

  const current = value === null ? 0 : clampRating(value, max);
  const input = Boolean(onChange);
  const editable = input && !disabled && !readOnly;
  const half = precision === 0.5;
  const step = half ? 0.5 : 1;
  const shown = editable && hover !== null ? hover : current;
  const fills = starFills(shown, max, input ? (half ? 0.5 : 1) : precision);

  const text = showValue ? (
    <span className="text-sm font-medium tabular-nums">
      {current > 0 ? formatAverage(current) : "Not rated"}
    </span>
  ) : null;
  const countText =
    count !== undefined ? (
      <span className="text-sm text-muted-foreground tabular-nums">
        ({count.toLocaleString("en-US")})
      </span>
    ) : null;

  if (!input) {
    return (
      <span
        data-slot="rating"
        data-mode="display"
        className={cn(
          "inline-flex flex-wrap items-center gap-x-2 gap-y-0.5",
          className,
        )}
      >
        <span
          role="img"
          aria-label={ratingLabel(value, max, count)}
          className={cn("inline-flex items-center gap-0.5", TONE[tone])}
        >
          {fills.map((f, i) => (
            <Star key={i} fill={f} size={size} />
          ))}
        </span>
        <span aria-hidden className="inline-flex items-center gap-1.5">
          {text}
          {countText}
        </span>
        {value === null && !showValue ? (
          <span aria-hidden className="text-sm text-muted-foreground">
            Not rated
          </span>
        ) : null}
      </span>
    );
  }

  const isRtl = () =>
    group.current ? getComputedStyle(group.current).direction === "rtl" : false;

  const commit = (next: number) => {
    if (!editable) return;
    if (next === current && allowClear) onChange?.(null);
    else if (next !== current) onChange?.(next);
  };

  const focusStar = (v: number) => {
    const idx = Math.max(0, Math.ceil(v) - 1);
    buttons.current[idx]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!editable) return;
    let key = event.key;
    if (isRtl()) {
      if (key === "ArrowRight") key = "ArrowLeft";
      else if (key === "ArrowLeft") key = "ArrowRight";
    }
    if (key === " " || key === "Enter") {
      event.preventDefault();
      return;
    }
    const next = stepRating(current, key, max, step, allowClear);
    const known = [
      "ArrowRight",
      "ArrowLeft",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
      "Backspace",
      "Delete",
    ].includes(key);
    if (!known) return;
    event.preventDefault();
    if (next !== current) {
      onChange?.(next === 0 ? null : next);
      focusStar(next === 0 ? 1 : next);
    }
  };

  const pointerValue = (event: { clientX: number }) => {
    const rect = group.current?.getBoundingClientRect();
    if (!rect) return 0;
    return valueFromPointer(event.clientX, rect, max, half, isRtl());
  };

  const onStarClick = (event: MouseEvent, index: number) => {
    if (event.detail === 0) commit(index + 1);
    else commit(pointerValue(event));
  };

  const stop = Math.max(1, Math.ceil(current));
  const labelFor = (i: number) =>
    i + 1 === Math.ceil(current) && current % 1 !== 0
      ? `${current} stars`
      : `${i + 1} ${i === 0 ? "star" : "stars"}`;

  return (
    <span
      data-slot="rating"
      data-mode="input"
      className={cn(
        "inline-flex flex-wrap items-center gap-x-2 gap-y-0.5",
        className,
      )}
    >
      <span
        ref={group}
        role="radiogroup"
        aria-label={label}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setHover(null)}
        onPointerMove={(event) => {
          if (editable && event.pointerType === "mouse")
            setHover(pointerValue(event));
        }}
        className={cn(
          "inline-flex items-center rounded-md",
          TONE[tone],
          invalid && "ring-2 ring-destructive/40",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {fills.map((f, i) => (
          <button
            key={i}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={Math.ceil(current) === i + 1}
            aria-label={labelFor(i)}
            disabled={disabled}
            tabIndex={i + 1 === stop ? 0 : -1}
            onClick={(event) => onStarClick(event, i)}
            className={cn(
              "grid size-8 place-items-center rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              editable ? "cursor-pointer" : "cursor-default",
            )}
          >
            <Star fill={f} size={size} />
          </button>
        ))}
      </span>
      {text}
      {countText}
      {name ? (
        <input type="hidden" name={name} value={current > 0 ? current : ""} />
      ) : null}
    </span>
  );
}

export { Rating };
export type { RatingProps };
