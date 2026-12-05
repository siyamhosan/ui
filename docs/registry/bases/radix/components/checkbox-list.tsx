"use client";

import { useId } from "react";

import { useRangeSelect } from "@/registry/bases/radix/components/use-range-select";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";

export type CheckboxListItem = {
  id: string;
  label: string;
  /** Quiet text after the label (a status, a count). */
  hint?: string;
  /** A quiet second line under the label (what the choice means). */
  description?: string;
  /** Can't be ticked (or unticked) right now; this line says why and stays visible. */
  disabledReason?: string;
};

export function CheckboxList({
  items,
  value,
  onChange,
  label,
  maxHeight,
  className,
}: {
  items: readonly CheckboxListItem[];
  value: readonly string[];
  onChange: (ids: string[]) => void;
  /** Accessible name of the group. */
  label: string;
  /** Caps the height and scrolls inside, e.g. "10rem". */
  maxHeight?: string;
  className?: string;
}) {
  const group = useId();
  const ids = items.map((i) => i.id);
  // Shift ticks a range; the result keeps the list order.
  const range = useRangeSelect({
    orderedIds: ids,
    selected: new Set(value),
    onChange: (next) => onChange(ids.filter((id) => next.has(id))),
    isSelectable: (id) => !items.find((i) => i.id === id)?.disabledReason,
  });
  return (
    <ul
      aria-label={label}
      className={cn("grid gap-2", maxHeight && "overflow-y-auto", className)}
      style={maxHeight ? { maxHeight } : undefined}
    >
      {items.map((item) => {
        const id = `${group}-${item.id}`;
        const off = Boolean(item.disabledReason);
        const more = item.description || item.disabledReason;
        return (
          <li
            key={item.id}
            className={cn(
              "flex gap-2",
              more ? "items-start" : "items-center",
              off && "opacity-60",
            )}
          >
            <Checkbox
              id={id}
              checked={value.includes(item.id)}
              disabled={off}
              aria-describedby={more ? `${id}-more` : undefined}
              className={more ? "mt-0.5" : undefined}
              onClick={range.captureMods}
              onCheckedChange={(on) => range.toggle(item.id, on === true)}
            />
            <span className="grid min-w-0 gap-0.5">
              <label htmlFor={id} className="text-sm">
                {item.label}
                {item.hint ? (
                  <span className="text-muted-foreground"> · {item.hint}</span>
                ) : null}
              </label>
              {more ? (
                <span id={`${id}-more`} className="grid text-xs">
                  {item.description ? (
                    <span className="text-muted-foreground">
                      {item.description}
                    </span>
                  ) : null}
                  {item.disabledReason ? (
                    <span className="text-foreground">
                      {item.disabledReason}
                    </span>
                  ) : null}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
