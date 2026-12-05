"use client";

import { CheckIcon, CircleAlertIcon } from "lucide-react";
import { type ReactNode, useEffect, useId, useState } from "react";

import type { Blocker } from "@/registry/bases/radix/components/blocker-logic";

import { BlockerList } from "@/registry/bases/radix/components/blocker-list";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import {
  ErrorSummary,
  type SaveIssue,
} from "@/registry/bases/radix/components/error-summary";
import { dirtySummary } from "@/registry/bases/radix/components/leave-guard-logic";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { useInlineSave } from "@/registry/bases/radix/components/use-inline-save";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type { SaveIssue } from "@/registry/bases/radix/components/error-summary";

export function SectionSaveCard({
  title,
  description,
  dirty,
  issues = [],
  blockers = [],
  error: externalError,
  onSave,
  onDiscard,
  saveLabel = "Save",
  savedLabel = "Saved",
  hideIdleActions = false,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  dirty: boolean;
  issues?: readonly SaveIssue[];
  /** Reasons that stop Save, each naming its section and field. Use this rather than a bare count. */
  blockers?: readonly Blocker[];
  /** Failure from a save you run yourself (e.g. a mutation owned by the parent). Shown like a thrown `onSave`. */
  error?: string | null;
  /** Throw to show the failure inline. */
  onSave(): void | Promise<void>;
  onDiscard(): void;
  saveLabel?: string;
  savedLabel?: string;
  /** Show Discard and Save only while there is something to save (or saving, failed, just saved). */
  hideIdleActions?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const {
    saving,
    error: thrown,
    saved,
    submit,
    clearSaved,
  } = useInlineSave(onSave);
  const error = externalError ?? thrown;
  const [attempted, setAttempted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const showSummary = attempted && issues.length > 0;

  useEffect(() => {
    if (issues.length === 0) setAttempted(false);
  }, [issues.length]);
  useEffect(() => {
    if (dirty) clearSaved();
  }, [dirty, clearSaved]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dirty || saving) return;
    if (issues.length > 0) {
      setAttempted(true);
      setAttempts((n) => n + 1);
      return;
    }
    void submit();
  };

  const blockersId = useId();
  const idle = hideIdleActions && !dirty && !saving && !error && !saved;
  const status = saving ? (
    "Saving…"
  ) : error ? (
    <span className="text-destructive">{error}</span>
  ) : saved ? (
    <span className="inline-flex items-center gap-1 text-[color:var(--success)]">
      <CheckIcon aria-hidden className="size-3.5" />
      {savedLabel}
    </span>
  ) : dirty && blockers.length > 0 ? (
    <BlockerList blockers={blockers} id={blockersId} />
  ) : dirty ? (
    dirtySummary()
  ) : null;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      data-slot="section-save-card"
      aria-busy={saving || undefined}
      className={cn("min-w-0", className)}
    >
      <SectionCard
        title={
          (issues.length > 0 || blockers.length > 0) && dirty ? (
            <span className="inline-flex items-center gap-2">
              {title}
              <CircleAlertIcon
                aria-label="Needs attention"
                role="img"
                className="size-4 text-destructive"
              />
            </span>
          ) : (
            title
          )
        }
        description={description}
        bodyClassName="grid gap-4 p-4"
        footer={
          idle ? undefined : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                aria-live="polite"
                role={error ? "alert" : undefined}
                className="min-h-5 min-w-0 text-xs text-muted-foreground"
              >
                {status}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!dirty || saving}
                  onClick={onDiscard}
                >
                  Discard
                </Button>
                {!dirty || (blockers.length > 0 && !saving) ? (
                  <ReasonButton
                    type="submit"
                    size="sm"
                    shown={dirty}
                    reason={dirty ? blockers : "Nothing has changed yet."}
                    aria-describedby={dirty ? blockersId : undefined}
                  >
                    {saveLabel}
                  </ReasonButton>
                ) : (
                  <LoadingButton type="submit" size="sm" loading={saving}>
                    {saveLabel}
                  </LoadingButton>
                )}
              </div>
            </div>
          )
        }
      >
        {showSummary ? (
          <ErrorSummary issues={issues} focusKey={attempts} />
        ) : null}
        {children}
      </SectionCard>
    </form>
  );
}
