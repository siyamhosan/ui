"use client";

import { CheckIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";

import {
  bareControl,
  ClearButton,
  CopyShellButton,
  InputShell,
  KbdHint,
  ShellButton,
  type ValidationState,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Spinner } from "@/registry/bases/radix/ui/spinner";

export type TextFieldProps = FieldChrome &
  Omit<
    ComponentProps<"input">,
    | "value"
    | "onChange"
    | "id"
    | "className"
    | "disabled"
    | "required"
    | "prefix"
  > & {
    value: string;
    onChange(value: string): void;
    /** Muted addon before the input, e.g. "https://". */
    prefix?: ReactNode;
    /** Muted addon after the input, e.g. ".example.com". */
    suffix?: ReactNode;
    /** Icon inside the input, before the text. */
    leading?: ReactNode;
    /** Shows an X while there is text. */
    clearable?: boolean;
    /** Shows a copy button (great for ids, tokens, urls). */
    copyable?: boolean;
    /** Async check in flight (shimmer bar + spinner). */
    loading?: boolean;
    /** Positive validation state (green edge + check). */
    valid?: boolean;
    /** Keyboard hint chip while empty, e.g. "/" or "⌘K". */
    kbd?: string;
    /** Monospace text for ids and codes. */
    mono?: boolean;
  };

export function TextField({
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
  prefix,
  suffix,
  leading,
  clearable,
  copyable,
  loading,
  valid,
  kbd,
  mono,
  type,
  readOnly,
  ...input
}: TextFieldProps) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";
  const state: ValidationState = valid && !error ? "valid" : "idle";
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
        <InputShell
          prefix={prefix}
          suffix={suffix}
          leading={leading}
          loading={loading}
          state={state}
          invalid={!!aria["aria-invalid"]}
          disabled={disabled}
          readOnly={readOnly}
          trailing={
            <>
              {loading ? (
                <Spinner className="mr-1 size-3.5 text-muted-foreground" />
              ) : state === "valid" ? (
                <CheckIcon className="mr-1 size-3.5 animate-in text-success duration-200 zoom-in-50" />
              ) : null}
              {clearable && value && !disabled && !readOnly ? (
                <ClearButton onClick={() => onChange("")} />
              ) : null}
              {copyable && value ? <CopyShellButton text={value} /> : null}
              {isPassword ? (
                <ShellButton
                  aria-label={reveal ? "Hide" : "Show"}
                  onClick={() => setReveal((r) => !r)}
                >
                  {reveal ? <EyeOffIcon /> : <EyeIcon />}
                </ShellButton>
              ) : null}
              {kbd && !value ? <KbdHint>{kbd}</KbdHint> : null}
            </>
          }
        >
          <input
            data-slot="text-field"
            {...input}
            {...aria}
            aria-describedby={mergeDescribedBy(
              input["aria-describedby"],
              aria["aria-describedby"],
            )}
            id={controlId}
            disabled={disabled}
            readOnly={readOnly}
            type={isPassword && reveal ? "text" : type}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={cn(bareControl, mono && "font-mono text-[0.8125rem]")}
          />
        </InputShell>
      )}
    </FormField>
  );
}
