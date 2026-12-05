"use client";

import { type ReactNode, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  ErrorSummary,
  type SaveIssue,
} from "@/registry/bases/radix/components/error-summary";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { useInlineSave } from "@/registry/bases/radix/components/use-inline-save";
import {
  LeaveGuardDialog,
  useUnsavedLeaveGuard,
} from "@/registry/bases/radix/components/use-unsaved-leave-guard";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const WIDTH = {
  md: "max-w-2xl",
  lg: "max-w-4xl",
  xl: "max-w-6xl",
} as const;

export function CreatePageShell({
  title,
  description,
  dirty,
  onSubmit,
  onCancel,
  submitLabel = "Create",
  cancelLabel = "Cancel",
  width = "md",
  headerActions,
  cancelHref,
  issues = [],
  errorTitle = "Could not create",
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  dirty: boolean;
  /** Throw to show the failure in the banner. */
  onSubmit(): void | Promise<void>;
  /** Called when Cancel is chosen (after the discard prompt, when dirty). */
  onCancel(): void;
  submitLabel?: string;
  cancelLabel?: string;
  /** Max width of the page: md 42rem, lg 56rem, xl 72rem. */
  width?: "md" | "lg" | "xl";
  /** Next to the title, e.g. a template picker or help link. */
  headerActions?: ReactNode;
  /** Makes Cancel a real link (middle-click, copy address). Still guarded when dirty; `onCancel` runs on a plain click. */
  cancelHref?: string;
  /** Local validation problems. While any exist a submit shows the summary instead of calling `onSubmit`. */
  issues?: readonly SaveIssue[];
  /** Heading of the failure banner for a thrown `onSubmit`. */
  errorTitle?: string;
  children: ReactNode;
  className?: string;
}) {
  const { saving, error, submit } = useInlineSave(onSubmit);
  const { guard, prompt } = useUnsavedLeaveGuard({ dirty });
  const [attempts, setAttempts] = useState(0);
  const showSummary = attempts > 0 && issues.length > 0;

  return (
    <form
      noValidate
      data-slot="create-page-shell"
      aria-busy={saving || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (saving) return;
        if (issues.length > 0) return setAttempts((n) => n + 1);
        void submit();
      }}
      className={cn(
        "mx-auto grid w-full min-w-0 gap-4",
        WIDTH[width],
        className,
      )}
    >
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-pretty">{title}</h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {headerActions ? (
          <div className="flex shrink-0 items-center gap-2">
            {headerActions}
          </div>
        ) : null}
      </header>
      {showSummary ? (
        <ErrorSummary issues={issues} focusKey={attempts} />
      ) : null}
      {error ? (
        <Callout tone="error" title={errorTitle}>
          {error}
        </Callout>
      ) : null}
      <fieldset disabled={saving} className="grid min-w-0 gap-4 border-0 p-0">
        {children}
      </fieldset>
      <div
        data-slot="create-page-actions"
        className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 border-t border-edge bg-background/90 px-1 py-3 backdrop-blur"
      >
        {cancelHref ? (
          <Button variant="ghost" disabled={saving} asChild>
            <a
              href={cancelHref}
              aria-disabled={saving || undefined}
              tabIndex={saving ? -1 : undefined}
              onClick={(e) => {
                // `disabled` does nothing on an anchor; block the click here.
                if (saving) return e.preventDefault();
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                guard(onCancel);
              }}
            >
              {cancelLabel}
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            disabled={saving}
            onClick={() => guard(onCancel)}
          >
            {cancelLabel}
          </Button>
        )}
        <LoadingButton type="submit" loading={saving}>
          {submitLabel}
        </LoadingButton>
      </div>
      <LeaveGuardDialog prompt={prompt} />
    </form>
  );
}
