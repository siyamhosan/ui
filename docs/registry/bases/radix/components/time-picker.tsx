"use client";

import { ClockIcon, XIcon } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import {
  minutesOf,
  segmentKey,
  type Segments,
  segmentsOf,
} from "@/registry/bases/radix/components/time-segments-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type TimePickerProps = {
  id?: string;
  /** Minutes after midnight, or null for none. No date, no time zone. */
  value: number | null;
  onChange(value: number | null): void;
  /** 12-hour clock (3:00 PM) by default. */
  hour12?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  describedBy?: string;
  labelledBy?: string;
};

const EMPTY: Segments = { hour: null, minute: null, pm: true };
const pad = (n: number | null) =>
  n === null ? "--" : String(n).padStart(2, "0");

export function TimePicker({
  id,
  value,
  onChange,
  hour12 = true,
  clearable,
  disabled,
  invalid,
  required,
  describedBy,
  labelledBy,
}: TimePickerProps) {
  const [seg, setSeg] = useState<Segments>(() =>
    value === null ? EMPTY : segmentsOf(value, hour12),
  );
  const typed = useRef({ hour: "", minute: "" });
  const boxes = useRef<(HTMLSpanElement | null)[]>([]);
  // A new value from outside (a reset, a default) replaces what is shown.
  const shown = minutesOf(seg, hour12);
  // Only an outside change resets the boxes.
  useEffect(() => {
    if (value !== shown)
      setSeg(value === null ? { ...EMPTY } : segmentsOf(value, hour12));
  }, [value, hour12]);

  const commit = (next: Segments) => {
    setSeg(next);
    const minutes = minutesOf(next, hour12);
    if (minutes !== value && (minutes !== null || value !== null))
      onChange(minutes);
  };
  const focus = (i: number) => boxes.current[i]?.focus();
  const last = hour12 ? 2 : 1;

  const onKey =
    (kind: "hour" | "minute" | "period", i: number) =>
    (e: KeyboardEvent<HTMLSpanElement>) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        focus(
          Math.max(0, Math.min(last, i + (e.key === "ArrowLeft" ? -1 : 1))),
        );
        return;
      }
      if (kind === "period") {
        const k = e.key.toLowerCase();
        const pm =
          k === "a"
            ? false
            : k === "p"
              ? true
              : e.key === "ArrowUp" || e.key === "ArrowDown"
                ? !seg.pm
                : null;
        if (pm === null) return;
        e.preventDefault();
        commit({ ...seg, pm });
        return;
      }
      const r = segmentKey(
        kind,
        { value: seg[kind], typed: typed.current[kind] },
        e.key,
        hour12,
      );
      if (!r) return;
      e.preventDefault();
      typed.current[kind] = r.typed;
      commit({ ...seg, [kind]: r.value });
      if (r.advance) focus(i + 1);
    };

  const box = (
    kind: "hour" | "minute" | "period",
    i: number,
    text: string,
    label: string,
    now: number | null,
    min: number,
    max: number,
  ) => (
    <span
      ref={(el) => {
        boxes.current[i] = el;
      }}
      id={i === 0 ? id : undefined}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuenow={now ?? undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={text.includes("-") ? "Empty" : text}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      onKeyDown={disabled ? undefined : onKey(kind, i)}
      onFocus={() => {
        if (kind !== "period") typed.current[kind] = "";
      }}
      className={cn(
        "rounded-sm px-0.5 tabular-nums outline-none focus:bg-primary focus:text-primary-foreground",
        text.includes("-") && "text-muted-foreground",
      )}
    >
      {text}
    </span>
  );

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      data-slot="time-picker"
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      // A click on the frame starts at the hour box.
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          focus(0);
        }
      }}
      className={cn(
        "flex h-9 w-full min-w-0 cursor-text items-center gap-1.5 rounded-md border border-control-border bg-surface px-2.5 text-sm shadow-[var(--depth-field)] transition-[color,box-shadow,border-color] dark:bg-surface-sunken",
        "hover:border-ring/50 has-[:focus]:border-ring has-[:focus]:ring-[3px] has-[:focus]:ring-ring/50",
        "data-[invalid]:border-destructive data-[invalid]:ring-destructive/20 dark:data-[invalid]:ring-destructive/40",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      )}
    >
      <ClockIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground"
      />
      <span className="flex items-center">
        {box(
          "hour",
          0,
          pad(seg.hour),
          "Hour",
          seg.hour,
          hour12 ? 1 : 0,
          hour12 ? 12 : 23,
        )}
        <span aria-hidden className="text-muted-foreground">
          :
        </span>
        {box("minute", 1, pad(seg.minute), "Minute", seg.minute, 0, 59)}
        {hour12 ? (
          <span className="ml-1 flex">
            {box(
              "period",
              2,
              seg.pm ? "PM" : "AM",
              "AM or PM",
              seg.pm ? 1 : 0,
              0,
              1,
            )}
          </span>
        ) : null}
      </span>
      <span className="flex-1" />
      {clearable && value !== null && !disabled ? (
        <button
          type="button"
          aria-label="Clear time"
          onClick={() => {
            typed.current = { hour: "", minute: "" };
            commit({ ...EMPTY });
          }}
          className="grid size-5 shrink-0 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <XIcon className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
