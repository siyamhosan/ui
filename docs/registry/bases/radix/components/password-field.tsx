"use client";

import { type KeyboardEvent, useId, useState } from "react";

import {
  confirmMismatch,
  passwordStrength,
} from "@/registry/bases/radix/components/password-field-logic";
import {
  TextField,
  type TextFieldProps,
} from "@/registry/bases/radix/components/text-field";
import { mergeDescribedBy } from "@/registry/bases/radix/components/text-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

const BAR = [
  "bg-muted",
  "bg-destructive",
  "bg-warning",
  "bg-success/70",
  "bg-success",
] as const;

export function PasswordField({
  value,
  onChange,
  showStrength,
  matchWith,
  autoComplete,
  className,
  onKeyDown,
  onKeyUp,
  onBlur,
  error,
  ...rest
}: Omit<TextFieldProps, "type" | "mono" | "copyable" | "clearable"> & {
  /** Meter + suggestion under the field (new-password use). */
  showStrength?: boolean;
  /** Value this field must equal (confirm-password use). */
  matchWith?: string;
  autoComplete?: "current-password" | "new-password";
}) {
  const [caps, setCaps] = useState(false);
  const liveId = useId();
  const s = passwordStrength(value);
  const mismatch =
    matchWith === undefined ? null : confirmMismatch(matchWith, value);
  const track = (e: KeyboardEvent<HTMLInputElement>) =>
    setCaps(e.getModifierState?.("CapsLock") ?? false);
  return (
    <div
      data-slot="password-field"
      className={cn("grid min-w-0 gap-1.5", className)}
    >
      <TextField
        {...rest}
        type="password"
        value={value}
        onChange={onChange}
        autoComplete={autoComplete ?? "current-password"}
        error={error ?? mismatch}
        aria-describedby={mergeDescribedBy(rest["aria-describedby"], liveId)}
        onKeyDown={(e) => {
          track(e);
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          track(e);
          onKeyUp?.(e);
        }}
        onBlur={(e) => {
          setCaps(false);
          onBlur?.(e);
        }}
      />
      <div id={liveId} aria-live="polite" className="grid gap-1.5 empty:hidden">
        {caps ? (
          <p data-slot="caps-warning" className="text-xs text-warning">
            Caps Lock is on.
          </p>
        ) : null}
        {showStrength && value ? (
          <div data-slot="password-strength" className="grid gap-1">
            <div aria-hidden className="grid grid-cols-4 gap-1">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1 rounded-full transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)]",
                    i <= s.score ? BAR[s.score] : "bg-muted",
                  )}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{s.label}</span>
              {s.suggestion ? ` · ${s.suggestion}` : null}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
