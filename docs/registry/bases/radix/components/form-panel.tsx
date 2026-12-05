"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { Collapse } from "@/registry/bases/radix/components/collapse";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { useInlineSave } from "@/registry/bases/radix/components/use-inline-save";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const FIELD = "input:not([type=hidden]), select, textarea, [role=combobox]";

export function FormPanel({
  open,
  onOpenChange,
  title,
  description,
  onSubmit,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  children,
  className,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  /** Throw to show the failure inside the panel. */
  onSubmit(): void | Promise<void>;
  submitLabel?: string;
  cancelLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  const { saving, error, submit, clearError } = useInlineSave(onSubmit);
  const bodyRef = useRef<HTMLFormElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      opener.current = document.activeElement as HTMLElement | null;
      bodyRef.current?.querySelector<HTMLElement>(FIELD)?.focus({
        preventScroll: true,
      });
      return;
    }
    clearError();
    const target = opener.current;
    opener.current = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }, [open, clearError]);

  const close = () => !saving && onOpenChange(false);

  return (
    <Collapse open={open} data-slot="form-panel" className={className}>
      <form
        ref={bodyRef}
        noValidate
        aria-label={typeof title === "string" ? title : undefined}
        aria-busy={saving || undefined}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            close();
          }
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (saving) return;
          if (await submit()) onOpenChange(false);
        }}
        className={cn(
          "grid gap-4 rounded-xl border border-edge bg-surface p-4 shadow-[var(--depth-md)]",
        )}
      >
        <header className="min-w-0">
          <h3 className="text-sm font-semibold text-pretty">{title}</h3>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </header>
        {error ? (
          <Callout tone="error" title="Could not save">
            {error}
          </Callout>
        ) : null}
        <fieldset disabled={saving} className="grid min-w-0 gap-4 border-0 p-0">
          {children}
        </fieldset>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={close}>
            {cancelLabel}
          </Button>
          <LoadingButton type="submit" size="sm" loading={saving}>
            {submitLabel}
          </LoadingButton>
        </div>
      </form>
    </Collapse>
  );
}
