"use client";

import { type KeyboardEvent, useRef } from "react";

import {
  moveIndex,
  tabbableIndex,
} from "@/registry/bases/radix/components/segmented-control-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type SegmentedOption<V extends string> = {
  value: V;
  label: string;
  /** Shown after the label, e.g. a result count. */
  count?: number;
  disabled?: boolean;
};

export function SegmentedControl<V extends string>({
  value,
  onChange,
  options,
  label,
  size = "xs",
  disabled,
  className,
}: {
  value: V | null;
  onChange(value: V): void;
  options: readonly SegmentedOption<V>[];
  /** Accessible group name, e.g. "Filter rows by status". */
  label: string;
  size?: "xs" | "sm";
  disabled?: boolean;
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const off = options.map((o) => !!disabled || !!o.disabled);
  const selected = options.findIndex((o) => o.value === value);
  const tab = tabbableIndex(selected, off);

  const onKeyDown = (event: KeyboardEvent, from: number) => {
    const to = moveIndex(event.key, from, off);
    if (to === null || to < 0) return;
    event.preventDefault();
    const target = options[to];
    if (!target) return;
    onChange(target.value);
    refs.current[to]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="segmented-control"
      className={cn("flex min-w-0 flex-wrap gap-1.5", className)}
    >
      {options.map((o, i) => {
        const checked = i === selected;
        return (
          <Button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={i === tab ? 0 : -1}
            size={size}
            variant={checked ? "soft" : "outline"}
            disabled={off[i]}
            onClick={() => onChange(o.value)}
            onKeyDown={(event) => onKeyDown(event, i)}
          >
            {o.label}
            {o.count === undefined ? null : (
              <span className="tabular-nums opacity-70">
                {o.count.toLocaleString("en-US")}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
