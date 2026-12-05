"use client";

import { useState } from "react";

import {
  reasonProblem,
  reasonProgress,
} from "@/registry/bases/radix/components/reason-field-logic";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { TextAreaField } from "@/registry/bases/radix/components/textarea-field";

export function ReasonField({
  value,
  onChange,
  label = "Reason",
  required = true,
  minLength,
  maxLength = 500,
  multiline = true,
  placeholder,
  description,
  showError,
  error,
  disabled,
  className,
  id,
}: {
  value: string;
  onChange(value: string): void;
  label?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  /** false renders a single-line input (no counter). */
  multiline?: boolean;
  placeholder?: string;
  description?: string;
  /** Force the validation message visible (after a failed submit). */
  showError?: boolean;
  /** Server-side error; wins over local validation. */
  error?: string | null;
  disabled?: boolean;
  className?: string;
  id?: string;
}) {
  const [touched, setTouched] = useState(false);
  const local = reasonProblem({ reason: value, required, minLength });
  const shown = error ?? (touched || showError ? local : null);
  const progress = reasonProgress(value, minLength);
  const desc = [description, !shown && progress ? progress : null]
    .filter(Boolean)
    .join(" · ");
  const common = {
    label,
    id,
    required,
    optional: !required,
    disabled,
    className,
    description: desc || undefined,
    error: shown,
    placeholder,
    value,
    onChange,
    onBlur: () => setTouched(true),
  };
  return multiline ? (
    <TextAreaField
      data-slot="reason-field"
      {...common}
      rows={3}
      maxLength={maxLength}
    />
  ) : (
    <TextField data-slot="reason-field" {...common} maxLength={maxLength} />
  );
}
