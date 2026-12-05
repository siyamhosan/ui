"use client";

import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  OctagonAlertIcon,
  XIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";

export type CalloutTone = "info" | "success" | "warning" | "error";
const ICON = {
  info: InfoIcon,
  success: CheckCircle2Icon,
  warning: AlertTriangleIcon,
  error: OctagonAlertIcon,
} as const;

export function Callout({
  tone = "info",
  title,
  children,
  action,
  compact,
  dismissible,
  open,
  onOpenChange,
  onDismiss,
  className,
}: {
  tone?: CalloutTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  dismissible?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onDismiss?: () => void;
  className?: string;
}) {
  const [inner, setInner] = useState(true);
  const visible = open ?? inner;
  if (!visible) return null;
  const Icon = ICON[tone];
  const assertive = tone === "error" || tone === "warning";
  const dismiss = () => {
    setInner(false);
    onOpenChange?.(false);
    onDismiss?.();
  };
  const dismissBtn = dismissible ? (
    <button
      type="button"
      aria-label="Dismiss"
      data-slot="callout-dismiss"
      onClick={dismiss}
      className="-mt-0.5 -mr-1 grid size-6 shrink-0 place-items-center rounded-md text-foreground/60 transition-colors outline-none hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <XIcon aria-hidden className="size-3.5" />
    </button>
  ) : null;

  return (
    <section
      role={assertive ? "alert" : "status"}
      data-slot="callout"
      data-tone={tone}
      data-compact={compact || undefined}
      className={cn(
        TONE_VAR[tone],
        "w-full rounded-lg border border-edge bg-surface text-sm shadow-[var(--depth-sm)]",
        className,
      )}
    >
      {compact ? (
        // One line while it fits; in a narrow column the action wraps below
        // instead of squeezing the text to a few words a line. Dismiss stays
        // in the first row, top-right: centred on a one-line row (up to an
        // `sm` action's height), at the top when the action wraps.
        <div className="flex gap-x-3 px-3.5 py-2.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
            <div className="flex min-w-0 flex-[1_1_16rem] items-center gap-3">
              <Icon
                aria-hidden
                className="size-4 shrink-0 text-[color:var(--tone)]"
              />
              <div className="min-w-0 flex-1 leading-snug">
                {title ? <span className="font-medium">{title} </span> : null}
                <div className="inline text-foreground/75">{children}</div>
              </div>
            </div>
            {action ? (
              <div className="ms-auto flex shrink-0 items-center gap-2">
                {action}
              </div>
            ) : null}
          </div>
          {dismissBtn ? (
            <div className="flex max-h-8 shrink-0 items-center">
              {dismissBtn}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex items-start gap-3 p-3.5">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-md border border-edge bg-[color-mix(in_oklab,var(--tone)_12%,var(--surface))] text-[color:var(--tone)]"
          >
            <Icon className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-0.5 pt-1.5">
            {title ? (
              <p
                data-slot="callout-title"
                className="leading-5 font-medium text-balance"
              >
                {title}
              </p>
            ) : null}
            {children ? (
              <div
                data-slot="callout-body"
                className="max-w-[65ch] leading-5 text-muted-foreground"
              >
                {children}
              </div>
            ) : null}
          </div>
          {action ? (
            <div
              data-slot="callout-actions"
              className="flex shrink-0 items-center gap-2"
            >
              {action}
            </div>
          ) : null}
          {dismissBtn}
        </div>
      )}
    </section>
  );
}
