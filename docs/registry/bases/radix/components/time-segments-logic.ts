/** Typing into the hour and minute boxes of a time input. */

export type SegmentState = {
  value: number | null;
  /** Digits typed so far into this box. */
  typed: string;
};

export type Segments = {
  hour: number | null;
  minute: number | null;
  /** Afternoon, on the 12-hour clock. */
  pm: boolean;
};

const range = (kind: "hour" | "minute", hour12: boolean) =>
  kind === "minute"
    ? { min: 0, max: 59 }
    : hour12
      ? { min: 1, max: 12 }
      : { min: 0, max: 23 };

export function segmentKey(
  kind: "hour" | "minute",
  s: SegmentState,
  key: string,
  hour12: boolean,
): (SegmentState & { advance: boolean }) | null {
  const { min, max } = range(kind, hour12);
  if (key === "ArrowUp" || key === "ArrowDown") {
    const step = key === "ArrowUp" ? 1 : -1;
    const from = s.value ?? (step > 0 ? min - 1 : max + 1);
    const span = max - min + 1;
    const value = ((from - min + step + span) % span) + min;
    return { value, typed: "", advance: false };
  }
  if (key === "Backspace" || key === "Delete")
    return { value: null, typed: "", advance: false };
  if (!/^\d$/.test(key)) return null;
  const d = Number(key);
  // A second digit that still makes a valid number completes the box.
  if (s.typed.length === 1) {
    const two = Number(s.typed) * 10 + d;
    if (two >= min && two <= max)
      return { value: two, typed: "", advance: true };
  }
  // First digit: done when no second digit could follow it.
  const value = d >= min ? d : null;
  const waits = d * 10 <= max;
  return { value, typed: waits ? key : "", advance: !waits && value !== null };
}

export function minutesOf(s: Segments, hour12: boolean): number | null {
  if (s.hour === null || s.minute === null) return null;
  const h = hour12 ? (s.hour % 12) + (s.pm ? 12 : 0) : s.hour;
  return h * 60 + s.minute;
}

export function segmentsOf(minutes: number, hour12: boolean): Segments {
  const h = Math.floor(minutes / 60) % 24;
  return {
    hour: hour12 ? (h % 12 === 0 ? 12 : h % 12) : h,
    minute: minutes % 60,
    pm: h >= 12,
  };
}
