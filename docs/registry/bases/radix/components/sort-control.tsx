"use client";

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { useId, useState } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import {
  announce,
  changeKey,
  directionLabel,
  findOption,
  type SortOption,
  type SortValue,
  toggleDirection,
  toggleLabel,
} from "@/registry/bases/radix/components/sort-control-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

export type {
  SortOption,
  SortValue,
} from "@/registry/bases/radix/components/sort-control-logic";

export type SortControlProps = {
  options: readonly SortOption[];
  value: SortValue;
  onChange: (value: SortValue) => void;
  /** Visible on wider screens and the accessible name everywhere. */
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  /** Hides the direction toggle for every option. */
  hideDirection?: boolean;
  className?: string;
};

export function SortControl({
  options,
  value,
  onChange,
  label = "Sort by",
  disabled,
  size = "md",
  hideDirection,
  className,
}: SortControlProps) {
  const id = useId();
  const [message, setMessage] = useState("");
  const option = findOption(options, value.key);
  const showToggle = !hideDirection && !option?.hideDirection;
  const current = option ? { ...value, key: option.value } : value;
  const Arrow = current.direction === "asc" ? ArrowUpIcon : ArrowDownIcon;

  const commit = (next: SortValue) => {
    onChange(next);
    setMessage(announce(next, options));
  };

  return (
    <div
      data-slot="sort-control"
      className={cn("flex min-w-0 items-center gap-2", className)}
    >
      <label
        htmlFor={id}
        className="text-sm font-medium whitespace-nowrap text-muted-foreground max-sm:sr-only"
      >
        {label}
      </label>
      <Select
        disabled={disabled}
        value={current.key}
        onValueChange={(next) => commit(changeKey(current, next, options))}
      >
        <SelectTrigger
          id={id}
          size={size === "sm" ? "sm" : "default"}
          className="min-w-0 flex-1 sm:w-48 sm:flex-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent size={size === "sm" ? "sm" : "default"}>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {showToggle ? (
        <Hint content={directionLabel(option?.kind, current.direction)}>
          <Button
            type="button"
            variant="outline"
            size={size === "sm" ? "icon-sm" : "icon"}
            disabled={disabled}
            aria-label={toggleLabel(current, options)}
            onClick={() =>
              commit({
                ...current,
                direction: toggleDirection(current.direction),
              })
            }
          >
            <Arrow aria-hidden className="motion-safe:transition-transform" />
          </Button>
        </Hint>
      ) : null}
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
}
