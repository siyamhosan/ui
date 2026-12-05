"use client";

import { type ReactNode, useId, useState } from "react";

import {
  ConfirmDialog,
  type ConfirmDialogProps,
  type ConfirmImpact,
} from "@/registry/bases/radix/components/confirm-dialog";
import {
  initialRisk,
  reasonProblem,
} from "@/registry/bases/radix/components/reasoned-action-dialog-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Label } from "@/registry/bases/radix/ui/label";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/registry/bases/radix/ui/radio-group";

export type RiskChoice = {
  label: string;
  description?: ReactNode;
  options: readonly { value: string; label: string; description?: ReactNode }[];
  defaultValue?: string;
};

export type ReasonSpec = {
  required: boolean;
  minLength?: number;
  label?: string;
  placeholder?: string;
  /** Ready-made reasons as chips above the field (ConfirmDialog `reason.presets`). */
  presets?: ConfirmReasonSpec["presets"];
  presetsLabel?: string;
};

type ConfirmReasonSpec = NonNullable<ConfirmDialogProps["reason"]>;

export type ReasonedActionResult = { reason: string; risk?: string };

export function ReasonedActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  reason = { required: true },
  risk,
  summary,
  onConfirm,
  success,
  successTitle,
  successDescription,
  errorTitle,
  retryLabel,
  onSuccessClose,
  children,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  /** Defaults to a required reason with no minimum length. */
  reason?: ReasonSpec;
  risk?: RiskChoice;
  /** What will happen, one row per affected thing. */
  summary?: readonly ConfirmImpact[];
  onConfirm(
    result: ReasonedActionResult,
  ): ReturnType<ConfirmDialogProps["onConfirm"]>;
  /** Result screen; see ConfirmDialog. */
  success?: ConfirmDialogProps["success"];
  successTitle?: ConfirmDialogProps["successTitle"];
  successDescription?: ConfirmDialogProps["successDescription"];
  errorTitle?: string;
  retryLabel?: string;
  onSuccessClose?(): void;
  /** Extra fields shown under the risk choice and above the reason (e.g. a team picker). */
  children?: ReactNode;
}) {
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const [text, setText] = useState("");
  const groupId = useId();
  const current =
    picked ?? (risk ? initialRisk(risk.options, risk.defaultValue) : undefined);

  const problem = reasonProblem({
    reason: text,
    required: reason.required,
    minLength: reason.minLength,
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setPicked(undefined);
          setText("");
        }
        onOpenChange(next);
      }}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      destructive={destructive}
      impact={summary}
      success={success}
      successTitle={successTitle}
      successDescription={successDescription}
      errorTitle={errorTitle}
      retryLabel={retryLabel}
      onSuccessClose={onSuccessClose}
      reason={{
        label: reason.label,
        placeholder: reason.placeholder,
        required: reason.required,
        presets: reason.presets,
        presetsLabel: reason.presetsLabel,
      }}
      onReasonChange={setText}
      confirmDisabled={problem !== null}
      confirmDisabledReason={problem ?? undefined}
      onConfirm={(value) => onConfirm({ reason: value, risk: current })}
    >
      {risk ? (
        <fieldset data-slot="risk-choice" className="grid gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-medium">{risk.label}</legend>
          {risk.description ? (
            <p className="text-xs text-muted-foreground">{risk.description}</p>
          ) : null}
          <RadioGroup
            value={current}
            onValueChange={setPicked}
            className="gap-2"
          >
            {risk.options.map((o) => {
              const id = `${groupId}-${o.value}`;
              return (
                <Label
                  key={o.value}
                  htmlFor={id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg border border-edge bg-surface px-3 py-2.5 font-normal shadow-[var(--depth-sm)] transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] hover:bg-muted/40 has-[[data-state=checked]]:border-primary/50 has-[[data-state=checked]]:bg-muted/50",
                  )}
                >
                  <RadioGroupItem id={id} value={o.value} className="mt-0.5" />
                  <span className="grid min-w-0 gap-0.5">
                    <span className="text-sm font-medium">{o.label}</span>
                    {o.description ? (
                      <span className="text-xs text-muted-foreground">
                        {o.description}
                      </span>
                    ) : null}
                  </span>
                </Label>
              );
            })}
          </RadioGroup>
        </fieldset>
      ) : null}
      {children}
    </ConfirmDialog>
  );
}
