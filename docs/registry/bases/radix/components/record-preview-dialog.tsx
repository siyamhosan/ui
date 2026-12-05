"use client";

import type { ReactNode } from "react";

import {
  ViewState,
  type ViewStateProps,
} from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";

export function RecordPreviewDialog<T>({
  open,
  onOpenChange,
  title,
  description,
  summary,
  items,
  getKey,
  renderItem,
  label,
  loading,
  fetching,
  error,
  onRetry,
  emptyState,
  footer,
  className,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  /** Facts about the record above the list (badges, MetaList). */
  summary?: ReactNode;
  items: readonly T[];
  getKey(item: T): string;
  renderItem(item: T): ReactNode;
  /** Plural noun for the list, e.g. "players". */
  label: string;
  loading?: boolean;
  fetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: Partial<NonNullable<ViewStateProps["emptyState"]>>;
  /** Right-aligned actions below the list, e.g. an "Open record" link. */
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="record-preview-dialog"
        className={cn(
          "max-h-[85dvh] gap-3 overflow-hidden sm:max-w-lg",
          className,
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">
              Preview of {label}
            </DialogDescription>
          )}
        </DialogHeader>
        {summary ? <div className="min-w-0">{summary}</div> : null}
        <div className="-mx-1 min-h-0 overflow-y-auto px-1">
          <ViewState
            label={label}
            count={items.length}
            loading={loading}
            fetching={fetching}
            error={error}
            onRetry={onRetry}
            emptyState={{
              size: "sm",
              ...emptyState,
              title: emptyState?.title ?? `No ${label}`,
            }}
          >
            <ul className="divide-y divide-edge rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
              {items.map((item) => (
                <li key={getKey(item)} className="min-w-0 px-3 py-2 text-sm">
                  {renderItem(item)}
                </li>
              ))}
            </ul>
          </ViewState>
        </div>
        {footer ? <div className="flex justify-end gap-2">{footer}</div> : null}
      </DialogContent>
    </Dialog>
  );
}
