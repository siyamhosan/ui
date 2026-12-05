"use client";

import type { ReactNode } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  DiscardGuard,
  useFormOverlay,
} from "@/registry/bases/radix/components/form-overlay";
import { ViewSkeleton } from "@/registry/bases/radix/components/view-state";
import {
  workbenchColumns,
  type WorkbenchPanels,
} from "@/registry/bases/radix/components/workbench-dialog-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";

const SIZE = {
  lg: "sm:max-w-4xl",
  xl: "sm:max-w-6xl",
  full: "sm:max-w-[calc(100%-2rem)] h-[calc(100dvh-2rem)]",
} as const;

export type WorkbenchDialogProps = {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  /** Visually hidden by default; says what this workbench is for. */
  description: string;
  /** Visible line under the title (record, count). */
  subtitle?: ReactNode;
  /** Next to the title, usually a StatusBadge. */
  status?: ReactNode;
  /** "equal" gives the rail and the main column the same width (two panels). */
  panels?: WorkbenchPanels;
  size?: keyof typeof SIZE;
  /** Left column: the list of things to work through (SelectableList). */
  rail?: ReactNode;
  /** Accessible name of the rail and the aside landmarks. */
  railLabel?: string;
  asideLabel?: string;
  /** Title of the error banner. */
  errorTitle?: string;
  /** Right column: context for the selected item (activity, evidence). */
  aside?: ReactNode;
  /** Sticky bottom bar: the decision buttons. */
  footer?: ReactNode;
  /** Unsaved edits: closing asks before discarding. */
  dirty?: boolean;
  loading?: boolean;
  error?: string | null;
  /** The main column. */
  children: ReactNode;
  className?: string;
  /** Where focus goes on close; call `event.preventDefault()` to place it yourself. */
  onCloseAutoFocus?: (event: Event) => void;
};

export function WorkbenchDialog({
  open,
  onOpenChange,
  title,
  description,
  subtitle,
  status,
  panels,
  size = "xl",
  rail,
  railLabel = "Items",
  aside,
  asideLabel = "Context",
  errorTitle = "Something went wrong",
  footer,
  dirty,
  loading,
  error,
  children,
  className,
  onCloseAutoFocus,
}: WorkbenchDialogProps) {
  const o = useFormOverlay({ open, onOpenChange, dirty, loading });
  const message = error ?? null;
  return (
    <>
      <Dialog open={open} onOpenChange={o.requestOpenChange}>
        <DialogContent
          data-slot="workbench-dialog"
          aria-busy={loading || undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className={cn(
            "flex flex-col gap-0 overflow-hidden p-0",
            SIZE[size],
            className,
          )}
        >
          <header className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-edge py-3 pr-12 pl-4 sm:pl-5">
            <DialogTitle className="min-w-0 truncate text-base">
              {title}
            </DialogTitle>
            {status}
            {subtitle ? (
              <p
                data-slot="workbench-subtitle"
                className="min-w-0 basis-full text-xs text-muted-foreground"
              >
                {subtitle}
              </p>
            ) : null}
            <DialogDescription className="sr-only">
              {description}
            </DialogDescription>
          </header>
          <div
            className={cn(
              "grid min-h-0 flex-1 overflow-y-auto overscroll-contain lg:overflow-hidden",
              workbenchColumns({
                rail: Boolean(rail),
                aside: Boolean(aside),
                panels,
              }),
            )}
          >
            {rail ? (
              <nav
                aria-label={railLabel}
                className="max-h-56 min-w-0 overflow-y-auto border-b border-edge lg:max-h-none lg:border-r lg:border-b-0"
              >
                {rail}
              </nav>
            ) : null}
            <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5 lg:overflow-y-auto">
              {message ? (
                <Callout tone="error" title={errorTitle}>
                  {message}
                </Callout>
              ) : null}
              {loading ? <ViewSkeleton variant="list" rows={4} /> : children}
            </div>
            {aside ? (
              <aside
                aria-label={asideLabel}
                className="min-w-0 border-t border-edge bg-surface p-4 lg:overflow-y-auto lg:border-t-0 lg:border-l"
              >
                {aside}
              </aside>
            ) : null}
          </div>
          {footer ? (
            <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-edge bg-surface px-4 py-3 sm:px-5">
              {footer}
            </footer>
          ) : null}
        </DialogContent>
      </Dialog>
      <DiscardGuard {...o.guard} />
    </>
  );
}
