"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import {
  bareControl,
  ClearButton,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  clampNumber as clamp,
  parseNumberText,
} from "@/registry/bases/radix/components/number-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type NumberFieldProps = FieldChrome & {
  /** `null` means empty, never NaN; incomplete text such as "-" or "." reports `null`, so the parent never holds a stale number. */
  value: number | null;
  onChange(value: number | null): void;
  min?: number;
  max?: number;
  step?: number;
  integer?: boolean;
  /** Suffix such as "min" or "pts". */
  units?: string;
  /** Muted addon before the input, e.g. "$". */
  prefix?: ReactNode;
  placeholder?: string;
  /** Show -/+ buttons (hold to repeat, Shift = x10). */
  stepper?: boolean;
  clearable?: boolean;
  name?: string;
};

export function NumberField({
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
  min,
  max,
  step = 1,
  integer,
  units,
  prefix,
  placeholder,
  stepper,
  clearable,
  name,
}: NumberFieldProps) {
  // Keep the raw text so "1." or "-" can be typed; commit parsed numbers only.
  const [text, setText] = useState(value === null ? "" : String(value));
  useEffect(() => {
    setText((prev) => {
      const parsed = parseNumberText(prev, integer).value;
      return parsed === value ? prev : value === null ? "" : String(value);
    });
  }, [value, integer]);

  const latest = useRef(value);
  latest.current = value;
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(hold.current), []);

  const commit = (raw: string) => {
    setText(raw);
    onChange(parseNumberText(raw, integer).value);
  };
  const settle = () => {
    if (value === null) return setText("");
    const next = clamp(value, min, max);
    setText(String(next));
    if (next !== value) onChange(next);
  };
  /** Returns true when the new value sits on the limit it was moving toward. */
  const bump = (dir: 1 | -1, mult = 1): boolean => {
    const cur = latest.current;
    const base = cur ?? (dir === 1 ? (min ?? 0) - step : (max ?? 0) + step);
    const raw = base + dir * step * mult;
    const next = clamp(Number(raw.toFixed(10)), min, max);
    latest.current = next;
    setText(String(next));
    onChange(next);
    return dir === 1
      ? max !== undefined && next >= max
      : min !== undefined && next <= min;
  };
  const jump = (n: number) => {
    const next = clamp(n, min, max);
    latest.current = next;
    setText(String(next));
    onChange(next);
  };
  const startHold = (dir: 1 | -1, mult: number) => {
    if (bump(dir, mult)) return;
    let delay = 380;
    const tick = () => {
      if (bump(dir, mult)) return;
      delay = Math.max(50, delay * 0.8);
      hold.current = setTimeout(tick, delay);
    };
    hold.current = setTimeout(tick, delay);
  };
  const stopHold = () => clearTimeout(hold.current);

  const ranged = min !== undefined && max !== undefined && value !== null;
  const pct = ranged ? ((clamp(value, min, max) - min) / (max - min)) * 100 : 0;

  const stepBtn = (dir: 1 | -1) => {
    const atEdge =
      value !== null &&
      (dir === 1
        ? max !== undefined && value >= max
        : min !== undefined && value <= min);
    return (
      <button
        type="button"
        data-slot="number-step"
        aria-label={dir === 1 ? "Increase" : "Decrease"}
        tabIndex={-1}
        disabled={disabled || atEdge}
        onPointerDown={(e) => startHold(dir, e.shiftKey ? 10 : 1)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className="grid h-full w-8 shrink-0 place-items-center text-muted-foreground transition-colors outline-none select-none hover:bg-accent hover:text-foreground active:bg-accent/70 disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-3.5"
      >
        {dir === 1 ? <PlusIcon /> : <MinusIcon />}
      </button>
    );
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
        <InputShell
          prefix={prefix}
          suffix={units}
          invalid={!!aria["aria-invalid"]}
          disabled={disabled}
          trailing={
            clearable && value !== null && !disabled ? (
              <ClearButton onClick={() => onChange(null)} />
            ) : null
          }
          footer={
            ranged ? (
              <span
                aria-hidden="true"
                data-slot="number-range"
                className="absolute inset-x-0 bottom-0 h-0.5 bg-muted"
              >
                <span
                  className="block h-full bg-glow transition-[width] duration-200"
                  style={{ width: `${pct}%` }}
                />
              </span>
            ) : null
          }
        >
          {stepper ? (
            <span className="flex h-full border-r border-input">
              {stepBtn(-1)}
            </span>
          ) : null}
          <input
            data-slot="number-field"
            role="spinbutton"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value ?? undefined}
            inputMode={integer ? "numeric" : "decimal"}
            autoComplete="off"
            name={name}
            placeholder={placeholder}
            {...aria}
            id={controlId}
            disabled={disabled}
            value={text}
            onChange={(event) => commit(event.target.value)}
            onBlur={settle}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                // Clamping normally happens on blur; if Enter would submit an
                // out-of-range value, settle it first and hold the submit.
                if (
                  value !== null &&
                  clamp(value, min, max) !== value &&
                  event.currentTarget.form
                ) {
                  event.preventDefault();
                  settle();
                }
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                bump(1, event.shiftKey ? 10 : 1);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                bump(-1, event.shiftKey ? 10 : 1);
              } else if (event.key === "PageUp") {
                event.preventDefault();
                bump(1, 10);
              } else if (event.key === "PageDown") {
                event.preventDefault();
                bump(-1, 10);
              } else if (event.key === "Home" && min !== undefined) {
                event.preventDefault();
                jump(min);
              } else if (event.key === "End" && max !== undefined) {
                event.preventDefault();
                jump(max);
              }
            }}
            className={cn(
              bareControl,
              "tabular-nums",
              stepper && "text-center",
            )}
          />
          {stepper ? (
            <span className="flex h-full border-l border-input">
              {stepBtn(1)}
            </span>
          ) : null}
        </InputShell>
      )}
    </FormField>
  );
}
