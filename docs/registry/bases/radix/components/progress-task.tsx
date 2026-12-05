"use client";

import type { ReactNode } from "react";

import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";
import {
  STATUS,
  STEP,
  taskProgress,
  type TaskStatus,
  type TaskStep,
} from "@/registry/bases/radix/components/progress-task-logic";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { cn } from "@/registry/bases/radix/lib/utils";

export type {
  TaskStatus,
  TaskStep,
  TaskStepState,
} from "@/registry/bases/radix/components/progress-task-logic";

export function ProgressTask({
  title,
  description,
  status,
  statusLabel,
  steps,
  percent,
  actions,
  className,
}: {
  title: string;
  description?: string;
  status: TaskStatus;
  /** Wording for the badge when the server's status has no match (e.g. "Dry run complete"). */
  statusLabel?: string;
  steps?: readonly TaskStep[];
  /** 0-100. Omit while running for an indeterminate bar. */
  percent?: number;
  actions?: ReactNode;
  className?: string;
}) {
  const s = STATUS[status];
  const label = statusLabel ?? s.label;
  return (
    <article
      data-slot="progress-task"
      data-status={status}
      aria-busy={status === "running"}
      className={cn(
        "grid min-w-0 gap-3 rounded-lg border border-edge bg-surface p-4 shadow-[var(--depth-sm)]",
        className,
      )}
    >
      <header className="flex min-w-0 items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h4 className="truncate text-sm font-medium">{title}</h4>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <StatusBadge tone={s.tone} label={label} live={status === "running"} />
      </header>
      <output aria-live="polite" className="sr-only">
        {title}: {label}
      </output>
      <ProgressBar
        label={title}
        value={taskProgress(status, percent)}
        tone={s.bar}
      />
      {steps?.length ? (
        <ol aria-label={`${title} steps`} className="grid gap-1.5">
          {steps.map((st) => {
            const step = STEP[st.state];
            const Icon = step.icon;
            return (
              <li
                key={st.id}
                className="flex min-w-0 items-start gap-2 text-sm"
              >
                <Icon
                  aria-hidden
                  className={cn("mt-0.5 size-4 shrink-0", step.iconClassName)}
                />
                <span className="min-w-0 flex-1">
                  <span className={cn(step.muted && "text-muted-foreground")}>
                    {st.label}
                  </span>
                  <span className="sr-only"> — {step.word}</span>
                  {st.detail ? (
                    <span className="block text-xs text-muted-foreground">
                      {st.detail}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}
      {actions ? (
        <footer className="flex flex-wrap gap-2">{actions}</footer>
      ) : null}
    </article>
  );
}
