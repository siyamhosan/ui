"use client";

import {
  type ComponentProps,
  type KeyboardEvent,
  useLayoutEffect,
  useRef,
} from "react";

import {
  bareControl,
  InputShell,
  KbdHint,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { cn } from "@/registry/bases/radix/lib/utils";

export type TextAreaFieldProps = FieldChrome &
  Omit<
    ComponentProps<"textarea">,
    "value" | "onChange" | "id" | "className" | "disabled" | "required"
  > & {
    value: string;
    onChange(value: string): void;
    /** Shows a live `n / max` meter that warns near the limit and fails past it. */
    maxLength?: number;
    /** Grow with content up to `maxRows` instead of showing a scrollbar. */
    autoGrow?: boolean;
    maxRows?: number;
    /** Called on Cmd/Ctrl+Enter; also shows the shortcut hint. */
    onSubmitShortcut?(): void;
  };

export function TextAreaField({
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
  maxLength,
  autoGrow,
  maxRows = 10,
  onSubmitShortcut,
  rows = 4,
  readOnly,
  ...area
}: TextAreaFieldProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // Resize when the text changes, though the effect body does not read it.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!autoGrow || !el) return;
    el.style.height = "auto";
    const line = Number.parseFloat(getComputedStyle(el).lineHeight) || 20;
    el.style.height = `${Math.min(el.scrollHeight, line * maxRows + 16)}px`;
  }, [value, autoGrow, maxRows]);

  const used = maxLength ? value.length / maxLength : 0;
  const over = maxLength !== undefined && value.length > maxLength;
  const near = !over && used >= 0.9;
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    area.onKeyDown?.(event);
    if (
      onSubmitShortcut &&
      event.key === "Enter" &&
      (event.metaKey || event.ctrlKey)
    ) {
      event.preventDefault();
      onSubmitShortcut();
    }
  };
  const showFooter = maxLength !== undefined || onSubmitShortcut;
  return (
    <FormField
      {...{
        label,
        hideLabel,
        orientation,
        description,
        help,
        required,
        optional,
        id,
        disabled,
        className,
        hint,
      }}
      error={error ?? (over ? `Keep it under ${maxLength} characters.` : null)}
    >
      {({ id: controlId, labelId: _labelId, ...aria }) => (
        <InputShell
          multiline
          invalid={!!aria["aria-invalid"]}
          disabled={disabled}
          readOnly={readOnly}
          footer={
            showFooter ? (
              <div
                data-slot="textarea-footer"
                className="flex items-center justify-between gap-3 border-t border-edge/60 px-3 py-1.5 text-xs text-muted-foreground tabular-nums"
              >
                {onSubmitShortcut ? (
                  <span className="flex items-center gap-1">
                    <KbdHint>⌘ ↵</KbdHint> to submit
                  </span>
                ) : (
                  <span />
                )}
                {maxLength !== undefined ? (
                  <span
                    data-state={over ? "over" : near ? "near" : "ok"}
                    className="flex items-center gap-2 data-[state=near]:text-warning data-[state=over]:font-medium data-[state=over]:text-destructive"
                  >
                    <span
                      aria-hidden="true"
                      className="relative h-1 w-14 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-current transition-[width] duration-200"
                        style={{ width: `${Math.min(used, 1) * 100}%` }}
                      />
                    </span>
                    <span aria-hidden="true">
                      {value.length} / {maxLength}
                    </span>
                    {/* Announce only when the state changes, not on every keystroke. */}
                    <span aria-live="polite" className="sr-only">
                      {over
                        ? `Over the limit of ${maxLength} characters`
                        : near
                          ? "Close to the character limit"
                          : ""}
                    </span>
                  </span>
                ) : null}
              </div>
            ) : null
          }
        >
          <textarea
            data-slot="textarea-field"
            ref={ref}
            rows={rows}
            {...area}
            {...aria}
            id={controlId}
            disabled={disabled}
            readOnly={readOnly}
            value={value}
            onKeyDown={onKeyDown}
            onChange={(event) => onChange(event.target.value)}
            className={cn(
              bareControl,
              "h-auto min-h-16 w-full resize-y py-2 leading-relaxed",
              autoGrow && "resize-none",
            )}
          />
        </InputShell>
      )}
    </FormField>
  );
}
