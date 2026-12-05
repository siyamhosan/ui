"use client";

import { useId } from "react";

import {
  effectiveValue,
  gridSummary,
  normalizeValue,
  setAllItems,
  type SwitchGridItem,
  toggleItem,
} from "@/registry/bases/radix/components/switch-grid-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Switch } from "@/registry/bases/radix/ui/switch";

export type { SwitchGridItem } from "@/registry/bases/radix/components/switch-grid-logic";

export function SwitchGridField({
  label,
  description,
  items,
  value,
  onChange,
  columns = 2,
  error,
  disabled,
  emptyMeansAll,
  className,
}: {
  label: string;
  description?: string;
  items: readonly SwitchGridItem[];
  value: string[];
  onChange(value: string[]): void;
  /** Max columns at md+; always one column on narrow screens. */
  columns?: 1 | 2 | 3;
  error?: string | null;
  disabled?: boolean;
  /** An empty `value` means every item is on (pages that store [] as "no restriction"). */
  emptyMeansAll?: boolean;
  className?: string;
}) {
  const id = useId();
  const shown = effectiveValue(items, value, emptyMeansAll);
  const sum = gridSummary(items, value, emptyMeansAll);
  return (
    <fieldset
      data-slot="switch-grid-field"
      disabled={disabled}
      aria-describedby={error ? `${id}-err` : undefined}
      className={cn("grid min-w-0 gap-2", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <legend className="text-sm font-medium">{label}</legend>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-1">
          <span
            aria-live="polite"
            className="mr-1 text-xs text-muted-foreground tabular-nums"
          >
            {sum.text}
          </span>
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={disabled}
            onClick={() =>
              onChange(setAllItems(items, value, true, emptyMeansAll))
            }
          >
            All
          </Button>
          {emptyMeansAll ? null : (
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={disabled}
              onClick={() => onChange(setAllItems(items, value, false))}
            >
              None
            </Button>
          )}
        </div>
      </div>
      <ul
        className={cn(
          // minmax(0,1fr) tracks and min-w-0 rows: long descriptions wrap
          // instead of widening the grid past a phone screen.
          "grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5",
          columns === 2 && "md:grid-cols-2",
          columns === 3 && "md:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {items.map((item) => {
          const on = shown.includes(item.value);
          const off = disabled || item.disabled;
          return (
            <li key={item.value} className="min-w-0">
              <label
                data-checked={on || undefined}
                className={cn(
                  "flex min-w-0 items-center justify-between gap-3 rounded-lg border border-edge bg-surface px-3 py-2 shadow-[var(--depth-sm)] transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40 data-[checked]:border-glow/40",
                  off
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer hover:border-ring/40",
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {item.label}
                  </span>
                  {item.description ? (
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                <Switch
                  checked={on}
                  disabled={off}
                  onCheckedChange={(c) =>
                    onChange(
                      normalizeValue(
                        items,
                        toggleItem(shown, item.value, c),
                        emptyMeansAll,
                      ),
                    )
                  }
                />
              </label>
            </li>
          );
        })}
      </ul>
      {error ? (
        <p id={`${id}-err`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
