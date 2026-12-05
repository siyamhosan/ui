"use client";

import { type ReactNode, useId } from "react";

import {
  ConfirmButton,
  type ConfirmDialogProps,
} from "@/registry/bases/radix/components/confirm-dialog";
import { ReasonButton } from "@/registry/bases/radix/components/disabled-reason";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { Button } from "@/registry/bases/radix/ui/button";

export type DangerAction = {
  id: string;
  title: ReactNode;
  description: ReactNode;
  /** Trigger button text, e.g. "Delete project". */
  label: string;
  /** Props for the confirmation dialog (title, confirmLabel, confirmPhrase, impact...). */
  confirm: Omit<
    ConfirmDialogProps,
    "open" | "onOpenChange" | "children" | "onConfirm" | "destructive"
  >;
  onConfirm: ConfirmDialogProps["onConfirm"];
  /** When set the button is disabled and this explains why. */
  disabledReason?: string;
};

export type DangerZoneProps = {
  actions: readonly DangerAction[];
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
};

export function DangerZone({
  actions,
  title = "Danger zone",
  description,
  className,
}: DangerZoneProps) {
  return (
    <SectionCard
      data-slot="danger-zone"
      tone="error"
      title={title}
      description={description}
      className={className}
    >
      <ul className="divide-y divide-edge">
        {actions.map((a) => (
          <DangerRow key={a.id} action={a} />
        ))}
      </ul>
    </SectionCard>
  );
}

function DangerRow({ action }: { action: DangerAction }) {
  const reasonId = useId();
  const blocked = Boolean(action.disabledReason);
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3">
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-sm font-medium">{action.title}</p>
        <p className="text-sm text-muted-foreground">{action.description}</p>
        {blocked ? (
          <p id={reasonId} className="mt-1 text-xs text-muted-foreground">
            {action.disabledReason}
          </p>
        ) : null}
      </div>
      {blocked ? (
        <ReasonButton
          variant="danger-soft"
          reason={action.disabledReason}
          shown
          aria-describedby={reasonId}
        >
          {action.label}
        </ReasonButton>
      ) : (
        <ConfirmButton
          {...action.confirm}
          destructive
          onConfirm={action.onConfirm}
        >
          <Button variant="danger-soft">{action.label}</Button>
        </ConfirmButton>
      )}
    </li>
  );
}
