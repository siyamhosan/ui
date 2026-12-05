"use client";

import { type ReactNode, useId } from "react";

import type { FieldChrome } from "@/registry/bases/radix/components/form-field";

import { cn } from "@/registry/bases/radix/lib/utils";
import { FieldDescription, FieldError } from "@/registry/bases/radix/ui/field";
import { Switch } from "@/registry/bases/radix/ui/switch";

export type SwitchFieldProps = Pick<
  FieldChrome,
  "label" | "description" | "error" | "id" | "disabled" | "className"
> & {
  checked: boolean;
  onChange(checked: boolean): void;
  name?: string;
  icon?: ReactNode;
  /** Small trailing tag, e.g. "Beta". */
  badge?: ReactNode;
  /** `card` frames the row with an edge that lights up when on. Default is a flat settings row. */
  variant?: "row" | "card";
  /** Show On/Off text next to the switch. */
  showState?: boolean;
};

export function SwitchField({
  label,
  description,
  error,
  id,
  disabled,
  className,
  checked,
  onChange,
  name,
  icon,
  badge,
  variant = "row",
  showState,
}: SwitchFieldProps) {
  const auto = useId();
  const controlId = id ?? auto;
  const descId = description ? `${controlId}-desc` : undefined;
  const errId = error ? `${controlId}-err` : undefined;
  return (
    <div
      data-slot="switch-field"
      data-variant={variant}
      data-checked={checked || undefined}
      data-invalid={error ? true : undefined}
      data-disabled={disabled ? true : undefined}
      className={cn("group/field grid gap-1", className)}
    >
      <label
        htmlFor={controlId}
        className={cn(
          "group/switch flex items-start justify-between gap-4 transition-colors",
          variant === "card" &&
            "rounded-lg border border-edge bg-surface p-3 shadow-[var(--depth-sm)] group-data-[checked]/field:border-glow/40 hover:border-ring/40 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        )}
      >
        <span className="flex min-w-0 items-start gap-3">
          {icon ? (
            <span
              data-slot="switch-icon"
              className="grid size-8 shrink-0 place-items-center rounded-md border border-edge bg-muted/50 text-muted-foreground transition-colors group-has-[[data-state=checked]]/switch:border-glow/40 group-has-[[data-state=checked]]/switch:bg-glow/10 group-has-[[data-state=checked]]/switch:text-glow [&_svg:not([class*='size-'])]:size-4"
            >
              {icon}
            </span>
          ) : null}
          <span className="grid min-w-0 gap-0.5">
            <span
              id={`${controlId}-label`}
              className="flex items-center gap-2 text-sm leading-5 font-medium"
            >
              {label}
              {badge ? (
                <span className="rounded-sm border border-edge px-1.5 text-[0.6875rem] leading-4 font-medium text-muted-foreground">
                  {badge}
                </span>
              ) : null}
            </span>
            {description ? (
              <FieldDescription id={descId} className="text-xs">
                {description}
              </FieldDescription>
            ) : null}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2 pt-0.5">
          {showState ? (
            <span
              aria-hidden="true"
              className="w-6 text-right text-xs text-muted-foreground tabular-nums"
            >
              {checked ? "On" : "Off"}
            </span>
          ) : null}
          <Switch
            id={controlId}
            name={name}
            checked={checked}
            disabled={disabled}
            onCheckedChange={onChange}
            // The label wraps the description; name the switch by the title only.
            aria-labelledby={`${controlId}-label`}
            aria-invalid={error ? true : undefined}
            aria-describedby={
              [descId, errId].filter(Boolean).join(" ") || undefined
            }
          />
        </span>
      </label>
      {error ? (
        <FieldError
          id={errId}
          className="animate-in text-xs duration-200 fade-in-0 slide-in-from-top-1"
        >
          {error}
        </FieldError>
      ) : null}
    </div>
  );
}
