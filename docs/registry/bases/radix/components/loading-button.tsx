"use client";

import type { ComponentProps, ReactNode } from "react";

import { CheckIcon, Loader2Icon } from "lucide-react";

import {
  type Reason,
  reasonText,
} from "@/registry/bases/radix/components/blocker-logic";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { KbdHint } from "@/registry/bases/radix/components/field-shell";
import { useDelayedPending } from "@/registry/bases/radix/lib/use-delayed-pending";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type LoadingButtonProps = ComponentProps<typeof Button> & {
  loading?: boolean;
  /** Replaces children while loading (e.g. "Saving…"). */
  loadingText?: ReactNode;
  /** Flash a success state (check + `doneText`). Controlled by the caller. */
  done?: boolean;
  doneText?: ReactNode;
  /** Determinate progress 0-100 drawn as a fill along the bottom edge while loading. */
  progress?: number;
  /** Keyboard shortcut chip, e.g. "⌘ ↵", also set as `aria-keyshortcuts`; bind the key in the page. */
  kbd?: string;
  /** Why the button is off: a sentence or blockers that link to their field; the button stays focusable and says why. */
  reason?: Reason | null;
};

// Cancelling the click stops the form's implicit submit, so no second save starts while one is in flight.
export function guardLoadingClick<E extends { preventDefault(): void }>(
  loading: boolean,
  event: E,
  onClick?: (event: E) => void,
) {
  if (loading) {
    event.preventDefault();
    return;
  }
  onClick?.(event);
}

export function LoadingButton({
  loading = false,
  loadingText,
  done = false,
  doneText,
  progress,
  kbd,
  reason,
  disabled,
  children,
  type = "button",
  onClick,
  className,
  "aria-disabled": ariaDisabled,
  "aria-busy": ariaBusy,
  ...props
}: LoadingButtonProps) {
  const showDone = done && !loading;
  const state = loading ? "loading" : showDone ? "done" : "idle";
  const spinning = useDelayedPending(loading);
  if (reasonText(reason) && !loading)
    return (
      <ReasonButton
        {...props}
        type={type}
        reason={reasonText(reason)}
        className={className}
        aria-keyshortcuts={kbd ?? props["aria-keyshortcuts"]}
      >
        {children}
        {kbd ? <KbdHint tone="button">{kbd}</KbdHint> : null}
      </ReasonButton>
    );
  const loadingLabel = loadingText !== undefined ? loadingText : children;
  const doneLabel = doneText !== undefined ? doneText : children;
  const hide = (on: boolean) =>
    on ? "col-start-1 row-start-1" : "invisible col-start-1 row-start-1";
  const row = "inline-flex items-center justify-center gap-2";
  return (
    <Button
      data-slot="loading-button"
      data-state={state}
      {...props}
      type={type}
      // The loading guard always wins; callers may add their own when idle.
      aria-keyshortcuts={kbd ?? props["aria-keyshortcuts"]}
      aria-busy={loading ? true : ariaBusy}
      aria-disabled={loading ? true : ariaDisabled}
      disabled={disabled}
      onClick={(event) => guardLoadingClick(loading, event, onClick)}
      className={cn(
        "relative overflow-hidden transition-[background-color,box-shadow,opacity,transform] active:translate-y-px motion-reduce:transition-none motion-reduce:active:translate-y-0",
        // Beat Button's aria-disabled styles: loading looks busy, not disabled.
        "data-[state=loading]:cursor-progress data-[state=loading]:opacity-90 data-[state=loading]:aria-disabled:cursor-progress data-[state=loading]:aria-disabled:opacity-90",
        className,
      )}
    >
      <span className="inline-grid place-items-center">
        <span
          className={cn(row, hide(state === "idle"))}
          aria-hidden={state === "idle" ? undefined : true}
        >
          {children}
          {kbd ? <KbdHint tone="button">{kbd}</KbdHint> : null}
        </span>
        <span
          className={cn(row, hide(state === "loading"))}
          aria-hidden={state === "loading" ? undefined : true}
        >
          <Loader2Icon
            aria-hidden="true"
            data-icon="inline-start"
            className={cn(
              "size-4 animate-spin motion-reduce:animate-none",
              !spinning && "invisible",
            )}
          />
          {loadingLabel}
        </span>
        <span
          className={cn(row, hide(state === "done"))}
          aria-hidden={state === "done" ? undefined : true}
        >
          <CheckIcon aria-hidden="true" data-icon="inline-start" />
          {doneLabel}
        </span>
      </span>
      <output aria-live="polite" className="sr-only">
        {loading ? "Loading" : ""}
      </output>
      {loading ? (
        <span
          aria-hidden="true"
          data-slot="loading-sheen"
          className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/15 to-transparent motion-reduce:animate-none"
        />
      ) : null}
      {loading && progress !== undefined ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 bg-current/20"
        >
          <span
            className="block h-full bg-current transition-[width] duration-200"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </span>
      ) : null}
    </Button>
  );
}
