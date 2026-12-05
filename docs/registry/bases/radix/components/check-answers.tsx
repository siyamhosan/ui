"use client";

import { type ReactNode, useId } from "react";

import type { Blocker } from "@/registry/bases/radix/components/blocker-logic";

import {
  ActionRow,
  ActionRowLine,
  ActionRowList,
} from "@/registry/bases/radix/components/action-row";
import { BlockerList } from "@/registry/bases/radix/components/blocker-list";
import { Callout } from "@/registry/bases/radix/components/callout";
import {
  type CheckIssue,
  checkSummary,
} from "@/registry/bases/radix/components/check-answers-logic";
import {
  ConfirmButton,
  type ConfirmDialogProps,
} from "@/registry/bases/radix/components/confirm-dialog";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import {
  type ReadinessAction,
  ReadinessChecklist,
} from "@/registry/bases/radix/components/readiness-checklist";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { Button } from "@/registry/bases/radix/ui/button";

export type { CheckIssue } from "@/registry/bases/radix/components/check-answers-logic";

export type AnswerRow = {
  id: string;
  /** The question, e.g. "Registration closes". */
  label: ReactNode;
  /** What was answered, in the words a person would say. */
  value: ReactNode;
  /** Shows a visible "Change" button that takes the person back to that answer. */
  onChange?: () => void;
};

export type AnswerGroup = {
  id: string;
  title: ReactNode;
  rows: readonly AnswerRow[];
};

export type CheckAnswersIssue = CheckIssue & { action?: ReadinessAction };

export function CheckAnswers({
  title = "Check your answers",
  description,
  groups,
  issues = [],
  issuesTitle = "Before you continue",
  consequenceTitle = "What happens next",
  consequence,
  submitLabel,
  confirm,
  showIssues = true,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  groups: readonly AnswerGroup[];
  issues?: readonly CheckAnswersIssue[];
  issuesTitle?: string;
  consequenceTitle?: string;
  /** One or two plain sentences: who sees what once this is done. */
  consequence?: ReactNode;
  /** Names the outcome: "Go live", "Publish results". Never "Submit" or "Confirm". */
  submitLabel: string;
  /** The confirm shown after the button: title, consequences, and `onConfirm`. */
  confirm: Pick<
    ConfirmDialogProps,
    | "title"
    | "description"
    | "impact"
    | "impactTitle"
    | "onConfirm"
    | "onSuccessClose"
    | "success"
    | "successTitle"
    | "successDescription"
    | "errorTitle"
  >;
  /** Prints the issues list; turn it off when the page already shows it, since the issues still block the button. */
  showIssues?: boolean;
  className?: string;
}) {
  const summary = checkSummary(issues);
  const reasonId = useId();
  // What stops the button: each blocking issue by its label and what is needed,
  // linked to the page that settles it. Never a bare count.
  const blockers: Blocker[] = issues
    .filter((i) => i.level === "block")
    .map((i) => ({
      field: i.detail,
      message: i.message,
      focusId: i.focusId,
      onGo: i.action?.onClick,
      href: i.action?.href,
    }));
  return (
    <SectionCard
      data-slot="check-answers"
      title={title}
      description={description}
      className={className}
      bodyClassName="grid gap-4 p-4"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-3">
          {blockers.length > 0 ? (
            <div id={reasonId} className="mr-auto min-w-0">
              <p className="text-xs font-medium">What to fix</p>
              <BlockerList blockers={blockers} />
            </div>
          ) : null}
          {summary.canSubmit ? (
            <ConfirmButton {...confirm} confirmLabel={submitLabel}>
              <Button>{submitLabel}</Button>
            </ConfirmButton>
          ) : (
            <ReasonButton
              reason={blockers.length > 0 ? blockers : summary.reason}
              shown
              disabled
              aria-describedby={reasonId}
            >
              {submitLabel}
            </ReasonButton>
          )}
        </div>
      }
    >
      {groups.map((group) => (
        <div key={group.id} className="grid gap-2">
          <h4 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {group.title}
          </h4>
          <ActionRowList>
            {group.rows.map((row) => (
              <ActionRow
                key={row.id}
                title={row.label}
                trailing={
                  row.onChange ? (
                    <Button variant="ghost" size="xs" onClick={row.onChange}>
                      Change
                      <span className="sr-only">
                        {" "}
                        {typeof row.label === "string" ? row.label : "answer"}
                      </span>
                    </Button>
                  ) : null
                }
              >
                <ActionRowLine>{row.value}</ActionRowLine>
              </ActionRow>
            ))}
          </ActionRowList>
        </div>
      ))}
      {showIssues && issues.length > 0 ? (
        <ReadinessChecklist
          title={issuesTitle}
          summary={false}
          collapseWhenDone={false}
          items={issues.map((i) => ({
            id: i.id,
            state:
              i.level === "block" ? ("blocked" as const) : ("warn" as const),
            label: i.message,
            detail: i.detail,
            action: i.action,
          }))}
        />
      ) : null}
      {consequence ? (
        <Callout tone="info" title={consequenceTitle}>
          {consequence}
        </Callout>
      ) : null}
    </SectionCard>
  );
}
