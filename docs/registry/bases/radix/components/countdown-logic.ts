const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export type CountdownLevel = "far" | "warn" | "critical" | "expired";
export type CountdownThresholds = { warn: number; critical: number };

export const DEFAULT_THRESHOLDS: CountdownThresholds = {
  warn: 7 * DAY,
  critical: DAY,
};

export type Remaining = {
  /** Signed: negative once the deadline has passed. */
  ms: number;
  expired: boolean;
  /** The parts below are of the absolute distance, so they also describe time since expiry. */
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function remaining(
  to: Date | string | number,
  now: number,
): Remaining | null {
  const target = new Date(to).getTime();
  if (!Number.isFinite(target) || !Number.isFinite(now)) return null;
  const ms = target - now;
  const abs = Math.abs(ms);
  return {
    ms,
    expired: ms <= 0,
    days: Math.floor(abs / DAY),
    hours: Math.floor((abs % DAY) / HOUR),
    minutes: Math.floor((abs % HOUR) / MIN),
    seconds: Math.floor((abs % MIN) / SEC),
  };
}

// Boundaries are inclusive: exactly `critical` ms left is critical, exactly 0 is expired.
export function levelFor(
  ms: number,
  thresholds: CountdownThresholds = DEFAULT_THRESHOLDS,
): CountdownLevel {
  if (ms <= 0) return "expired";
  if (ms <= thresholds.critical) return "critical";
  if (ms <= thresholds.warn) return "warn";
  return "far";
}

export function formatRemaining(
  parts: Remaining,
  { showSeconds = false }: { showSeconds?: boolean } = {},
): string {
  const { days, hours, minutes, seconds } = parts;
  if (days >= 2) return `${days}d ${hours}h`;
  const totalHours = days * 24 + hours;
  if (totalHours >= 1) return `${totalHours}h ${minutes}m`;
  if (minutes >= 1)
    return showSeconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
  return showSeconds ? `${seconds}s` : "< 1 min";
}

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}

// Coarse on purpose: it only changes when the unit does, so screen readers are not told every tick.
export function ariaText(parts: Remaining, prefix?: string): string {
  const { days, hours, minutes } = parts;
  let text: string;
  if (days >= 2) text = plural(days, "day");
  else if (days * 24 + hours >= 1) text = plural(days * 24 + hours, "hour");
  else if (minutes >= 1) text = plural(minutes, "minute");
  else text = "less than a minute";
  return prefix ? `${prefix} ${text}` : text;
}

export function tickInterval(ms: number, showSeconds: boolean): number {
  if (showSeconds && ms <= HOUR) return SEC;
  if (ms <= HOUR) return 30 * SEC;
  return MIN;
}

// Returns null when nothing changes any more (already expired).
export function nextBoundary(
  ms: number,
  thresholds: CountdownThresholds = DEFAULT_THRESHOLDS,
): number | null {
  if (ms <= 0) return null;
  if (ms > thresholds.warn) return ms - thresholds.warn;
  if (ms > thresholds.critical) return ms - thresholds.critical;
  return ms;
}

export function staticDate(
  to: Date | string | number,
  locale?: string,
): string {
  const d = new Date(to);
  if (!Number.isFinite(d.getTime())) return "";
  return `${new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(d)} UTC`;
}
