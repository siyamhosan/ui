"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import {
  bareControl,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import {
  currencyExponent,
  currencyName,
  formatMoney,
  type MoneyIssue,
  moneyIssueMessage,
  type MoneyShortcut,
  parseMoney,
  suggestionChips,
  symbolPlacement,
  validateMinor,
} from "@/registry/bases/radix/components/money-field-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type MoneyFieldProps = FieldChrome & {
  /** Integer minor units, such as cents; `null` means empty. */
  value: number | null;
  onChange(value: number | null): void;
  /** ISO 4217 code; sets the symbol and the number of decimals. */
  currency: string;
  locale?: string;
  /** Minor units. */
  min?: number;
  /** Minor units. */
  max?: number;
  allowNegative?: boolean;
  /** `auto` follows the locale; `none` hides the symbol. */
  symbolPosition?: "auto" | "prefix" | "suffix" | "none";
  /** Buttons that fill in a value, e.g. "Use max". */
  shortcuts?: readonly MoneyShortcut[];
  /** Hint under the field; a function receives the formatted `max`. */
  maxHint?: ReactNode | ((formattedMax: string) => ReactNode);
  /** Called when the typed text stops or starts being a valid amount. */
  onInvalidChange?(issue: MoneyIssue | null): void;
  name?: string;
  placeholder?: string;
  readOnly?: boolean;
  invalid?: boolean;
  loading?: boolean;
};

export function MoneyField({
  value,
  onChange,
  currency,
  locale,
  min,
  max,
  allowNegative = false,
  symbolPosition = "auto",
  shortcuts,
  maxHint,
  onInvalidChange,
  name,
  placeholder,
  readOnly,
  invalid,
  loading,
  description,
  error,
  ...chrome
}: MoneyFieldProps) {
  const exponent = currencyExponent(currency);
  const inputRef = useRef<HTMLInputElement>(null);
  const noteId = useId();
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState("");
  const [issue, setIssue] = useState<MoneyIssue | null>(null);
  const fmt = (minor: number, group: boolean) =>
    formatMoney(minor, { currency, locale, group });
  const [text, setText] = useState(value === null ? "" : fmt(value, true));

  const parseOptions = { locale, exponent, allowNegative };
  const latestIssue = useRef(onInvalidChange);
  latestIssue.current = onInvalidChange;
  const report = (next: MoneyIssue | null) => {
    setIssue(next);
    latestIssue.current?.(next);
  };

  // Show the new value only when it differs from what the text already means.
  useEffect(() => {
    setText((prev) => {
      const parsed = parseMoney(prev, { locale, exponent, allowNegative });
      if (parsed.minor === value) return prev;
      return value === null
        ? ""
        : formatMoney(value, { currency, locale, group: !focused });
    });
    // `focused` is read only to pick the format of an external change.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [value, currency, locale, exponent, allowNegative]);

  const edit = (raw: string) => {
    setText(raw);
    const parsed = parseMoney(raw, parseOptions);
    const limit =
      parsed.minor === null ? null : validateMinor(parsed.minor, { min, max });
    const next = parsed.issue ?? limit;
    if (next !== issue) report(next);
    onChange(parsed.minor);
  };

  const apply = (shortcut: MoneyShortcut) => {
    const shown = fmt(shortcut.value, true);
    inputRef.current?.focus();
    setText(fmt(shortcut.value, false));
    report(null);
    onChange(shortcut.value);
    setStatus(`Amount set to ${shown}`);
  };

  const settle = () => {
    setFocused(false);
    setTouched(true);
    const parsed = parseMoney(text, parseOptions);
    if (parsed.minor !== null) setText(fmt(parsed.minor, true));
  };

  const visibleIssue =
    issue && (touched || issue !== "malformed") ? issue : null;
  const internalError = visibleIssue
    ? moneyIssueMessage(visibleIssue, {
        exponent,
        min: min === undefined ? undefined : fmt(min, true),
        max: max === undefined ? undefined : fmt(max, true),
      })
    : null;
  const formattedMax = max === undefined ? undefined : fmt(max, true);
  const hint =
    typeof maxHint === "function"
      ? formattedMax === undefined
        ? null
        : maxHint(formattedMax)
      : maxHint;
  const { symbol, side } = symbolPlacement(currency, locale);
  const addon =
    symbolPosition === "none" ? null : (
      <span aria-hidden="true" data-slot="money-symbol">
        {symbol}
      </span>
    );
  const place = symbolPosition === "auto" ? side : symbolPosition;
  const chips = shortcuts ? suggestionChips(shortcuts, { min, max }) : [];
  const shownError = error ?? internalError;

  return (
    <div data-slot="money-field" className={cn("grid gap-2", chrome.className)}>
      <FormField
        {...chrome}
        className={undefined}
        description={description ?? hint}
        error={shownError}
      >
        {({ id, labelId: _labelId, ...aria }) => (
          <InputShell
            prefix={place === "prefix" ? addon : undefined}
            suffix={place === "suffix" ? addon : undefined}
            invalid={invalid || !!aria["aria-invalid"]}
            disabled={chrome.disabled}
            readOnly={readOnly}
            loading={loading}
          >
            <input
              ref={inputRef}
              data-slot="money-input"
              type="text"
              inputMode="decimal"
              enterKeyHint="done"
              autoComplete="off"
              name={name}
              placeholder={placeholder}
              {...aria}
              aria-describedby={[aria["aria-describedby"], noteId]
                .filter(Boolean)
                .join(" ")}
              id={id}
              disabled={chrome.disabled}
              readOnly={readOnly}
              value={text}
              onFocus={() => {
                setFocused(true);
                const parsed = parseMoney(text, parseOptions);
                if (parsed.minor !== null && !readOnly) {
                  setText(fmt(parsed.minor, false));
                }
              }}
              onChange={(event) => edit(event.target.value)}
              onBlur={settle}
              className={cn(bareControl, "min-h-11 tabular-nums sm:min-h-0")}
            />
          </InputShell>
        )}
      </FormField>
      <span id={noteId} className="sr-only">
        {`Amounts in ${currencyName(currency, locale)}`}
      </span>
      {chips.length > 0 && !chrome.disabled && !readOnly ? (
        <div data-slot="money-shortcuts" className="flex flex-wrap gap-1.5">
          {chips.map((s) => (
            <Button
              key={s.id}
              type="button"
              variant="outline"
              size="xs"
              className="max-sm:h-11 max-sm:flex-1"
              aria-label={`${s.label}, ${fmt(s.value, true)}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => apply(s)}
            >
              {s.label}
            </Button>
          ))}
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
