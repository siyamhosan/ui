"use client";

import { ChevronDownIcon } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { Collapse } from "@/registry/bases/radix/components/collapse";
import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/bases/radix/ui/toggle-group";

export function PropertiesPanel({
  label = "Properties",
  children,
  className,
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      data-slot="properties-panel"
      aria-label={label}
      className={cn(
        "flex min-w-0 flex-col divide-y divide-edge overflow-y-auto",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PropertySection({
  title,
  defaultOpen = true,
  action,
  children,
  className,
}: {
  title: string;
  defaultOpen?: boolean;
  /** Header control such as "Add fill"; keep its own accessible name. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <div data-slot="property-section" className={cn("min-w-0 py-1", className)}>
      <div className="flex min-h-9 items-center gap-1 pr-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-md px-3 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <span className="truncate">{title}</span>
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "size-4 shrink-0 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-strong)]",
              !open && "-rotate-90",
            )}
          />
        </button>
        {action ? (
          <span data-slot="property-section-action" className="shrink-0">
            {action}
          </span>
        ) : null}
      </div>
      <Collapse open={open} id={bodyId}>
        <div className="flex flex-col gap-3 px-3 pt-2 pb-3">{children}</div>
      </Collapse>
    </div>
  );
}

export function PropertyRow({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="property-row"
      className={cn(
        "grid min-w-0 grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2",
        className,
      )}
    >
      <label
        htmlFor={htmlFor}
        className="truncate text-xs text-muted-foreground"
      >
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export type IconChoiceOption<V extends string> = {
  value: V;
  label: string;
  icon: ReactNode;
};

export function IconChoice<V extends string>({
  value,
  onChange,
  options,
  label,
  disabled,
  className,
}: {
  value: V | null;
  onChange: (value: V) => void;
  options: readonly IconChoiceOption<V>[];
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      aria-label={label}
      value={value ?? ""}
      disabled={disabled}
      onValueChange={(v) => v && onChange(v as V)}
      className={className}
    >
      {options.map((o) => (
        <Hint key={o.value} content={o.label}>
          <ToggleGroupItem
            value={o.value}
            aria-label={o.label}
            className="[&_svg]:size-4"
          >
            {o.icon}
          </ToggleGroupItem>
        </Hint>
      ))}
    </ToggleGroup>
  );
}
