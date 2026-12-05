"use client";

import type { ReactNode } from "react";

import {
  ConfirmDialog,
  type ConfirmDialogProps,
} from "@/registry/bases/radix/components/confirm-dialog";
import { deleteCopy } from "@/registry/bases/radix/components/type-to-confirm-logic";

export type TypeToConfirmDialogProps = Omit<
  ConfirmDialogProps,
  "destructive" | "confirmPhrase" | "title" | "description" | "confirmLabel"
> & {
  /** What is being destroyed, e.g. "project" or "workspace". */
  kind: string;
  /** Name the user must type (whitespace is normalised). */
  name: string;
  /** What deletion does; shown under the title. */
  consequence?: ReactNode;
  /** Action word in the title and button; default "Delete". */
  verb?: string;
  confirmLabel?: string;
};

export function TypeToConfirmDialog({
  kind,
  name,
  consequence,
  verb,
  confirmLabel,
  ...rest
}: TypeToConfirmDialogProps) {
  const copy = deleteCopy(kind, name, verb);
  return (
    <ConfirmDialog
      {...rest}
      destructive
      confirmPhrase={copy.phrase}
      title={copy.title}
      description={consequence ?? copy.fallbackDescription}
      confirmLabel={confirmLabel ?? copy.confirmLabel}
    />
  );
}
