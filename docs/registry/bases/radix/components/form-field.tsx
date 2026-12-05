"use client";

import { CircleAlertIcon, CircleHelpIcon } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/bases/radix/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";

/** Props shared by every labelled field; with react-hook-form, pass `error={fieldState.error?.message}`. */
export type FieldChrome = {
  label: ReactNode;
  /** Keep the label for screen readers only (filter bars, dense toolbars). */
  hideLabel?: boolean;
  description?: ReactNode;
  /** Inline help in a popover next to the label that opens on hover or click. */
  help?: ReactNode;
  error?: string | null;
  required?: boolean;
  /** Renders a quiet "optional" tag; ignored when `required`. */
  optional?: boolean;
  /** Right-aligned slot on the label row, e.g. a character counter. */
  hint?: ReactNode;
  id?: string;
  disabled?: boolean;
  /** Label placement: `vertical` (default) puts the label above the control; `horizontal` uses the settings-row shape. */
  orientation?: "vertical" | "horizontal";
  className?: string;
};

export type FieldControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  "aria-errormessage"?: string;
  "aria-required"?: true;
  /** Id of the label element, for controls that are not natively labelable (buttons). */
  labelId: string;
  disabled?: boolean;
};

function HelpPopover({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="More information"
          onPointerEnter={hoverOpen}
          onPointerLeave={hoverClose}
          className="-my-1 inline-grid size-6 place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <CircleHelpIcon className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-auto max-w-64 p-2 text-xs"
        onPointerEnter={hoverOpen}
        onPointerLeave={hoverClose}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

export function FormField({
  label,
  hideLabel,
  description,
  help,
  error,
  required,
  optional,
  hint,
  id,
  disabled,
  className,
  orientation = "vertical",
  children,
}: FieldChrome & {
  children: (control: FieldControlProps) => ReactNode;
}) {
  const auto = useId();
  const controlId = id ?? auto;
  const labelId = `${controlId}-label`;
  const descId = description ? `${controlId}-desc` : undefined;
  const errId = error ? `${controlId}-err` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;
  const control = children({
    id: controlId,
    labelId,
    disabled,
    ...(error ? { "aria-invalid": true as const } : {}),
    ...(required ? { "aria-required": true as const } : {}),
    "aria-describedby": describedBy,
    ...(errId ? { "aria-errormessage": errId } : {}),
  });

  const labelRow = (
    <div
      className={cn(
        "flex items-center justify-between gap-2",
        hideLabel && "sr-only",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <FieldLabel id={labelId} htmlFor={controlId} className="font-medium">
          {label}
          {required ? (
            error ? null : (
              <span
                aria-hidden="true"
                data-slot="required-mark"
                className="-ml-0.5 text-sm leading-none font-medium text-destructive"
              >
                *
              </span>
            )
          ) : optional ? (
            <span className="rounded-sm bg-muted px-1.5 text-[0.6875rem] leading-4 font-normal text-muted-foreground">
              optional
            </span>
          ) : null}
        </FieldLabel>
        {/* Sibling of the label so "More information" is not part of its name. */}
        {help ? <HelpPopover>{help}</HelpPopover> : null}
      </div>
      {hint ? (
        <span className="text-xs text-muted-foreground tabular-nums">
          {hint}
        </span>
      ) : null}
    </div>
  );
  const descriptionEl = description ? (
    <FieldDescription id={descId} className="text-xs">
      {description}
    </FieldDescription>
  ) : null;
  const errorEl = error ? (
    <FieldError
      id={errId}
      // Linked via aria-describedby/aria-errormessage; no per-field live region
      // (a form-level summary announces errors instead).
      {...{ role: undefined }}
      data-slot="field-error"
      className="flex animate-in items-start gap-1.5 text-xs duration-200 fade-in-0 slide-in-from-top-1"
    >
      <CircleAlertIcon className="mt-px size-3.5 shrink-0" />
      <span>{error}</span>
    </FieldError>
  ) : null;

  if (orientation === "horizontal") {
    return (
      <Field
        data-slot="form-field"
        data-invalid={error ? true : undefined}
        data-disabled={disabled ? true : undefined}
        orientation="horizontal"
        className={cn(
          "grid items-start gap-x-8 gap-y-2 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
          className,
        )}
      >
        <div className="grid min-w-0 content-start gap-0.5">
          {labelRow}
          {descriptionEl}
        </div>
        <div className="grid min-w-0 gap-1.5">
          {control}
          {errorEl}
        </div>
      </Field>
    );
  }

  return (
    <Field
      data-slot="form-field"
      data-invalid={error ? true : undefined}
      data-disabled={disabled ? true : undefined}
      orientation={orientation}
      className={cn("gap-1.5", className)}
    >
      {labelRow}
      {control}
      {descriptionEl || errorEl ? (
        <FieldContent className="gap-1">
          {descriptionEl}
          {errorEl}
        </FieldContent>
      ) : null}
    </Field>
  );
}
