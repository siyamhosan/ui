"use client";

import {
  CalendarIcon,
  CornerDownLeftIcon,
  GlobeIcon,
  XIcon,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  addDays,
  addMinutes,
  compareLocal,
  formatDateTime,
  formatDay,
  formatDuration,
  formatTime,
  isoToLocal,
  type Local,
  localToIso,
  minutesBetween,
  nowLocal,
  parseNatural,
  toCalendarDate,
  weekday,
  withDate,
  withTime,
  zoneShort,
} from "@/registry/bases/radix/components/datetime-math";
import { Hint } from "@/registry/bases/radix/components/hint";
import { TimePicker } from "@/registry/bases/radix/components/time-picker";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Calendar } from "@/registry/bases/radix/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";

function useZone(timeZone?: string) {
  const [browser, setBrowser] = useState<string | undefined>(undefined);
  useEffect(() => {
    try {
      setBrowser(Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch {
      setBrowser("UTC");
    }
  }, []);
  return timeZone ?? browser;
}

function useHour12() {
  const [h12, setH12] = useState(false);
  useEffect(() => {
    try {
      setH12(
        !!new Intl.DateTimeFormat(undefined, {
          hour: "numeric",
        }).resolvedOptions().hour12,
      );
    } catch {}
  }, []);
  return [h12, setH12] as const;
}

export function ZoneChip({ zone, at }: { zone?: string; at?: Date }) {
  if (!zone) return null;
  return (
    <Hint content={zone}>
      <span
        data-slot="zone-chip"
        className="inline-flex h-5 shrink-0 items-center gap-1 rounded-sm border border-edge bg-muted/60 px-1.5 text-[0.6875rem] leading-none font-medium text-muted-foreground tabular-nums"
      >
        <GlobeIcon className="size-3" />
        {zoneShort(zone, at)}
        <span className="sr-only"> ({zone})</span>
      </span>
    </Hint>
  );
}

function HourToggle({
  hour12,
  onChange,
}: {
  hour12: boolean;
  onChange(v: boolean): void;
}) {
  return (
    <div
      data-slot="hour-toggle"
      role="group"
      aria-label="Time format"
      className="inline-flex rounded-md border border-edge bg-muted/50 p-0.5 text-[0.6875rem] font-medium"
    >
      {[false, true].map((v) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={hour12 === v}
          onClick={() => onChange(v)}
          className={cn(
            "rounded-sm px-2 py-0.5 text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            hour12 === v && "bg-card text-foreground shadow-[var(--depth-sm)]",
          )}
        >
          {v ? "12h" : "24h"}
        </button>
      ))}
    </div>
  );
}

function PresetButton({
  children,
  hint,
  onClick,
}: {
  children: ReactNode;
  hint?: string;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      data-slot="preset"
      onClick={onClick}
      className="flex shrink-0 items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1.5 text-left text-sm whitespace-nowrap transition-colors outline-none hover:bg-accent focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 sm:w-full"
    >
      <span>{children}</span>
      {hint ? (
        <span className="hidden text-[0.6875rem] text-muted-foreground tabular-nums sm:inline">
          {hint}
        </span>
      ) : null}
    </button>
  );
}

function NaturalInput({
  base,
  now,
  hour12,
  onApply,
  placeholder = 'Type "tomorrow 5pm", "in 2h", "nov 12 18:30"',
  autoFocus,
}: {
  base: Local | null;
  now: Local;
  hour12: boolean;
  onApply(l: Local): void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const parsed = useMemo(
    () => (text.trim() ? parseNatural(text, base, now) : null),
    [text, base, now],
  );
  const bad = text.trim() !== "" && !parsed;
  const apply = () => {
    if (!parsed) return;
    onApply(parsed);
    setText("");
  };
  return (
    <div
      data-slot="natural-input"
      className="grid gap-1 border-b border-edge px-3 py-2.5"
    >
      <div className="flex items-center gap-2">
        <input
          autoFocus={autoFocus}
          value={text}
          aria-label="Type a date and time"
          aria-invalid={bad || undefined}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          className="h-6 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground aria-invalid:text-destructive"
        />
        {parsed ? (
          <kbd className="flex h-5 items-center gap-1 rounded-sm border border-edge bg-muted/60 px-1.5 text-[0.6875rem] text-muted-foreground">
            <CornerDownLeftIcon className="size-3" />
          </kbd>
        ) : null}
      </div>
      {text.trim() ? (
        <p
          aria-live="polite"
          data-state={parsed ? "ok" : "bad"}
          className="slide-in-from-top-0.5 animate-in text-xs duration-150 fade-in-0 data-[state=bad]:text-destructive data-[state=ok]:text-muted-foreground"
        >
          {parsed
            ? `→ ${formatDateTime(parsed, hour12)}`
            : "Can’t read that yet. Try “fri 6pm” or “in 3 days”."}
        </p>
      ) : null}
    </div>
  );
}

function TimeColumn({
  value,
  step,
  hour12,
  isDisabled,
  onPick,
}: {
  value: Local | null;
  step: number;
  hour12: boolean;
  isDisabled(h: number, mi: number): boolean;
  onPick(h: number, mi: number): void;
}) {
  const slots = useMemo(() => {
    const out: { h: number; mi: number }[] = [];
    for (let m = 0; m < 1440; m += step)
      out.push({ h: Math.floor(m / 60), mi: m % 60 });
    if (value && !out.some((s) => s.h === value.h && s.mi === value.mi)) {
      out.push({ h: value.h, mi: value.mi });
      out.sort((a, b) => a.h * 60 + a.mi - (b.h * 60 + b.mi));
    }
    return out;
  }, [step, value]);
  const center = (el: HTMLButtonElement | null) => {
    const p = el?.parentElement;
    if (el && p)
      p.scrollTop = el.offsetTop - p.clientHeight / 2 + el.clientHeight / 2;
  };
  // Roving tabindex: one tab stop (the chosen slot, else the first enabled
  // one); arrows, Home and End move within the column.
  const tabStop = useMemo(() => {
    const chosen = slots.find(
      (s) => value?.h === s.h && value?.mi === s.mi && !isDisabled(s.h, s.mi),
    );
    return chosen ?? slots.find((s) => !isDisabled(s.h, s.mi));
  }, [slots, value, isDisabled]);
  const onColumnKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = [
      "ArrowDown",
      "ArrowUp",
      "ArrowRight",
      "ArrowLeft",
      "Home",
      "End",
    ];
    if (!keys.includes(e.key)) return;
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="option"]:not(:disabled)',
      ),
    );
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = at;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else if (e.key === "ArrowDown" || e.key === "ArrowRight")
      next = Math.min(items.length - 1, at + 1);
    else next = Math.max(0, at - 1);
    e.preventDefault();
    items[next]?.focus();
  };
  return (
    <div
      data-slot="time-column"
      role="listbox"
      aria-label="Time"
      onKeyDown={onColumnKey}
      className="relative grid max-h-72 content-start gap-0.5 overflow-y-auto p-2 max-sm:max-h-40 max-sm:grid-cols-4 max-sm:border-t max-sm:border-edge sm:w-28 sm:border-l sm:border-edge"
    >
      {slots.map((s) => {
        const on = value?.h === s.h && value?.mi === s.mi;
        return (
          <button
            key={`${s.h}:${s.mi}`}
            ref={on ? center : undefined}
            type="button"
            role="option"
            aria-selected={on}
            tabIndex={tabStop === s ? 0 : -1}
            data-selected={on || undefined}
            disabled={isDisabled(s.h, s.mi)}
            onClick={() => onPick(s.h, s.mi)}
            className="rounded-md px-2 py-1 text-center text-sm tabular-nums transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-35 data-[selected]:bg-primary data-[selected]:font-medium data-[selected]:text-primary-foreground"
          >
            {formatTime({ ...(value as Local), h: s.h, mi: s.mi }, hour12)}
          </button>
        );
      })}
    </div>
  );
}

type TriggerProps = {
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  labelledBy?: string;
  required?: boolean;
  open: boolean;
  zone?: string;
  clearable?: boolean;
  hasValue: boolean;
  onClear(): void;
  children: ReactNode;
};

function PickerTrigger({
  id,
  disabled,
  invalid,
  describedBy,
  labelledBy,
  open,
  zone,
  clearable,
  hasValue,
  onClear,
  children,
}: TriggerProps) {
  const showClear = clearable && hasValue && !disabled;
  return (
    <div
      data-slot="datetime-picker"
      data-state={open ? "open" : "closed"}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "flex min-h-9 w-full min-w-0 items-center gap-1.5 rounded-md border border-control-border bg-surface pr-2 shadow-[var(--depth-field)] transition-[color,box-shadow,border-color] dark:bg-surface-sunken",
        "hover:border-ring/50 has-[button:focus-visible]:border-ring has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-ring/50 data-[state=open]:border-ring data-[state=open]:ring-[3px] data-[state=open]:ring-ring/50",
        "data-[invalid]:border-destructive data-[invalid]:ring-destructive/20 dark:data-[invalid]:ring-destructive/40",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      )}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          // A <label for> would replace the button's own text (the chosen value).
          aria-labelledby={labelledBy && id ? `${labelledBy} ${id}` : undefined}
          data-slot="datetime-trigger"
          data-placeholder={!hasValue || undefined}
          className="flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-md py-1 pl-2.5 text-left text-sm outline-none"
        >
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
          {children}
        </button>
      </PopoverTrigger>
      <ZoneChip zone={zone} />
      {showClear ? (
        <button
          type="button"
          aria-label="Clear date and time"
          onClick={onClear}
          className="grid size-5 shrink-0 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <XIcon className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

const contentClass =
  "w-[min(34rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl p-0 shadow-[var(--depth-lg)]";

export type DateTimePickerProps = {
  id?: string;
  /** UTC ISO string. */
  value: string | undefined;
  onChange(value: string | undefined): void;
  timeZone?: string;
  clearable?: boolean;
  /** UTC ISO bounds. */
  min?: string;
  max?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  describedBy?: string;
  /** Id of the visible label element. */
  labelledBy?: string;
  placeholder?: string;
  /** Minutes between rows in the time column. Default 30. Any minute can still be typed in the Exact time box. */
  minuteStep?: number;
  name?: string;
};

export function DateTimePicker({
  id,
  value,
  onChange,
  timeZone,
  clearable,
  min,
  max,
  disabled,
  invalid,
  required,
  describedBy,
  labelledBy,
  placeholder = "Pick date and time",
  minuteStep = 30,
  name,
}: DateTimePickerProps) {
  const zone = useZone(timeZone);
  const [hour12, setHour12] = useHour12();
  const [open, setOpen] = useState(false);
  const z = zone ?? "UTC";
  const local = zone ? isoToLocal(value, z) : null;
  const minL = zone ? isoToLocal(min, z) : null;
  const maxL = zone ? isoToLocal(max, z) : null;
  const [now, setNow] = useState<Local>(() => nowLocal("UTC"));
  const [month, setMonth] = useState<Date>(new Date());
  const exactId = `${useId()}-exact`;

  const commit = (l: Local) => {
    let next = l;
    if (minL && compareLocal(next, minL) < 0) next = minL;
    if (maxL && compareLocal(next, maxL) > 0) next = maxL;
    onChange(localToIso(next, z));
    setMonth(toCalendarDate(next));
  };
  const handleOpen = (next: boolean) => {
    if (next) {
      const n = nowLocal(z);
      setNow(n);
      setMonth(toCalendarDate(local ?? n));
    }
    setOpen(next);
  };
  const anchor = local ?? withTime(now, 9, 0);

  const tomorrow9 = withTime(addDays(now, 1), 9, 0);
  const nextMon9 = withTime(
    addDays(now, ((1 - weekday(now) + 6) % 7) + 1),
    9,
    0,
  );

  const dayDisabled = [
    ...(minL ? [{ before: toCalendarDate(minL) }] : []),
    ...(maxL ? [{ after: toCalendarDate(maxL) }] : []),
  ];

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PickerTrigger
        {...{
          id,
          disabled,
          invalid,
          describedBy,
          labelledBy,
          required,
          open,
          clearable,
        }}
        zone={zone}
        hasValue={!!local}
        onClear={() => onChange(undefined)}
      >
        {local ? (
          <span className="truncate tabular-nums">
            {formatDateTime(local, hour12)}
          </span>
        ) : (
          <span className="truncate text-muted-foreground">
            {zone ? placeholder : " "}
          </span>
        )}
      </PickerTrigger>
      {name ? <input type="hidden" name={name} value={value ?? ""} /> : null}
      <PopoverContent
        align="start"
        sideOffset={6}
        data-slot="datetime-content"
        className={contentClass}
      >
        <NaturalInput
          autoFocus
          base={local}
          now={now}
          hour12={hour12}
          onApply={(l) => {
            commit(l);
            setOpen(false);
          }}
        />
        <div className="flex flex-col sm:flex-row">
          <div
            data-slot="presets"
            className="flex gap-1 overflow-x-auto border-b border-edge p-2 sm:w-40 sm:flex-col sm:overflow-visible sm:border-r sm:border-b-0"
          >
            <p className="hidden px-2 pt-1 pb-0.5 text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase sm:block">
              Quick set
            </p>
            <PresetButton
              onClick={() => commit(now)}
              hint={formatTime(now, hour12)}
            >
              Now
            </PresetButton>
            <PresetButton
              onClick={() => commit(addMinutes(now, 60))}
              hint={formatTime(addMinutes(now, 60), hour12)}
            >
              In 1 hour
            </PresetButton>
            <PresetButton
              onClick={() => commit(tomorrow9)}
              hint={formatTime(tomorrow9, hour12)}
            >
              Tomorrow
            </PresetButton>
            <PresetButton
              onClick={() => commit(withTime(local ?? now, 23, 59))}
              hint={formatTime(withTime(now, 23, 59), hour12)}
            >
              End of day
            </PresetButton>
            <PresetButton
              onClick={() => commit(nextMon9)}
              hint={formatDay(nextMon9, false).split(",")[0]}
            >
              Next Monday
            </PresetButton>
          </div>
          <Calendar
            mode="single"
            selected={local ? toCalendarDate(local) : undefined}
            month={month}
            onMonthChange={setMonth}
            disabled={dayDisabled}
            onSelect={(d) => {
              if (d)
                commit(
                  withDate(
                    anchor,
                    d.getFullYear(),
                    d.getMonth() + 1,
                    d.getDate(),
                  ),
                );
            }}
            className="p-3"
          />
          {local ? (
            <TimeColumn
              value={local}
              step={minuteStep}
              hour12={hour12}
              isDisabled={(h, mi) => {
                const c = withTime(local, h, mi);
                return (
                  (!!minL && compareLocal(c, minL) < 0) ||
                  (!!maxL && compareLocal(c, maxL) > 0)
                );
              }}
              onPick={(h, mi) => commit(withTime(local, h, mi))}
            />
          ) : (
            <TimeColumn
              value={null}
              step={minuteStep}
              hour12={hour12}
              isDisabled={() => false}
              onPick={(h, mi) => commit(withTime(now, h, mi))}
            />
          )}
        </div>
        <div
          data-slot="datetime-exact"
          className="flex items-center gap-3 border-t border-edge px-3 py-2"
        >
          <span
            id={`${exactId}-label`}
            className="text-xs font-medium text-muted-foreground"
          >
            Exact time
          </span>
          {/* Any minute (11:11 PM), not only the column's rows. It follows a
              pick in the column or a preset by itself; the key resets it only
              when the clock switches between 12 and 24 hours. */}
          <TimePicker
            key={String(hour12)}
            id={exactId}
            labelledBy={`${exactId}-label`}
            hour12={hour12}
            value={local ? local.h * 60 + local.mi : null}
            onChange={(m) => {
              if (m === null) return;
              commit(withTime(local ?? now, Math.floor(m / 60), m % 60));
            }}
          />
        </div>
        <div
          data-slot="datetime-footer"
          className="flex items-center justify-between gap-2 border-t border-edge bg-muted/30 px-3 py-2"
        >
          <div className="flex items-center gap-2">
            <ZoneChip zone={zone} />
            <HourToggle hour12={hour12} onChange={setHour12} />
          </div>
          <div className="flex items-center gap-1.5">
            {clearable && local ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
              >
                Clear
              </Button>
            ) : null}
            <Button type="button" size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export type DateTimeRange = { start?: string; end?: string };

export type DateTimeRangePickerProps = Omit<
  DateTimePickerProps,
  "value" | "onChange" | "placeholder" | "minuteStep"
> & {
  value: DateTimeRange;
  onChange(value: DateTimeRange): void;
};

function Endpoint({
  label,
  active,
  value,
  base,
  now,
  hour12,
  onFocus,
  onApply,
}: {
  label: string;
  active: boolean;
  value: Local | null;
  base: Local | null;
  now: Local;
  hour12: boolean;
  onFocus(): void;
  onApply(l: Local): void;
}) {
  const shown = value ? formatDateTime(value, hour12) : "";
  const [text, setText] = useState(shown);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) setText(shown);
  }, [shown, editing]);
  const parsed =
    editing && text !== shown ? parseNatural(text, base, now) : null;
  const bad = editing && text.trim() !== "" && text !== shown && !parsed;
  const finish = () => {
    if (parsed) onApply(parsed);
    else setText(shown);
    setEditing(false);
  };
  return (
    <label
      data-slot="range-endpoint"
      data-active={active || undefined}
      className="grid min-w-0 gap-0.5 rounded-lg border border-edge bg-background/40 px-2.5 py-1.5 transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40 data-[active]:border-glow/50"
    >
      <span className="text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <input
        value={text}
        placeholder="e.g. fri 6pm"
        aria-invalid={bad || undefined}
        onFocus={(e) => {
          setEditing(true);
          onFocus();
          e.currentTarget.select();
        }}
        onChange={(e) => setText(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            finish();
          }
          if (e.key === "Escape" && editing) {
            e.stopPropagation();
            setText(shown);
            setEditing(false);
            e.currentTarget.blur();
          }
        }}
        className="w-full min-w-0 bg-transparent text-sm tabular-nums outline-none placeholder:text-muted-foreground aria-invalid:text-destructive"
      />
    </label>
  );
}

export function DateTimeRangePicker({
  id,
  value,
  onChange,
  timeZone,
  clearable,
  disabled,
  invalid,
  required,
  describedBy,
  labelledBy,
  min,
  max,
  name,
}: DateTimeRangePickerProps) {
  const zone = useZone(timeZone);
  const [hour12, setHour12] = useHour12();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<"start" | "end">("start");
  const z = zone ?? "UTC";
  const start = zone ? isoToLocal(value.start, z) : null;
  const end = zone ? isoToLocal(value.end, z) : null;
  const minL = zone ? isoToLocal(min, z) : null;
  const maxL = zone ? isoToLocal(max, z) : null;
  const [now, setNow] = useState<Local>(() => nowLocal("UTC"));
  const [month, setMonth] = useState<Date>(new Date());
  const exactId = `${useId()}-exact`;

  const clamp = (l: Local) => {
    if (minL && compareLocal(l, minL) < 0) return minL;
    if (maxL && compareLocal(l, maxL) > 0) return maxL;
    return l;
  };
  const emit = (s: Local | null, e: Local | null) =>
    onChange({
      start: s ? localToIso(clamp(s), z) : undefined,
      end: e ? localToIso(clamp(e), z) : undefined,
    });
  const handleOpen = (next: boolean) => {
    if (next) {
      const n = nowLocal(z);
      setNow(n);
      setMonth(toCalendarDate(start ?? n));
      setActive(start && !end ? "end" : "start");
    }
    setOpen(next);
  };

  const setStart = (l: Local) => {
    const e = end && compareLocal(end, l) < 0 ? addMinutes(l, 60) : end;
    emit(l, e);
    setActive("end");
  };
  const setEnd = (l: Local) => {
    if (start && compareLocal(l, start) < 0) {
      // Picked earlier than start: treat as a new start, keep the old start as end.
      emit(l, start);
    } else emit(start, l);
  };
  const clickDay = (d: Date) => {
    if (active === "start") {
      setStart(
        withDate(
          start ?? withTime(now, 9, 0),
          d.getFullYear(),
          d.getMonth() + 1,
          d.getDate(),
        ),
      );
    } else {
      setEnd(
        withDate(
          end ?? withTime(start ?? now, 18, 0),
          d.getFullYear(),
          d.getMonth() + 1,
          d.getDate(),
        ),
      );
      setActive("start");
    }
  };

  const preset = (days: number, from: Local = now) => {
    const s = withTime(from, 9, 0);
    const e = withTime(
      addDays(from, days),
      days === 0 ? 18 : 23,
      days === 0 ? 0 : 59,
    );
    emit(s, e);
    setMonth(toCalendarDate(s));
  };
  const tomorrow = addDays(now, 1);
  const outOfOrder = !!start && !!end && compareLocal(end, start) < 0;
  const dayDisabled = [
    ...(minL ? [{ before: toCalendarDate(minL) }] : []),
    ...(maxL ? [{ after: toCalendarDate(maxL) }] : []),
  ];

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PickerTrigger
        {...{
          id,
          disabled,
          invalid,
          describedBy,
          labelledBy,
          required,
          open,
          clearable,
        }}
        zone={zone}
        hasValue={!!start || !!end}
        onClear={() => onChange({})}
      >
        {start || end ? (
          <span className="flex min-w-0 items-center gap-1.5 tabular-nums">
            <span className="truncate">
              {start ? formatDateTime(start, hour12) : "—"}
            </span>
            <span className="text-muted-foreground">→</span>
            <span className="truncate">
              {end ? formatDateTime(end, hour12) : "—"}
            </span>
            {start && end && !outOfOrder ? (
              <span className="hidden shrink-0 rounded-sm bg-muted px-1.5 text-[0.6875rem] leading-4 text-muted-foreground sm:inline">
                {formatDuration(minutesBetween(start, end))}
              </span>
            ) : null}
          </span>
        ) : (
          <span className="truncate text-muted-foreground">
            {zone ? "Pick start and end" : " "}
          </span>
        )}
      </PickerTrigger>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={`${value.start ?? ""}/${value.end ?? ""}`}
        />
      ) : null}
      <PopoverContent
        align="start"
        sideOffset={6}
        data-slot="datetime-range-content"
        className={cn(contentClass, "w-[min(30rem,calc(100vw-1.5rem))]")}
      >
        <div className="grid grid-cols-2 gap-2 border-b border-edge p-3">
          <Endpoint
            label="Start"
            active={active === "start"}
            value={start}
            base={start}
            now={now}
            hour12={hour12}
            onFocus={() => setActive("start")}
            onApply={setStart}
          />
          <Endpoint
            label="End"
            active={active === "end"}
            value={end}
            base={end ?? start}
            now={now}
            hour12={hour12}
            onFocus={() => setActive("end")}
            onApply={setEnd}
          />
        </div>
        <div className="flex flex-col sm:flex-row">
          <div
            data-slot="presets"
            className="flex gap-1 overflow-x-auto border-b border-edge p-2 sm:w-36 sm:flex-col sm:overflow-visible sm:border-r sm:border-b-0"
          >
            <p className="hidden px-2 pt-1 pb-0.5 text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase sm:block">
              Quick set
            </p>
            <PresetButton onClick={() => preset(0)}>Today</PresetButton>
            <PresetButton onClick={() => preset(0, tomorrow)}>
              Tomorrow
            </PresetButton>
            <PresetButton onClick={() => preset(6)}>Next 7 days</PresetButton>
            <PresetButton onClick={() => preset(29)}>Next 30 days</PresetButton>
          </div>
          <Calendar
            mode="range"
            selected={{
              from: start ? toCalendarDate(start) : undefined,
              to: end ? toCalendarDate(end) : undefined,
            }}
            month={month}
            onMonthChange={setMonth}
            disabled={dayDisabled}
            onDayClick={(d) => clickDay(d)}
            className="p-3"
          />
        </div>
        <div
          data-slot="datetime-exact"
          className="grid grid-cols-1 gap-2 border-t border-edge px-3 py-2 min-[22rem]:grid-cols-2"
        >
          {/* Any minute (11:11 PM) for either end. Keyed only by the clock
              (12 or 24 hours); each box follows the value by itself. */}
          {(
            [
              ["start", "Start time", start],
              ["end", "End time", end],
            ] as const
          ).map(([which, label, at]) => (
            <div key={which} className="flex min-w-0 items-center gap-2">
              <span
                id={`${exactId}-${which}-label`}
                className="shrink-0 text-xs font-medium text-muted-foreground"
              >
                {label}
              </span>
              <TimePicker
                key={String(hour12)}
                id={`${exactId}-${which}`}
                labelledBy={`${exactId}-${which}-label`}
                hour12={hour12}
                value={at ? at.h * 60 + at.mi : null}
                onChange={(m) => {
                  if (m === null) return;
                  const h = Math.floor(m / 60);
                  const mi = m % 60;
                  if (which === "start") {
                    const s = withTime(start ?? now, h, mi);
                    emit(
                      s,
                      end && compareLocal(end, s) < 0 ? addMinutes(s, 60) : end,
                    );
                  } else {
                    // An end before the start shows "End is before start.".
                    emit(start, withTime(end ?? start ?? now, h, mi));
                  }
                }}
              />
            </div>
          ))}
        </div>
        {outOfOrder ? (
          <p className="border-t border-edge bg-destructive/5 px-3 py-1.5 text-xs text-destructive">
            End is before start.
          </p>
        ) : null}
        <div
          data-slot="datetime-footer"
          className="flex items-center justify-between gap-2 border-t border-edge bg-muted/30 px-3 py-2"
        >
          <div className="flex items-center gap-2">
            <ZoneChip zone={zone} />
            <HourToggle hour12={hour12} onChange={setHour12} />
          </div>
          <div className="flex items-center gap-1.5">
            {clearable && (start || end) ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onChange({});
                  setOpen(false);
                }}
              >
                Clear
              </Button>
            ) : null}
            <Button type="button" size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
