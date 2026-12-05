"use client";

import { type ComponentProps, type SyntheticEvent, useState } from "react";

import { useShakeOnInvalid } from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  otpDigits,
  otpSlots,
} from "@/registry/bases/radix/components/otp-field-logic";
import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type OtpFieldProps = FieldChrome &
  Omit<
    ComponentProps<"input">,
    | "value"
    | "onChange"
    | "id"
    | "className"
    | "disabled"
    | "required"
    | "maxLength"
    | "type"
  > & {
    value: string;
    onChange(value: string): void;
    /** Number of digits (default 6). */
    length?: number;
    /** Runs once the last digit is typed or pasted, e.g. to submit. */
    onComplete?(code: string): void;
  };

export function OtpField({
  label,
  hideLabel,
  orientation,
  description,
  help,
  error,
  required,
  optional,
  hint,
  id,
  disabled,
  className,
  value,
  onChange,
  length = 6,
  onComplete,
  onFocus,
  onBlur,
  onSelect,
  ...input
}: OtpFieldProps) {
  const [focused, setFocused] = useState(false);
  const shakeRef = useShakeOnInvalid(!!error);
  const slots = otpSlots(value, length, focused);
  const half = Math.ceil(length / 2);

  // The text under the boxes is invisible, so a click lands at a random spot
  // in it: keep the caret at the end, where the active box is (select-all
  // stays, so Ctrl+A and typing replaces the code).
  const caretToEnd = (e: SyntheticEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    const end = el.value.length;
    const all = el.selectionStart === 0 && el.selectionEnd === end;
    if (!all && (el.selectionStart !== end || el.selectionEnd !== end))
      el.setSelectionRange(end, end);
  };

  return (
    <FormField
      {...{
        label,
        hideLabel,
        orientation,
        description,
        help,
        error,
        required,
        optional,
        hint,
        id,
        disabled,
        className,
      }}
    >
      {({ id: controlId, labelId: _labelId, ...aria }) => (
        <div
          ref={shakeRef}
          data-slot="otp-field"
          className={cn(
            "relative flex w-fit items-center gap-2",
            disabled && "opacity-50",
          )}
        >
          {[slots.slice(0, half), slots.slice(half)].map((group, g) => (
            <div key={g === 0 ? "first" : "second"} className="flex gap-2">
              {group.map((slot, i) => (
                <div
                  // Fixed positions: the index is the identity.
                  key={g * half + i}
                  aria-hidden
                  data-active={slot.active || undefined}
                  className={cn(
                    "flex size-11 items-center justify-center rounded-md border border-control-border bg-surface font-mono text-lg tabular-nums shadow-[var(--depth-field)] transition-[border-color,box-shadow] dark:bg-surface-sunken",
                    "data-[active]:border-ring data-[active]:ring-[3px] data-[active]:ring-ring/50",
                    aria["aria-invalid"] &&
                      "border-destructive data-[active]:border-destructive data-[active]:ring-destructive/30",
                  )}
                >
                  {slot.char ||
                    (slot.active ? (
                      <span className="h-5 w-px animate-pulse bg-foreground motion-reduce:animate-none" />
                    ) : null)}
                </div>
              ))}
            </div>
          ))}
          <input
            data-slot="otp-input"
            {...input}
            {...aria}
            id={controlId}
            aria-describedby={mergeDescribedBy(
              input["aria-describedby"],
              aria["aria-describedby"],
            )}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            spellCheck={false}
            value={value}
            disabled={disabled}
            required={required}
            // Room for a pasted "123 456"; the digits are kept, the rest dropped.
            maxLength={length * 2}
            className="absolute inset-0 size-full cursor-text bg-transparent font-mono text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
            onChange={(e) => {
              const next = otpDigits(e.target.value, length);
              onChange(next);
              if (next.length === length && next !== value) onComplete?.(next);
            }}
            onSelect={(e) => {
              caretToEnd(e);
              onSelect?.(e);
            }}
            onFocus={(e) => {
              setFocused(true);
              caretToEnd(e);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
          />
        </div>
      )}
    </FormField>
  );
}
