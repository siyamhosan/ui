"use client";

import { CalendarIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  addDate,
  dateToIso,
  formatDate,
  isoToDate,
  normalizeTypedDate,
  rangeProblem,
  toggleDate,
} from "@/registry/bases/radix/components/date-field-logic";
import {
  bareControl,
  InputShell,
} from "@/registry/bases/radix/components/field-shell";
import {
  type FieldChrome,
  FormField,
} from "@/registry/bases/radix/components/form-field";
import { IconButton } from "@/registry/bases/radix/components/icon-button";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Calendar } from "@/registry/bases/radix/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";

type Bounds = {
  /** "YYYY-MM-DD", inclusive. */
  min?: string;
  max?: string;
};

function disabledDays({ min, max }: Bounds) {
  const before = min ? isoToDate(min) : undefined;
  const after = max ? isoToDate(max) : undefined;
  return [...(before ? [{ before }] : []), ...(after ? [{ after }] : [])];
}

const HINT = "YYYY-MM-DD";

export type DateFieldProps = FieldChrome &
  Bounds & {
    /** "YYYY-MM-DD" or "" for none. No time, no time zone. */
    value: string;
    onChange(value: string): void;
    /** Shows an X while a date is set. */
    clearable?: boolean;
    name?: string;
  };

export function DateField({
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
  clearable,
  name,
}: DateFieldProps) {
  const [text, setText] = useState(value);
  const [typedError, setTypedError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // Set when the value is cleared here, so the typed text and its error stay.
  const keepDraft = useRef(false);
  useEffect(() => {
    if (keepDraft.current) {
      keepDraft.current = false;
      return;
    }
    setText(value);
    setTypedError(null);
  }, [value]);

  // Text that is not a usable date must not leave the old date in the form.
  const reject = (problem: string) => {
    setTypedError(problem);
    if (value !== "") {
      keepDraft.current = true;
      onChange("");
    }
  };

  const commit = (raw: string) => {
    if (raw.trim() === "") {
      setTypedError(null);
      if (value !== "") onChange("");
      return;
    }
    const iso = normalizeTypedDate(raw);
    if (!iso) {
      reject(`Enter a date as ${HINT}.`);
      return;
    }
    const range = rangeProblem(iso, min, max);
    if (range) {
      reject(range);
      return;
    }
    setTypedError(null);
    setText(iso);
    if (iso !== value) onChange(iso);
  };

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
        hint,
        id,
        disabled,
        className,
      }}
      error={error ?? typedError}
    >
      {({ id: controlId, labelId: _labelId, ...aria }) => (
        <Popover open={open} onOpenChange={setOpen}>
          <InputShell
            invalid={!!aria["aria-invalid"]}
            disabled={disabled}
            trailing={
              <>
                {clearable && value && !disabled ? (
                  <IconButton
                    aria-label="Clear date"
                    size="xs"
                    icon={<XIcon />}
                    onClick={() => onChange("")}
                  />
                ) : null}
                <PopoverTrigger asChild>
                  <IconButton
                    aria-label="Open calendar"
                    size="xs"
                    icon={<CalendarIcon />}
                    disabled={disabled}
                  />
                </PopoverTrigger>
              </>
            }
          >
            <input
              data-slot="date-field"
              {...aria}
              id={controlId}
              required={required}
              disabled={disabled}
              inputMode="numeric"
              autoComplete="off"
              placeholder={HINT}
              value={text}
              onChange={(e) => {
                keepDraft.current = false;
                setText(e.target.value);
                setTypedError(null);
              }}
              onBlur={(e) => commit(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commit(e.currentTarget.value);
                }
              }}
              className={cn(bareControl, "tabular-nums")}
            />
          </InputShell>
          {name ? <input type="hidden" name={name} value={value} /> : null}
          <PopoverContent
            align="end"
            sideOffset={6}
            data-slot="date-field-content"
            className="w-auto p-0"
          >
            <Calendar
              mode="single"
              selected={isoToDate(value)}
              defaultMonth={isoToDate(value) ?? isoToDate(min ?? "")}
              disabled={disabledDays({ min, max })}
              onSelect={(d) => {
                if (!d) return;
                onChange(dateToIso(d));
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      )}
    </FormField>
  );
}

export type DatesFieldProps = FieldChrome &
  Bounds & {
    /** Sorted "YYYY-MM-DD" strings. */
    value: string[];
    onChange(value: string[]): void;
    /** No more dates can be added past this count. */
    maxCount?: number;
    name?: string;
  };

export function DatesField({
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
  maxCount,
  name,
}: DatesFieldProps) {
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const opts = { min, max, maxCount };
  const full = maxCount !== undefined && value.length >= maxCount;

  const add = (raw: string) => {
    if (raw.trim() === "") return;
    const iso = normalizeTypedDate(raw);
    if (!iso) {
      setProblem(`Enter a date as ${HINT}.`);
      return;
    }
    const res = addDate(value, iso, opts);
    if (!res.ok) {
      setProblem(res.reason);
      return;
    }
    setProblem(null);
    setText("");
    onChange(res.dates);
  };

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
        hint,
        id,
        disabled,
        className,
      }}
      error={error ?? problem}
    >
      {({ id: controlId, labelId: _labelId, ...aria }) => (
        <div data-slot="dates-field" className="grid min-w-0 gap-2">
          <Popover open={open} onOpenChange={setOpen}>
            <InputShell
              invalid={!!aria["aria-invalid"]}
              disabled={disabled}
              trailing={
                <PopoverTrigger asChild>
                  <IconButton
                    aria-label="Open calendar"
                    size="xs"
                    icon={<CalendarIcon />}
                    disabled={disabled}
                  />
                </PopoverTrigger>
              }
            >
              <input
                {...aria}
                id={controlId}
                disabled={disabled || full}
                inputMode="numeric"
                autoComplete="off"
                placeholder={
                  full ? `Limit of ${maxCount} reached` : `Add a date, ${HINT}`
                }
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setProblem(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    add(e.currentTarget.value);
                  }
                }}
                className={cn(bareControl, "tabular-nums")}
              />
            </InputShell>
            <PopoverContent
              align="end"
              sideOffset={6}
              data-slot="date-field-content"
              className="w-auto p-0"
            >
              <Calendar
                mode="multiple"
                selected={value.flatMap((d) => isoToDate(d) ?? [])}
                defaultMonth={isoToDate(value[0] ?? "") ?? isoToDate(min ?? "")}
                disabled={[
                  ...disabledDays({ min, max }),
                  ...(full ? [(d: Date) => !value.includes(dateToIso(d))] : []),
                ]}
                onDayClick={(d) => {
                  const res = toggleDate(value, dateToIso(d), opts);
                  if (res.ok) {
                    setProblem(null);
                    onChange(res.dates);
                  } else setProblem(res.reason);
                }}
              />
            </PopoverContent>
          </Popover>
          {name ? (
            <input type="hidden" name={name} value={value.join(",")} />
          ) : null}
          <ul
            aria-label={`${typeof label === "string" ? label : "Dates"}, ${value.length} selected`}
            className="flex min-w-0 flex-wrap gap-1.5 empty:hidden"
          >
            {value.map((d) => (
              <li
                key={d}
                data-slot="date-chip"
                className="inline-flex items-center gap-1 rounded-md border border-edge bg-muted/60 py-0.5 pr-0.5 pl-2 text-xs font-medium tabular-nums"
              >
                <time dateTime={d}>{formatDate(d)}</time>
                <IconButton
                  aria-label={`Remove ${formatDate(d)}`}
                  size="xs"
                  icon={<XIcon />}
                  disabled={disabled}
                  onClick={() => onChange(value.filter((x) => x !== d))}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </FormField>
  );
}
