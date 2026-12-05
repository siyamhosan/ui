"use client";

import { type ReactNode, useId } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";

// For a single Field, use orientation="horizontal": it links the description to the control.
export function SettingsRow({
  label,
  description,
  children,
  align = "start",
  className,
}: {
  label: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** "end" right-aligns a small control (a switch, a button) at md+. */
  align?: "start" | "end";
  className?: string;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const descId = description ? `${id}-desc` : undefined;
  return (
    // A fieldset brings its own layout quirks, so this is a labelled group.
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={descId}
      data-slot="settings-row"
      className={cn(
        "grid min-w-0 gap-x-8 gap-y-2 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
        className,
      )}
    >
      <div className="grid min-w-0 content-start gap-0.5">
        <div id={labelId} className="text-sm font-medium text-foreground">
          {label}
        </div>
        {description ? (
          <p id={descId} className="text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-col gap-2",
          align === "end" && "md:items-end",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function SettingsRowList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="settings-row-list"
      className={cn(
        "grid min-w-0 divide-y divide-edge [&>*]:py-3.5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
