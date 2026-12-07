"use client";

import { useSyncExternalStore } from "react";

type LocalTimeFormat = "datetime" | "date" | "time" | "recent";

type FormatOptions = {
  format?: LocalTimeFormat | Intl.DateTimeFormatOptions;
  /** What "today" is for the `recent` format; defaults to the current time. */
  now?: Date;
  timeZone?: string;
  locale?: string;
};

const presets: Record<
  Exclude<LocalTimeFormat, "recent">,
  Intl.DateTimeFormatOptions
> = {
  datetime: { dateStyle: "medium", timeStyle: "short" },
  date: { dateStyle: "medium" },
  time: { timeStyle: "short" },
};

const noopSubscribe = () => () => {};

/** Formats an instant in the given zone; without `timeZone` it uses the viewer's zone in the browser and UTC on the server. */
export function formatInstant(
  value: string | number | Date,
  options: FormatOptions = {},
): string | null {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const format = options.format ?? "datetime";
  const base =
    format === "recent"
      ? recentPreset(date, options)
      : typeof format === "string"
        ? presets[format]
        : format;
  return new Intl.DateTimeFormat(options.locale ?? "en-US", {
    ...base,
    timeZone:
      options.timeZone ?? (typeof window === "undefined" ? "UTC" : undefined),
  }).format(date);
}

function recentPreset(
  date: Date,
  options: FormatOptions,
): Intl.DateTimeFormatOptions {
  const now = options.now ?? new Date();
  const a = dayKey(date, options);
  const b = dayKey(now, options);
  const time = { hour: "numeric", minute: "2-digit" } as const;
  if (a === b) return time;
  return a.slice(0, 4) === b.slice(0, 4)
    ? { month: "short", day: "numeric", ...time }
    : { year: "numeric", month: "short", day: "numeric", ...time };
}

function dayKey(date: Date, options: FormatOptions): string {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "short",
    timeZone:
      options.timeZone ?? (typeof window === "undefined" ? "UTC" : undefined),
  }).format(date);
}

const toDate = (value: string | number | Date) =>
  value instanceof Date ? value : new Date(value);

export function formatInstantRange(
  start: string | number | Date,
  end: string | number | Date,
  options: FormatOptions = {},
): string | null {
  const a = toDate(start);
  const b = toDate(end);
  const from = formatInstant(a, options);
  const to = formatInstant(b, options);
  if (from === null || to === null) return null;
  const format = options.format ?? "datetime";
  const sameDay = dayKey(a, options) === dayKey(b, options);
  if (format === "date" && sameDay) return from;
  if (format === "datetime" && sameDay) {
    const date = formatInstant(a, { ...options, format: "date" });
    const t1 = formatInstant(a, { ...options, format: "time" });
    const t2 = formatInstant(b, { ...options, format: "time" });
    return `${date}, ${t1} – ${t2}`;
  }
  return `${from} – ${to}`;
}

function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

function resolveZone(timeZone: string | undefined, hydrated: boolean): string {
  if (timeZone !== "browser") return timeZone ?? "UTC";
  return hydrated ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
}

export function LocalTime(props: {
  value: string | number | Date | null | undefined;
  format?: LocalTimeFormat | Intl.DateTimeFormatOptions;
  timeZone?: string | "browser";
  locale?: string;
  /** What "today" is for the `recent` format; defaults to the current time. */
  now?: Date;
  fallback?: string;
  className?: string;
}) {
  const hydrated = useHydrated();
  if (props.value == null || props.value === "") {
    return props.fallback ? <span>{props.fallback}</span> : null;
  }
  const timeZone = resolveZone(props.timeZone, hydrated);
  // Server and client can disagree on today, so `recent` without `now` waits for hydration.
  const format =
    props.format === "recent" && !props.now && !hydrated
      ? "datetime"
      : props.format;
  const text = formatInstant(props.value, {
    format,
    now: props.now,
    timeZone,
    locale: props.locale,
  });
  if (text === null) {
    return props.fallback ? <span>{props.fallback}</span> : null;
  }
  const iso = new Date(props.value).toISOString();
  return (
    <time
      dateTime={iso}
      title={
        format === "recent"
          ? (formatInstant(props.value, { timeZone, locale: props.locale }) ??
            undefined)
          : undefined
      }
      className={props.className}
      suppressHydrationWarning={props.timeZone === "browser"}
    >
      {text}
    </time>
  );
}

export function LocalTimeRange(props: {
  start: string | number | Date | null | undefined;
  end: string | number | Date | null | undefined;
  format?: LocalTimeFormat | Intl.DateTimeFormatOptions;
  timeZone?: string | "browser";
  locale?: string;
  fallback?: string;
  className?: string;
}) {
  const hydrated = useHydrated();
  if (
    props.start == null ||
    props.start === "" ||
    props.end == null ||
    props.end === ""
  ) {
    return props.fallback ? <span>{props.fallback}</span> : null;
  }
  const text = formatInstantRange(props.start, props.end, {
    format: props.format,
    timeZone: resolveZone(props.timeZone, hydrated),
    locale: props.locale,
  });
  if (text === null) {
    return props.fallback ? <span>{props.fallback}</span> : null;
  }
  return (
    <span
      data-slot="local-time-range"
      className={props.className}
      suppressHydrationWarning={props.timeZone === "browser"}
    >
      {text}
    </span>
  );
}
