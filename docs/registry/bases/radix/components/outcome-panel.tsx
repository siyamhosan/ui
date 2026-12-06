"use client";

import { CheckIcon, CircleAlertIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  type Reason,
  reasonText,
} from "@/registry/bases/radix/components/blocker-logic";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type OutcomeAction = { label: string; onClick(): void };

/** The primary action; with a `reason` it stays disabled and says why. */
export type OutcomePrimary = OutcomeAction & { reason?: Reason | null };

/** Copy for the success screen of a dialog action. */
export type OutcomeCopy = {
  title: ReactNode;
  message?: ReactNode;
  /** Quiet extra facts under the message, e.g. a MetaList or a short list. */
  details?: ReactNode;
  /** Label of the primary button. Default "Done". */
  doneLabel?: string;
  /** Optional second action, e.g. "Create another". */
  secondary?: OutcomeAction;
  /** While set, the success screen cannot be dismissed: Done stays disabled with this reason, and Esc or a click outside do nothing. */
  closeReason?: Reason | null;
};

export type OutcomePanelProps = {
  tone: "success" | "error";
  title: ReactNode;
  message?: ReactNode;
  details?: ReactNode;
  /** Primary button; receives focus when the panel appears unless `autoFocus` is false. */
  primary: OutcomePrimary;
  secondary?: OutcomeAction;
  /** Whether the primary button takes focus on mount, default true; turn it off when the panel shows on page load. */
  autoFocus?: boolean;
  className?: string;
};

export function OutcomePanel({
  tone,
  title,
  message,
  details,
  primary,
  secondary,
  autoFocus = true,
  className,
}: OutcomePanelProps) {
  const error = tone === "error";
  return (
    <div
      data-slot="outcome-panel"
      data-tone={tone}
      role={error ? "alert" : "status"}
      className={cn(
        "grid min-w-0 justify-items-center gap-4 py-2 text-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-12 animate-in place-items-center rounded-full border duration-[var(--dur-slow)] ease-[var(--ease-out-strong)] zoom-in-50",
          error
            ? "border-destructive/30 bg-destructive/10 text-destructive"
            : "border-success/30 bg-success/10 text-success",
        )}
      >
        {error ? (
          <CircleAlertIcon className="size-6" />
        ) : (
          <CheckIcon className="size-6" />
        )}
      </span>
      <div className="grid min-w-0 gap-1">
        <h3 className="text-base font-semibold text-balance">{title}</h3>
        {message ? (
          <p className="text-sm text-pretty text-muted-foreground">{message}</p>
        ) : null}
      </div>
      {details ? (
        <div className="w-full min-w-0 rounded-lg border border-edge bg-muted/30 p-3 text-left text-sm">
          {details}
        </div>
      ) : null}
      <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
        {secondary ? (
          <Button type="button" variant="outline" onClick={secondary.onClick}>
            {secondary.label}
          </Button>
        ) : null}
        <ReasonButton
          type="button"
          // The result replaces the focused control, so keep keyboard focus inside the dialog.
          autoFocus={autoFocus}
          variant={error ? "outline" : "default"}
          reason={reasonText(primary.reason)}
          onClick={primary.onClick}
        >
          {primary.label}
        </ReasonButton>
      </div>
    </div>
  );
}

function focusFirst(root: HTMLElement | null) {
  root
    ?.querySelector<HTMLElement>(
      "input:not([disabled]),textarea:not([disabled]),[role=combobox]:not([disabled]),button:not([disabled])",
    )
    ?.focus();
}

export function OutcomeStage({
  view,
  outcome,
  fill,
  className,
  children,
}: {
  view: "form" | "outcome";
  outcome: ReactNode;
  fill?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const showOutcome = view === "outcome" && outcome != null;
  const innerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const wasOutcome = useRef(false);
  const [height, setHeight] = useState<number | null>(null);
  const [seenOutcome, setSeenOutcome] = useState(false);

  useEffect(() => {
    const el = innerRef.current;
    if (fill || !el) return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [fill]);

  useEffect(() => {
    if (showOutcome) setSeenOutcome(true);
    else if (wasOutcome.current) focusFirst(formRef.current);
    wasOutcome.current = showOutcome;
  }, [showOutcome]);

  return (
    <div
      data-slot="outcome-stage"
      data-view={showOutcome ? "outcome" : "form"}
      style={!fill && height !== null ? { height } : undefined}
      className={cn(
        fill
          ? "flex min-h-0 flex-1 flex-col"
          : "-m-1 box-content overflow-hidden p-1 transition-[height] duration-[var(--dur-slow)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        className,
      )}
    >
      <div
        ref={innerRef}
        className={cn(fill && "flex min-h-0 flex-1 flex-col")}
      >
        <div
          ref={formRef}
          inert={showOutcome}
          className={cn(
            showOutcome
              ? "hidden"
              : fill
                ? "flex min-h-0 flex-1 flex-col"
                : "block",
            seenOutcome &&
              !showOutcome &&
              "animate-in duration-[var(--dur-base)] ease-[var(--ease-out-strong)] fade-in-0",
          )}
        >
          {children}
        </div>
        {showOutcome ? (
          <div
            className={cn(
              "animate-in duration-[var(--dur-base)] ease-[var(--ease-out-strong)] fade-in-0 slide-in-from-bottom-2",
              fill && "grid flex-1 content-center p-6",
            )}
          >
            {outcome}
          </div>
        ) : null}
      </div>
    </div>
  );
}
