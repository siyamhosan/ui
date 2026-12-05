"use client";

import { CheckIcon, LockIcon } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import { Collapse } from "@/registry/bases/radix/components/collapse";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  type AccordionMode,
  type AccordionStepState,
  nextOpenId,
  panelRole,
  stepStates,
} from "@/registry/bases/radix/components/step-accordion-logic";
import {
  StepRail,
  type StepRailState,
} from "@/registry/bases/radix/components/step-rail";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type StepAccordionStep = {
  id: string;
  title: ReactNode;
  /** What was chosen or entered; shown under the title while the step is closed. */
  summary?: ReactNode;
  /** Never openable, whatever `mode` says. */
  locked?: boolean;
  /** Shown only while this step is open. */
  content: ReactNode;
};

const RAIL: Record<AccordionStepState, StepRailState> = {
  current: "current",
  done: "done",
  todo: "todo",
  locked: "locked",
};

export function StepAccordion({
  steps,
  current,
  onCurrentChange,
  completed,
  onNext,
  onPrev,
  mode = "sequential",
  nextLabel = "Continue",
  finishLabel = "Finish",
  backLabel = "Back",
  lockedHint = "Complete the previous step first",
  label = "Steps",
  showProgress = true,
  className,
}: {
  steps: readonly StepAccordionStep[];
  /** Id of the open step. */
  current: string;
  onCurrentChange(id: string): void;
  /** Ids of finished steps. */
  completed: readonly string[];
  /** Runs when a step's Next or Finish is pressed; return `false` or reject to stay on the step. */
  onNext?(id: string): void | boolean | Promise<void | boolean>;
  onPrev?(id: string): void;
  mode?: AccordionMode;
  nextLabel?: string;
  finishLabel?: string;
  backLabel?: string;
  /** Under a locked step's title. */
  lockedHint?: string;
  /** Accessible name of the list and the rail. */
  label?: string;
  /** Compact StepRail with caption and progress above the list. */
  showProgress?: boolean;
  className?: string;
}) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const states = stepStates(steps, current, completed, mode);
  const headers = useRef(new Map<string, HTMLButtonElement>());
  const previous = useRef(current);

  // Move focus to the newly opened step, not on first render.
  useEffect(() => {
    if (previous.current !== current) {
      previous.current = current;
      headers.current.get(current)?.focus();
    }
  }, [current]);

  const advance = async (id: string) => {
    const next = nextOpenId(steps, id, 1);
    setBusy(true);
    try {
      const result = await onNext?.(id);
      if (result !== false && next) onCurrentChange(next);
    } catch {
      // The caller shows its own error; stay on the step.
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      data-slot="step-accordion"
      className={cn("grid min-w-0 gap-3", className)}
    >
      {showProgress ? (
        <StepRail
          compact
          label={label}
          current={current}
          steps={steps.map((s, i) => ({
            id: s.id,
            label: typeof s.title === "string" ? s.title : `Step ${i + 1}`,
            state: RAIL[states[i] ?? "todo"],
          }))}
        />
      ) : null}
      <ol
        aria-label={label}
        className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]"
      >
        {steps.map((s, i) => {
          const state = states[i] ?? "todo";
          const open = state === "current";
          const prev = nextOpenId(steps, s.id, -1);
          const last = i === steps.length - 1;
          return (
            <li key={s.id} data-state={state} className="min-w-0">
              <h3 className="m-0">
                <button
                  type="button"
                  ref={(node) => {
                    if (node) headers.current.set(s.id, node);
                    else headers.current.delete(s.id);
                  }}
                  id={`${uid}-${s.id}-h`}
                  aria-expanded={open}
                  aria-controls={`${uid}-${s.id}-p`}
                  // Per the ARIA APG, the open panel cannot collapse, so its header is aria-disabled.
                  aria-disabled={state === "locked" || open || undefined}
                  onClick={() => {
                    if (state === "todo" || state === "done")
                      onCurrentChange(s.id);
                  }}
                  className={cn(
                    "flex w-full min-w-0 items-start gap-3 px-4 py-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
                    state === "locked"
                      ? "cursor-not-allowed"
                      : open
                        ? "cursor-default"
                        : "cursor-pointer hover:bg-accent/40",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs tabular-nums transition-colors duration-[var(--dur-base)] motion-reduce:transition-none",
                      open &&
                        "border-primary bg-primary text-primary-foreground",
                      state === "done" &&
                        "border-success/40 bg-success/10 text-success",
                      (state === "todo" || state === "locked") &&
                        "border-edge text-muted-foreground",
                    )}
                  >
                    {state === "done" ? (
                      <CheckIcon className="size-3.5" />
                    ) : state === "locked" ? (
                      <LockIcon className="size-3" />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span
                      className={cn(
                        "truncate text-sm",
                        open ? "font-medium" : "text-muted-foreground",
                        state === "done" && "text-foreground",
                      )}
                    >
                      {s.title}
                    </span>
                    {!open && state !== "locked" && s.summary ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {s.summary}
                      </span>
                    ) : null}
                    {state === "locked" ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {lockedHint}
                      </span>
                    ) : null}
                  </span>
                </button>
              </h3>
              <Collapse open={open}>
                <section
                  id={`${uid}-${s.id}-p`}
                  role={panelRole(steps.length)}
                  aria-labelledby={`${uid}-${s.id}-h`}
                  className="grid gap-4 px-4 pt-1 pb-4 sm:pl-[3.25rem]"
                >
                  {s.content}
                  <div className="flex flex-wrap items-center gap-2">
                    {prev ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => {
                          onPrev?.(s.id);
                          onCurrentChange(prev);
                        }}
                      >
                        {backLabel}
                      </Button>
                    ) : null}
                    <LoadingButton
                      type="button"
                      size="sm"
                      loading={busy}
                      onClick={() => void advance(s.id)}
                    >
                      {last ? finishLabel : nextLabel}
                    </LoadingButton>
                  </div>
                </section>
              </Collapse>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
