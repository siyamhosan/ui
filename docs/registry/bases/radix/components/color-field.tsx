"use client";

import { useEffect, useId, useState } from "react";

import {
  clampOpacity,
  normalizeHex,
  swatchColor,
} from "@/registry/bases/radix/components/color-logic";
import { Hint } from "@/registry/bases/radix/components/hint";
import { NumberField } from "@/registry/bases/radix/components/number-field";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { cn } from "@/registry/bases/radix/lib/utils";
import { FieldLabel } from "@/registry/bases/radix/ui/field";

const FULL_HEX = /^#?[\da-f]{6}$/i;

export function ColorField({
  label,
  value,
  onChange,
  presets,
  opacity,
  onOpacityChange,
  disabled,
  showLabel,
  className,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  /** Quick-pick swatches, "#rrggbb". */
  presets?: readonly string[];
  /** 0-100. Shows the opacity field when both opacity props are given. */
  opacity?: number;
  onOpacityChange?: (percent: number) => void;
  disabled?: boolean;
  /** Show the label above the field. Default: it names the controls for screen readers only. */
  showLabel?: boolean;
  className?: string;
}) {
  const pickerId = useId();
  const inputId = useId();
  const labelId = `${inputId}-visible-label`;
  const [draft, setDraft] = useState(value);
  const [touched, setTouched] = useState(false);
  const [focused, setFocused] = useState(false);
  // Follow outside changes (preset, picker, undo) while not mid-typing.
  useEffect(() => {
    if (!focused) setDraft(value);
  }, [value, focused]);
  const invalid = touched && normalizeHex(draft) === null;
  const settle = () => {
    const hex = normalizeHex(draft);
    if (hex === null) setDraft(value);
    else {
      setDraft(hex);
      if (hex !== value) onChange(hex);
    }
  };

  const row = (
    <div className="flex min-w-0 items-start gap-2">
      <Hint content="Pick a colour">
        <label
          htmlFor={pickerId}
          className={cn(
            "relative mt-0.5 size-9 shrink-0 cursor-pointer overflow-hidden rounded-md border border-edge focus-within:ring-[3px] focus-within:ring-ring/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
          )}
          style={{ backgroundColor: swatchColor(value, opacity ?? 100) }}
        >
          <input
            id={pickerId}
            type="color"
            aria-label={`${label}, colour picker`}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value.toLowerCase())}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </Hint>
      <TextField
        id={inputId}
        label={label}
        hideLabel
        aria-labelledby={showLabel ? labelId : undefined}
        mono
        disabled={disabled}
        className="min-w-0 flex-1"
        value={draft}
        error={invalid ? "Use a hex colour like #1a2b3c." : null}
        onChange={(v) => {
          setDraft(v);
          const hex = FULL_HEX.test(v.trim()) ? normalizeHex(v) : null;
          if (hex && hex !== value) onChange(hex);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") settle();
        }}
        onBlur={() => {
          settle();
          setTouched(false);
          setFocused(false);
        }}
        onFocus={() => {
          setTouched(true);
          setFocused(true);
        }}
      />
      {opacity !== undefined && onOpacityChange ? (
        <NumberField
          label={`${label} opacity`}
          hideLabel
          integer
          min={0}
          max={100}
          units="%"
          disabled={disabled}
          className="w-24 shrink-0"
          value={opacity}
          onChange={(v) => onOpacityChange(clampOpacity(v ?? 100))}
        />
      ) : null}
    </div>
  );

  return (
    <div
      data-slot="color-field"
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      {showLabel ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <FieldLabel
            id={labelId}
            htmlFor={inputId}
            className={cn("font-medium", disabled && "opacity-50")}
          >
            {label}
          </FieldLabel>
          {row}
        </div>
      ) : (
        row
      )}
      {presets?.length ? (
        <div
          role="group"
          aria-label={`${label} presets`}
          className="flex flex-wrap gap-1.5"
        >
          {presets.map((p) => {
            const on = normalizeHex(p) === normalizeHex(value);
            return (
              <Hint key={p} content={p}>
                <button
                  type="button"
                  aria-label={`Use ${p}`}
                  aria-pressed={on}
                  disabled={disabled}
                  onClick={() => onChange(normalizeHex(p) ?? p)}
                  style={{ backgroundColor: p }}
                  className={cn(
                    "size-6 cursor-pointer rounded-full border border-edge transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out-strong)] outline-none hover:scale-110 focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50",
                    on &&
                      "ring-2 ring-foreground ring-offset-2 ring-offset-background",
                  )}
                />
              </Hint>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
