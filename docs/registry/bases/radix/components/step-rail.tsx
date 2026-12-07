"use client";

import type { ReactNode } from "react";

import { CheckIcon, LockIcon, TriangleAlertIcon } from "lucide-react";

import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import {
  connectorFilled,
  isStepSelectable,
  stepCaption,
  stepProgress,
  type StepRailState,
} from "@/registry/bases/radix/components/step-rail-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { StepRailState } from "@/registry/bases/radix/components/step-rail-logic";

export type StepRailStep = {
  id: string;
  label: string;
  /** What the user chose or what is wrong; shown under the label (vertical). */
  summary?: ReactNode;
  state: StepRailState;
};

const STATE_WORD: Record<StepRailState, string> = {
  todo: "",
  current: "current",
  done: "completed",
  error: "needs attention",
  locked: "locked",
};

const POP = "ease-[cubic-bezier(0.34,1.56,0.64,1)]";

function Glyph({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "absolute inset-0 grid place-items-center transition-[opacity,transform] duration-[var(--dur-base)] motion-reduce:transition-none",
        POP,
        show ? "scale-100 opacity-100" : "scale-50 opacity-0",
      )}
    >
      {children}
    </span>
  );
}

function Indicator({ index, state }: { index: number; state: StepRailState }) {
  return (
    <span
      aria-hidden="true"
      data-state={state}
      className={cn(
        "relative grid size-6 shrink-0 place-items-center rounded-full border text-xs tabular-nums transition-[background-color,border-color,color,box-shadow] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        state === "current"
          ? "border-primary bg-primary text-primary-foreground shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_22%,transparent)]"
          : "shadow-[0_0_0_0_transparent]",
        state === "done" && "border-success/40 bg-success/10 text-success",
        state === "error" &&
          "border-destructive/40 bg-destructive/10 text-destructive",
        (state === "todo" || state === "locked") &&
          "border-edge text-muted-foreground",
      )}
    >
      <Glyph show={state === "todo" || state === "current"}>{index + 1}</Glyph>
      <Glyph show={state === "done"}>
        <CheckIcon className="size-3.5" />
      </Glyph>
      <Glyph show={state === "error"}>
        <TriangleAlertIcon className="size-3.5" />
      </Glyph>
      <Glyph show={state === "locked"}>
        <LockIcon className="size-3" />
      </Glyph>
    </span>
  );
}

function Connector({
  filled,
  vertical,
  className,
}: {
  filled: boolean;
  vertical: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-slot="step-rail-connector"
      data-filled={filled || undefined}
      className={cn(
        "relative overflow-hidden rounded-full bg-edge",
        vertical ? "w-0.5" : "h-0.5 min-w-3 flex-1",
        className,
      )}
    >
      <span
        className={cn(
          "absolute inset-0 rounded-full bg-success transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
          vertical ? "origin-top" : "origin-left",
          filled ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0",
        )}
      />
    </span>
  );
}

export function StepRail({
  steps,
  current,
  onSelect,
  orientation = "horizontal",
  compact,
  label = "Steps",
  className,
}: {
  steps: readonly StepRailStep[];
  /** Id of the current step. */
  current: string;
  /** Called for steps that are not locked or current. Omit for a read-only rail. */
  onSelect?(id: string): void;
  orientation?: "horizontal" | "vertical";
  /** Caption and progress bar instead of the full rail. */
  compact?: boolean;
  /** Accessible name of the navigation landmark. */
  label?: string;
  className?: string;
}) {
  const index = Math.max(
    0,
    steps.findIndex((s) => s.id === current),
  );

  if (compact) {
    return (
      <nav
        aria-label={label}
        data-slot="step-rail"
        data-orientation="compact"
        className={cn("grid min-w-0 gap-2", className)}
      >
        <p aria-live="polite" className="truncate text-sm font-medium">
          {stepCaption(index, steps.length, steps[index]?.label ?? "")}
        </p>
        <ProgressBar
          label="Steps completed"
          value={stepProgress(steps.map((s) => s.state))}
          showValue={false}
        />
      </nav>
    );
  }

  const vertical = orientation === "vertical";
  return (
    <nav
      aria-label={label}
      data-slot="step-rail"
      data-orientation={orientation}
      className={cn("min-w-0", className)}
    >
      <ol className={cn(vertical ? "flex flex-col" : "flex items-start gap-2")}>
        {steps.map((s, i) => {
          const isCurrent = s.id === current;
          const selectable = !!onSelect && isStepSelectable(s.state);
          const last = i === steps.length - 1;
          const word = STATE_WORD[s.state];
          const body = (
            <>
              <Indicator index={i} state={s.state} />
              <span
                className={cn(
                  "grid min-w-0 text-left leading-6",
                  !vertical && !isCurrent && "hidden sm:grid",
                )}
              >
                <span
                  className={cn(
                    "truncate text-sm transition-colors duration-[var(--dur-base)] motion-reduce:transition-none",
                    isCurrent
                      ? "font-medium text-foreground"
                      : "text-muted-foreground",
                    s.state === "error" && "text-destructive",
                  )}
                >
                  {s.label}
                </span>
                {vertical && s.summary ? (
                  <span className="truncate text-xs/4 text-muted-foreground">
                    {s.summary}
                  </span>
                ) : null}
              </span>
            </>
          );
          const buttonClass = cn(
            "flex min-w-0 gap-2 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            vertical ? "items-start" : "items-center",
          );
          const next = steps[i + 1];
          const filled = !!next && connectorFilled(s.state, next.state);
          return (
            <li
              key={s.id}
              data-state={s.state}
              className={cn(
                vertical
                  ? "relative flex min-w-0 pb-5 last:pb-0"
                  : "flex min-w-0 flex-1 items-center gap-2 last:flex-none",
              )}
            >
              <button
                type="button"
                disabled={!selectable}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s.label}${word ? ` (${word})` : ""}`}
                onClick={() => onSelect?.(s.id)}
                className={cn(
                  buttonClass,
                  "disabled:cursor-default",
                  selectable && "cursor-pointer hover:text-foreground",
                )}
              >
                {body}
              </button>
              {last ? null : vertical ? (
                <Connector
                  filled={filled}
                  vertical
                  className="absolute top-7 bottom-1 left-3 -translate-x-1/2"
                />
              ) : (
                <Connector filled={filled} vertical={false} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
